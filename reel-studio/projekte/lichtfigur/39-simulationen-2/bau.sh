#!/bin/bash
# bash bau.sh <milliarde|rennen|letzter|gebiet> <arbeitsordner>
set -e; m=$1; H=$(cd "$(dirname "$0")"; pwd); cd "$2"; [ sim4 -nt "$H/sim4.cpp" ] || g++ -O3 -march=native -ffast-math -w "$H/sim4.cpp" -o sim4
./sim4 $m info > $m.json; python3 "$H/ton4.py" $m $m.json $m.wav; python3 "$H/text4.py" $m $m.json $m.ass
I=$(ffmpeg -hide_banner -i $m.wav -af ebur128 -f null - 2>&1 | grep -oP 'I:\s+\K-?[\d.]+' | tail -1); G=$(python3 -c "print(round(-13.8-($I),2))")
[ "$3" = ton ] && exit; F=$(python3 -c "import json;print(round(json.load(open('$m.json'))['dur']*60))"); A=$((F/2)); : > $m.txt
i=0; for r in "0 $A" "$A $F"; do set -- $r; ./sim4 $m raw $1 $2 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 60 -i - -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p $m.$i.mp4 & echo "file $m.$i.mp4" >> $m.txt; i=$((i+1)); done; wait
ffmpeg -v error -y -f concat -safe 0 -i $m.txt -i $m.wav -vf "ass=$m.ass" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.76:level=false:attack=5:release=80,aresample=48000" -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest $m.mp4; rm $m.0.mp4 $m.1.mp4; echo fertig $m
