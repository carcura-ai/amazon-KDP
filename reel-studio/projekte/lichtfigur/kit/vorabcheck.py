"""Vorabcheck vor dem Posten: misst Sekunde für Sekunde, wo ein Video stehen bleibt. Keine Viral-Vorhersage.
python3 kit/vorabcheck.py vorrat/14_dollar_auction.mp4 [weitere …]
Bewegung = mittlere Bildänderung je Sekunde (0–255, 4 Bilder/s) · Pause = Ton 20 dB unter dem lautesten Zehntel."""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
W,H,F=108,192,4
def lies(a):return subprocess.run(['ffmpeg','-v','error','-threads','2',*a,'-'],capture_output=True,check=True).stdout
def check(p):
    v=np.frombuffer(lies(['-i',p,'-an','-vf',f'fps={F},scale={W}:{H},format=gray','-f','rawvideo']),np.uint8).reshape(-1,H,W).astype(np.float32)
    a=np.frombuffer(lies(['-i',p,'-vn','-ac','1','-ar','8000','-f','f32le']),np.float32)
    d=np.abs(np.diff(v,axis=0)).mean((1,2));n=len(d)//F;s=d[:n*F].reshape(n,F).mean(1)
    r=np.sqrt((a[:len(a)//800*800].reshape(-1,800)**2).mean(1))+1e-6;db=20*np.log10(r);leise=db<np.percentile(db,90)-20
    def laeufe(m,t):
        o=[];i=0
        while i<len(m):
            j=i
            while j<len(m) and m[j]:j+=1
            if j-i>=t:o.append((i,j))
            i=max(j,i+1)
        return o
    ruhig=laeufe(d<.6,int(1.5*F));pause=[x for x in laeufe(leise,6) if x[1]<len(leise)-5]
    zacken=''.join('▁▂▃▄▅▆▇█'[int(min(7,x/2))] for x in s)
    z=lambda L,k:', '.join(f'{i/k:.1f}–{j/k:.1f} s' for i,j in L) or 'keine'
    return f"{p.split('/')[-1]}: {len(v)/F:.0f} s · Bewegung Start (0–3 s) {s[:3].mean():.1f}, gesamt {s.mean():.1f}\n  {zacken}\n  Standbild ab 1,5 s: {z(ruhig,F)} · Tonpausen ab 0,6 s: {z(pause,10)}"
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex:
        for t in ex.map(check,sys.argv[1:]):print(t,flush=True)
