#!/bin/bash
# bogen.sh <projekt> [anzahl]: DUR setzen, Geräusche schreiben, Kontaktbogen über das ganze Video
cd "$(dirname "$0")/../$1"; mkdir -p st parts
python3 - <<'P'
import json,re
D=round(json.load(open('words.json'))[-1]['e']+.15+.8,1);s=open('film.js').read();open('film.js','w').write(re.sub(r'const DUR=[\d.]+',f'const DUR={D}',s))
P
node ../kit/render.mjs sfx; rm -f st/*; node ../kit/render.mjs still $(node ../kit/render.mjs sc | python3 -c "
import json,sys;print(*[round(a+(b-a)*f,2) for a,b in json.load(sys.stdin) for f in ((.93,) if b-a<2.6 else (.45,.95))])")
montage st/*.jpg -crop 1080x1200+0+200 +repage -resize 200x -tile 9x -geometry +3+3 s.jpg
