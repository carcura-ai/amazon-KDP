#!/bin/bash
# bash bau.sh <ringe|takt|faden> <arbeitsordner>  -> <arbeitsordner>/<name>.mp4 (3 Teile parallel)
set -e; m=$1; G=5; X=0.74; [ $m = takt ] && G=0.5 && X=0.6; H=$(cd "$(dirname "$0")"; pwd); cd "$2"
[ -x sim3 ] || g++ -O3 -march=native -ffast-math -w "$H/sim3.cpp" -o sim3
./sim3 $m info > $m.json; python3 "$H/ton3.py" $m $m.json $m.wav; python3 "$H/text3.py" $m $m.json $m.ass
F=$(python3 -c "import json;print(round(json.load(open('$m.json'))['dur']*60))"); A=$((F/3)); B=$((2*F/3)); : > $m.txt
i=0; for r in "0 $A" "$A $B" "$B $F"; do set -- $r
 ./sim3 $m raw $1 $2 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 60 -i - -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p $m.$i.mp4 & echo "file $m.$i.mp4" >> $m.txt; i=$((i+1)); done; wait
ffmpeg -v error -y -f concat -safe 0 -i $m.txt -i $m.wav -vf "ass=$m.ass" -af "volume=${G}dB,aresample=192000,alimiter=limit=$X:level=false:attack=5:release=80,aresample=48000" -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest $m.mp4; echo fertig $m
