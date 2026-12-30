#!/bin/bash
# vid.sh <projekt>: Vollbild 60 fps in 2 Teilen
cd "$(dirname "$0")/../$1" || exit 1; rm -f parts/*; F=$(python3 -c "import re;print(round(float(re.search(r'const DUR=([\d.]+)',open('film.js').read())[1])*60))"); H=$((F/2))
node ../kit/render.mjs vid 0 $H 60 parts/p0.mp4 & node ../kit/render.mjs vid $H $F 60 parts/p1.mp4 & wait
printf "file 'parts/p0.mp4'\nfile 'parts/p1.mp4'\n" > l.txt; ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy stumm.mp4 && echo "FERTIG $1 $F"
