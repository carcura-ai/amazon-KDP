"""Musik A verlängern und bis zu einem Zeitpunkt leiser: python3 musik-lang.py <musik.wav|mp3> <aus.mp3> <Länge s> [leise bis s]. Wiederholt 8 Takte (74 BPM) an der ähnlichsten Stelle."""
import sys,subprocess,numpy as np
SR=48000;f,o,L=sys.argv[1],sys.argv[2],float(sys.argv[3]);q=float(sys.argv[4]) if len(sys.argv)>4 else 0
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
if len(a)<L*SR:
    P=int(8*4*60/74*SR);m=a.mean(1);n=SR*2;best=max(((float(np.corrcoef(m[c-n:c],m[c-P-n:c-P])[0,1]),c) for c in range(P+n,len(m),SR//4)))
    c=best[1];x=int(.04*SR);w=np.linspace(0,1,x)[:,None];print('Naht',round(c/SR,2),'Ähnlichkeit',round(best[0],3))
    a=np.concatenate([a[:c-x],a[c-x:c]*(1-w)+a[c-P-x:c-P]*w,a[c-P:]])
a=a[:int(L*SR)].copy()
if q:t=np.arange(len(a))/SR;a*=(.68+.32*np.clip((t-q+.15)/.3,0,1))[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','192k',o],input=a.astype(np.float32).tobytes(),check=True);print(len(a)/SR)
