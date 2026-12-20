#!/bin/bash
# Carporn Garage: Bilder → MP4 1080x1920, Phonk + Tor + Lampe + Pops & Bangs, −14 LUFS
# Aufruf: mischen.sh <frames-ordner> <ausgabe.mp4>
set -e
F="$1"; OUT="$2"; D="$(cd "$(dirname "$0")" && pwd)"; S="$D/../../remotion/public/sfx/freesound"
LEN=18.21   # 44 Beats bei 145 bpm
POP="$S/car_antilag_no_cleanup_32float_by_modusm.mp3"
# Knallzeiten = carporn_garage.py KNALL_ZEITEN (Einstellung 5 ab Beat 30, Knalle auf Beat 1, 2, 2.5, 4, 5)
K=(12.83 13.24 13.45 14.07 14.48); Q=(1.55 1.39 0.45 1.95 5.26)
ffmpeg -v error -y -framerate 30 -i "$F/f_%04d.png" \
  -i "$D/musik/phonk_145_7.wav" \
  -i "$S/big_garage_door_opening_by_tlalinne.mp3" \
  -i "$S/fluorescent_light_flicker_on_by_qvantor.mp3" \
  -i "$POP" -i "$POP" -i "$POP" -i "$POP" -i "$POP" \
  -filter_complex "
[0:v]eq=gamma=1.55:brightness=0.02:enable='lt(t,3.31)',scale=1080:1920:flags=lanczos,format=yuv420p[v];
[1:a]atrim=0:$LEN,asplit[ma][mb];
[ma]atrim=0:3.31,lowpass=f=500,volume=0.12[m1];
[mb]atrim=3.31:$LEN,asetpts=PTS-STARTPTS,volume='if(between(t,9.35,11.4),0.07,0.2)':eval=frame,afade=t=out:st=$(echo "$LEN-3.31-0.8"|bc):d=0.8[m2];
[m1][m2]concat=n=2:v=0:a=1[m];
[2:a]atrim=0:2.8,afade=t=in:d=0.2,afade=t=out:st=2.3:d=0.5,adelay=500|500,volume=0.9[tor];
[3:a]atrim=0:1.6,afade=t=out:st=1.2:d=0.4,adelay=3310|3310,volume=0.8[lampe];
[4:a]atrim=start=${Q[0]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(echo "${K[0]}*1000/1"|bc)|$(echo "${K[0]}*1000/1"|bc),volume=5.5[p0];
[5:a]atrim=start=${Q[1]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(echo "${K[1]}*1000/1"|bc)|$(echo "${K[1]}*1000/1"|bc),volume=5.5[p1];
[6:a]atrim=start=${Q[2]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(echo "${K[2]}*1000/1"|bc)|$(echo "${K[2]}*1000/1"|bc),volume=5.5[p2];
[7:a]atrim=start=${Q[3]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(echo "${K[3]}*1000/1"|bc)|$(echo "${K[3]}*1000/1"|bc),volume=5.5[p3];
[8:a]atrim=start=${Q[4]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(echo "${K[4]}*1000/1"|bc)|$(echo "${K[4]}*1000/1"|bc),volume=5.5[p4];
[m][tor][lampe][p0][p1][p2][p3][p4]amix=inputs=8:normalize=0,atrim=0:$LEN,volume=${GAIN:-1.25},alimiter=limit=0.85:level=false[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $LEN "$OUT"
echo "fertig: $OUT"
