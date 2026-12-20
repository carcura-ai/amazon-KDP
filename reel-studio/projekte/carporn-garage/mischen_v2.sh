#!/bin/bash
# Carporn v2: Bilder (720x1280) → MP4 1080x1920 mit Grade + Korn; Phonk gedämpft bis zum Drop, ein Beat Stille, Boom auf dem Drop.
# Zeiten = carporn_v2.py (145 bpm, Beats [4,4,4,4,6,6,7,9]). Aufruf: mischen_v2.sh <frames-ordner> <ausgabe.mp4>
set -e
F="$1"; OUT="$2"; D="$(cd "$(dirname "$0")" && pwd)"; S="$D/../../remotion/public/sfx/freesound"
LEN=18.21; DROP=4.966; STILLE=4.552
POP="$S/car_antilag_no_cleanup_32float_by_modusm.mp3"; TINK="$S/fluorescent_lamp_start_8_wav_by_gilligan.mp3"
K=(12.000 12.414 12.621 13.241 13.655); Q=(1.55 1.39 0.45 1.95 5.26)       # Knallzeiten / Quellstellen im Antilag-Sound
L=(3.43 3.70 3.97 4.24 4.51)                                               # LED-Leisten springen an
ms() { echo "$1*1000/1" | bc; }
c() { echo "$1" | bc -l | awk '{printf "%.3f", $1}'; }
pops=""; for i in 0 1 2 3 4; do
  pops+="[$((6+i)):a]atrim=start=${Q[$i]}:duration=0.4,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.15,adelay=$(ms ${K[$i]})|$(ms ${K[$i]}),volume=5.5[p$i];"
done
tinks=""; for i in 0 1 2 3 4; do
  t=$(c "${L[$i]}-0.08")
  tinks+="[$((11+i)):a]atrim=start=0.40:duration=0.45,asetpts=PTS-STARTPTS,afade=t=out:st=0.3:d=0.15,adelay=$(ms $t)|$(ms $t),volume=0.9[t$i];"
done
ffmpeg -v error -y -framerate 30 -i "$F/f_%04d.png" \
  -i "$D/musik/phonk_145_7.wav" \
  -i "$S/big_garage_door_opening_by_tlalinne.mp3" \
  -i "$S/cinematic_riser_3_subtle_by_beaconstudio.mp3" \
  -i "$S/dsgnstngr_basic_trailer_boom_impact_by_h.mp3" \
  -i "$S/dsgnwhsh_whoosh_futuristic_synthetic_pas.mp3" \
  -i "$POP" -i "$POP" -i "$POP" -i "$POP" -i "$POP" \
  -i "$TINK" -i "$TINK" -i "$TINK" -i "$TINK" -i "$TINK" \
  -filter_complex "
[0:v]scale=1080:1920:flags=lanczos,eq=contrast=1.06:saturation=1.08,colorbalance=bs=0.04:bm=0.02:rh=0.03,noise=alls=5:allf=t,vignette=PI/5,format=yuv420p[v];
[1:a]atrim=0:$LEN,asplit[ma][mb];
[ma]atrim=0:$STILLE,lowpass=f=450,volume=0.12,afade=t=in:d=0.6[m1];
[mb]atrim=$DROP:$LEN,asetpts=PTS-STARTPTS,volume='if(between(t,6.62,9.52),0.07,0.2)':eval=frame,afade=t=out:st=$(c "$LEN-$DROP-1.0"):d=1.0[m2];
anullsrc=r=48000:cl=stereo,atrim=0:$(c "$DROP-$STILLE")[mstill];
[m1][mstill][m2]concat=n=3:v=0:a=1[m];
[2:a]atrim=0:2.2,afade=t=in:d=0.15,afade=t=out:st=1.7:d=0.5,adelay=1750|1750,volume=1.0[tor];
[3:a]atrim=0:2.27,afade=t=in:d=0.5,adelay=$(ms $(c "$STILLE-2.27"))|$(ms $(c "$STILLE-2.27")),volume=1.3[riser];
[4:a]atrim=0:3.0,afade=t=out:st=2.0:d=1.0,adelay=$(ms $DROP)|$(ms $DROP),volume=1.1[boom];
[5:a]atrim=0:2.6,afade=t=out:st=2.1:d=0.5,adelay=$(ms 5.04)|$(ms 5.04),volume=0.7[wh1];
$pops $tinks
[m][tor][riser][boom][wh1][p0][p1][p2][p3][p4][t0][t1][t2][t3][t4]amix=inputs=15:normalize=0,atrim=0:$LEN,volume=${GAIN:-1.15},alimiter=limit=0.85:level=false[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset slow -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $LEN "$OUT"
echo "fertig: $OUT"
