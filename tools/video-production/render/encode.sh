#!/usr/bin/env bash
# Encode out/final/*.png -> the card's silent H.264 loop + poster (= frame 0).
# usage: render/encode.sh [kbps=420] [width=768]
set -euo pipefail
cd "$(dirname "$0")/.."
K=${1:-420}; W=${2:-768}; H=$((W*9/16))
OUT=out/video-production.mp4
VF="scale=$W:$H:flags=lanczos,format=yuv420p"
X="-c:v libx264 -preset veryslow -profile:v high -b:v ${K}k -maxrate $((K*2))k -bufsize $((K*2))k -g 60 -keyint_min 60 -sc_threshold 0 -color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -loglevel error -y -framerate 30 -i out/final/%04d.png -vf "$VF" $X -pass 1 -passlogfile out/x264 -an -f mp4 /dev/null
ffmpeg -loglevel error -y -framerate 30 -i out/final/%04d.png -vf "$VF" $X -pass 2 -passlogfile out/x264 -an -movflags +faststart "$OUT"
ffmpeg -loglevel error -y -i out/final/0000.png -vf "scale=$W:$H:flags=lanczos" -q:v 4 out/video-production.jpg
rm -f out/x264*
echo "$OUT $(stat -c %s "$OUT") bytes, poster $(stat -c %s out/video-production.jpg) bytes"
