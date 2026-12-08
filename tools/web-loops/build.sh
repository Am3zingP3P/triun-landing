#!/usr/bin/env bash
# Assemble captured frames into a seamless crossfade loop + poster.
# usage: ./build.sh NAME SHOT1 SHOT2 SHOT3 OFF1 OFF2 OFF3 WIDTH HEIGHT
#   web-natursense: ./build.sh web-natursense n1 n2 n3 2.0 4.0 6.9 768 480
#   web-flexrotor:  ./build.sh web-flexrotor  f1 f2 f3 2.0 4.0 6.4 640 400
# OFFn = when each crossfade starts (shot lengths minus 0.5 s overlaps);
# the last one fades into a still of frame 0, so the loop point is invisible.
set -euo pipefail
N=$1; A=$2; B=$3; C=$4; O1=$5; O2=$6; O3=$7; W=$8; H=$9
mkdir -p out
ffmpeg -y -loglevel error -framerate 30 -i "frames/$A/%05d.png" -framerate 30 -i "frames/$B/%05d.png" \
  -framerate 30 -i "frames/$C/%05d.png" -loop 1 -framerate 30 -t 0.8 -i "frames/$A/00000.png" -filter_complex \
  "[0]settb=AVTB,setpts=PTS-STARTPTS[a];[1]settb=AVTB,setpts=PTS-STARTPTS[b];[2]settb=AVTB,setpts=PTS-STARTPTS[c];[3]settb=AVTB,setpts=PTS-STARTPTS[d];\
   [a][b]xfade=transition=fade:duration=0.5:offset=$O1[ab];[ab][c]xfade=transition=fade:duration=0.5:offset=$O2[abc];\
   [abc][d]xfade=transition=fade:duration=0.6:offset=$O3,format=yuv444p[v]" \
  -map "[v]" -r 30 -c:v libx264 -preset veryfast -crf 0 "out/$N-master.mkv"
ffmpeg -y -loglevel error -i "out/$N-master.mkv" -vf "scale=$W:$H:flags=lanczos,unsharp=3:3:0.35:3:3:0,format=yuv420p" \
  -c:v libx264 -preset veryslow -crf 27 -profile:v high -g 60 -keyint_min 60 -sc_threshold 0 -an -movflags +faststart "out/$N.mp4"
ffmpeg -y -loglevel error -i "out/$N-master.mkv" -vf "scale=$W:$H:flags=lanczos" -frames:v 1 -q:v 5 "out/$N.jpg"
echo "out/$N.mp4 and out/$N.jpg written"
