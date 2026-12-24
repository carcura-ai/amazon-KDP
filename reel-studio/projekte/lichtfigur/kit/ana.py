import numpy as np,subprocess,sys,glob
SR=22050
def L(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
def S(a,n=2048,h=512):
    w=np.hanning(n);return np.abs(np.array([np.fft.rfft(a[i:i+n]*w) for i in range(0,len(a)-n,h)]))
for f in sorted(glob.glob('*.mp4'))[:8]:
    a=L(f);X=S(a);fr=np.fft.rfftfreq(2048,1/SR);dt=512/SR
    lo=np.log1p(200*X[:,(fr<160)]).sum(1);hi=np.log1p(200*X[:,(fr>6000)]).sum(1)
    r=[]
    for nm,b in(('bass',lo),('hoehen',hi)):
        o=np.maximum(0,np.diff(b));o-=o.mean();ac=np.correlate(o,o,'full')[len(o)-1:]/((o**2).sum())
        lags=np.arange(int(.3/dt),int(1.1/dt));k=lags[np.argsort(-ac[lags])[:3]];r.append(nm+' '+' '.join(f"{60/(q*dt):.0f}({ac[q]:.2f})" for q in k))
    N=8192;Y=S(a,N,4096);F=np.fft.rfftfreq(N,1/SR);m=(F>55)&(F<330);C=np.zeros(12);pw=np.median(Y[:,m],0)
    for q,v in zip(F[m],pw):C[int(round(12*np.log2(q/440)+69))%12]+=v
    nn='C C# D D# E F F# G G# A A# H'.split()
    M,mi=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]
    K=sorted([(np.corrcoef(C,np.roll(p,i))[0,1],nn[i]+l) for i in range(12) for p,l in((M,' Dur'),(mi,' Moll'))])[::-1][:2]
    e=np.sqrt(np.convolve(a**2,np.ones(SR)/SR,'same')[::SR*4]);P=(Y**2).mean(0);t=P.sum()
    print(f,f"{len(a)/SR:.0f}s",'|',' ; '.join(r),'|',[(k,round(c,2)) for c,k in K],'| Pegel/4s',' '.join(f"{20*np.log10(x+1e-6):.0f}" for x in e),'| <80Hz %.0f%% 80-250 %.0f%% >4k %.1f%%'%(100*P[F<80].sum()/t,100*P[(F>=80)&(F<250)].sum()/t,100*P[F>4000].sum()/t))
