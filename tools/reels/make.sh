#!/usr/bin/env bash
# make.sh NAME SRC CROP W H  "start1 dur1 [crop1]" ["start2 dur2 [crop2]"]
# A segment may carry its own crop (w:h:x:y) to reframe that part.
# Crossfades segments (0.4 s), then crossfades the end back into the start
# (0.5 s) so the loop has no visible seam. Silent H.264, poster = frame 0.
set -euo pipefail
NAME=$1; SRC=$2; CROP=$3; W=$4; H=$5; shift 5
VF="crop=$CROP,scale=$W:$H:flags=lanczos,fps=30,settb=AVTB,setpts=PTS-STARTPTS"
IN=(); FC=""; i=0; total=0
for seg in "$@"; do read s d c <<<"$seg"; IN+=(-ss "$s" -t "$d" -i "$SRC"); SVF="${VF/crop=$CROP/crop=${c:-$CROP}}"; FC+="[$i:v]$SVF[s$i];"; i=$((i+1)); done
cur="s0"; len=$(awk -v d="$(cut -d' ' -f2 <<<"$1")" 'BEGIN{print d}')
for ((k=1;k<i;k++)); do d=$(cut -d' ' -f2 <<<"${@:$((k+1)):1}"); off=$(awk -v l="$len" 'BEGIN{print l-0.4}')
  FC+="[$cur][s$k]xfade=transition=fade:duration=0.4:offset=$off[x$k];"; cur="x$k"; len=$(awk -v l="$len" -v d="$d" 'BEGIN{print l+d-0.4}'); done
# self-loop: body = [0.5, len], head = [0, 0.5]; fade body's tail into head
off=$(awk -v l="$len" 'BEGIN{print l-1.0}')
FC+="[$cur]split[p][q];[p]trim=start=0.5,setpts=PTS-STARTPTS[body];[q]trim=end=0.5,setpts=PTS-STARTPTS[head];"
FC+="[body][head]xfade=transition=fade:duration=0.5:offset=$off,format=yuv420p[v]"
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "$FC" -map "[v]" -an -c:v libx264 -preset veryslow -crf 28 \
  -profile:v high -g 60 -keyint_min 60 -sc_threshold 0 -movflags +faststart "out/$NAME.mp4"
ffmpeg -y -loglevel error -i "out/$NAME.mp4" -frames:v 1 -q:v 5 "out/$NAME.jpg"
echo "$NAME $(du -k out/$NAME.mp4|cut -f1)KB $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$NAME.mp4)s poster $(du -k out/$NAME.jpg|cut -f1)KB"
