"""Pausen der Stimme kürzen (Lücke > 0,3 s -> 0,16 s) und leicht beschleunigen; Wortzeiten mitrechnen.
python3 straffen.py  -> ausgabe/stimme.wav + ausgabe/stimme.woerter.json (aus *_roh)"""
import json, subprocess
W = json.load(open('ausgabe/stimme_roh.woerter.json'))
LUECKE, REST, TEMPO = .22, .12, 1.10
teile, a = [], W[0]['von']
for i in range(len(W) - 1):
    if W[i + 1]['von'] - W[i]['bis'] > LUECKE:
        teile.append((a, W[i]['bis'] + .06)); a = W[i + 1]['von'] - .04
teile.append((a, W[-1]['bis'] + .25))
f, kette, neu, pos = [], '', [], 0.0
for k, (s, e) in enumerate(teile):
    f.append(f"[0]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,apad=pad_dur={REST}[s{k}]"); kette += f"[s{k}]"
    for w in W:
        if s - .001 <= w['von'] < e: neu.append({'wort': w['wort'], 'von': (pos + w['von'] - s) / TEMPO, 'bis': (pos + w['bis'] - s) / TEMPO})
    pos += e - s + REST
f.append(f"{kette}concat=n={len(teile)}:v=0:a=1,atempo={TEMPO},aresample=48000[o]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'ausgabe/stimme_roh.mp3', '-filter_complex', ';'.join(f), '-map', '[o]', 'ausgabe/stimme.wav'], check=True)
json.dump(neu, open('ausgabe/stimme.woerter.json', 'w'), ensure_ascii=False, indent=0)
print(f"{len(teile)} Teile, Länge {pos / TEMPO:.2f} s")
