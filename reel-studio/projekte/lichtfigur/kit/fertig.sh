#!/bin/bash
# fertig.sh <projekt> [musik]: rendern (2 Teile parallel), Ton mischen, zusammenfügen -> vorrat/<nn>_<name>.mp4
cd "$(dirname "$0")/.."; d=$1; V=vorrat/$(echo $d | tr - _).mp4; mkdir -p $d/parts
bash kit/vid.sh $d && (cd $d && python3 ../kit/mix.py ../${2:-vorrat/ton/musik-a.mp3} ton.m4a) && ffmpeg -v error -y -i $d/stumm.mp4 -i $d/ton.m4a -c copy -movflags +faststart -shortest $V && rm -f $d/stumm.mp4 $d/parts/*.mp4 && echo "OK $V $(date +%T)"
