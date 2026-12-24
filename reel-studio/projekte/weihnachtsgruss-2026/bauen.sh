#!/bin/bash
# Zusammenbau Weihnachtsgruß 2026: Blender-Bilder (jedes 2. Bild, 720x1280) → Zwischenbilder auf 30 fps → 1080x1920 → Textebene → Ton.
# Aufruf: bauen.sh <frames-ordner> <fonts-ordner> <mix.wav> <ausgabe.mp4>
set -e; cd "$(dirname "$0")"; F=$1; FONTS=$2; MIX=$3; OUT=$4; T=$(mktemp -d)
ffmpeg -loglevel error -y -framerate 15 -pattern_type glob -i "$F/f_*.png" \
  -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1080:1920:flags=lanczos" -frames:v 375 "$T/z_%04d.png"
for f in "$T"/z_*.png; do n=$(basename "$f" .png); mv "$f" "$T/f_${n#z_}.png"; done
python3 -I text.py "$T" "$FONTS" ../../brand/logo_weiss.png "$T/txt"
ffmpeg -loglevel error -y -framerate 30 -i "$T/txt/f_%04d.jpg" -i "$MIX" -map 0:v -map 1:a -c:v libx264 -crf 17 -preset slow \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
rm -rf "$T"; echo FERTIG "$OUT"
