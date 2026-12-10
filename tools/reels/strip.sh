#!/usr/bin/env bash
# strip.sh NAME W H "src start dur crop" ["src start dur crop" ...]
# Like make.sh, but every segment may come from a different source file and
# carries its own crop (w:h:x:y in that source's pixels). Built for the wide
# loop that plays inside the headline's last word.
# Segments are joined with 0.4 s crossfades and the end fades back into the
# start (0.5 s), so the loop has no seam. Silent H.264, poster = frame 0, plus
# a "<NAME>-still.jpg" panorama (first two shots side by side) for phones.
set -euo pipefail
NAME=$1; W=$2; H=$3; shift 3
mkdir -p out
IN=(); FC=""; i=0; DURS=()
for seg in "$@"; do
  read -r src s d c <<<"$seg"
  IN+=(-ss "$s" -t "$d" -i "$src"); DURS+=("$d")
  FC+="[$i:v]crop=$c,scale=$W:$H:flags=lanczos,fps=30,settb=AVTB,setpts=PTS-STARTPTS[s$i];"
  i=$((i+1))
done
cur="s0"; len=${DURS[0]}
for ((k=1;k<i;k++)); do
  off=$(awk -v l="$len" 'BEGIN{print l-0.4}')
  FC+="[$cur][s$k]xfade=transition=fade:duration=0.4:offset=$off[x$k];"; cur="x$k"
  len=$(awk -v l="$len" -v d="${DURS[$k]}" 'BEGIN{print l+d-0.4}')
done
off=$(awk -v l="$len" 'BEGIN{print l-1.0}')
FC+="[$cur]split[p][q];[p]trim=start=0.5,setpts=PTS-STARTPTS[body];[q]trim=end=0.5,setpts=PTS-STARTPTS[head];"
FC+="[body][head]xfade=transition=fade:duration=0.5:offset=$off,format=yuv420p[v]"
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "$FC" -map "[v]" -an -c:v libx264 -preset veryslow -crf 29 \
  -profile:v high -g 60 -keyint_min 60 -sc_threshold 0 -movflags +faststart "out/$NAME.mp4"
ffmpeg -y -loglevel error -i "out/$NAME.mp4" -frames:v 1 -q:v 4 "out/$NAME.jpg"
# phone still: a frame from the first and the second shot, side by side
t2=$(awk -v a="${DURS[0]}" -v b="${DURS[1]}" 'BEGIN{print a-0.4+b/2}')
ffmpeg -y -loglevel error -ss 0.6 -i "out/$NAME.mp4" -ss "$t2" -i "out/$NAME.mp4" \
  -filter_complex "[0:v]trim=end_frame=1[a];[1:v]trim=end_frame=1[b];[a][b]hstack" -frames:v 1 -q:v 4 "out/$NAME-still.jpg"
echo "$NAME $(du -k out/$NAME.mp4|cut -f1)KB $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$NAME.mp4)s poster $(du -k out/$NAME.jpg|cut -f1)KB still $(du -k out/$NAME-still.jpg|cut -f1)KB"
