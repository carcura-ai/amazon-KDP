#!/bin/bash
# technik.sh <video …>: Format, Länge, Lautheit, Spitze, Schwarzbild, Ton/Bild-Differenz (je Video eine Zeile)
t(){ i=$(ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,duration -of csv=p=0 "$1" | tr '\n' ' '); l=$(ffmpeg -hide_banner -threads 1 -i "$1" -vn -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -oE '(I|Peak): +-?[0-9.]+' | tr -s ' ' | tr '\n' ' '); b=$(ffmpeg -hide_banner -threads 1 -i "$1" -an -vf scale=108:-1,blackdetect=d=0.15:pix_th=0.06 -f null - 2>&1 | grep -oE 'black_start:[0-9.]+ black_end:[0-9.]+' | tr '\n' ' '); echo "$(basename $1) | $i| $l| $(du -m "$1" | cut -f1) MB | schwarz: ${b:-nein}"; }
export -f t; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 't {}' | sort
