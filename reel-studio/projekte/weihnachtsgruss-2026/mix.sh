#!/bin/bash
# Tonmischung Weihnachtsgruß 2026: Stimme (ab 0,8 s) + "Jingle Bells Calm" (Kevin MacLeod, CC BY 4.0) unter der Stimme geduckt + Lichtschalter (CC0) + 2 leise Whooshes auf den Schnitten (3,2 / 6,8 s).
# Aufruf: mix.sh <musik.mp3> <ausgabe.wav>
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -i "$1" -i voice/voice_final.wav -i /home/user/amazon-KDP/reel-studio/remotion/public/sfx/freesound/switch_light_05_wav_by_tbrook.mp3 -i /home/user/amazon-KDP/reel-studio/remotion/public/sfx/whoosh.wav -filter_complex "\
[0:a]atrim=0:12.5,afade=t=in:d=0.5,afade=t=out:st=10.9:d=1.6,volume=0.30[m];\
[1:a]adelay=800|800,apad=whole_dur=12.5[v];[v]asplit[v1][v2];\
[m][v2]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[md];\
[2:a]atrim=0:0.4,adelay=300|300,volume=0.5[s];\
[3:a]asplit[w1][w2];[w1]adelay=3050|3050,volume=0.12[wa];[w2]adelay=6650|6650,volume=0.12[wb];\
[md][v1][s][wa][wb]amix=inputs=5:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 "$2"
