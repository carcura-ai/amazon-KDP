import json, re, subprocess, numpy as np
d = json.load(open('take1_roh.json'))
ch, st, en = d['characters'], d['character_start_times_seconds'], d['character_end_times_seconds']
# Sätze ohne Tags: Zeichenindex-Bereiche
txt = ''.join(ch)
spans = []; i = 0; cur = None
while i < len(txt):
    if txt[i] == '[':
        j = txt.index(']', i); i = j + 1; continue
    if cur is None and not txt[i].isspace(): cur = i
    if cur is not None and txt[i] in '.!?“' and (i + 1 >= len(txt) or txt[i+1] in ' \n“['):
        k = i + 1 if (i + 1 < len(txt) and txt[i+1] == '“') else i
        spans.append((cur, k)); cur = None; i = k + 1; continue
    i += 1
raus = []
import os
lang = json.loads(os.environ.get('LANG_PAUSEN','{}')) or {'Sechs Menschen': 0.35, 'Ein Jahr': 0.4, 'Nach achtundzwanzig': 0.3, 'Die nächsten': 0.35, 'Doch dann': 0.45, 'Bei vielen': 0.45, 'Der Spuk war': 0.7, 'Die sechs Toten': 0.6}
# Pegel für Kantenfeinschliff
sr = 16000
a = np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','take1_roh.mp3','-ar',str(sr),'-ac','1','-f','s16le','-'],capture_output=True).stdout, np.int16).astype(np.float32)/32768
rms = lambda t: float(np.sqrt(np.mean(a[int(t*sr):int(t*sr)+160]**2)) + 1e-9)
def kante(t, richtung):
    for _ in range(40):  # bis 200 ms wandern, solange über Grundrauschen
        n = t + richtung*0.005
        if n < 0 or rms(n) < 0.004: break
        t = n
    return t
teile = []
for a0, a1 in spans:
    s = txt[a0:a1+1].strip()
    if any(s.startswith(r) for r in raus): print('RAUS:', s); continue
    t0 = kante(st[a0], -1) - 0.02; t1 = kante(en[a1], +1) + 0.06
    pause = next((v for k, v in lang.items() if s.startswith(k)), 0.15)
    teile.append((max(0, t0), t1, pause, s))
fl, inp = [], []
for n, (t0, t1, p, s) in enumerate(teile):
    fl.append(f"[0:a]atrim={t0:.3f}:{t1:.3f},asetpts=PTS-STARTPTS,silenceremove=stop_periods=-1:stop_duration=0.18:stop_threshold=-42dB:stop_silence=0.14:detection=rms:window=0.03,afade=t=in:d=0.005,areverse,afade=t=in:d=0.005,areverse[s{n}]")
    fl.append(f"anullsrc=r=44100:cl=mono,atrim=0:{p:.3f}[p{n}]")
    inp.append(f"[p{n}][s{n}]")
fl.append(''.join(inp) + f"concat=n={2*len(teile)}:v=0:a=1[o]")
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','take1_roh.mp3','-filter_complex',';'.join(fl),'-map','[o]','-ac','1','-ar','44100','voice_v4_raw.wav'],check=True)
json.dump([dict(t0=t0,t1=t1,pause=p,text=s) for t0,t1,p,s in teile], open('voice_v2_teile.json','w'), ensure_ascii=False, indent=1)
print(len(teile), 'Sätze behalten')
