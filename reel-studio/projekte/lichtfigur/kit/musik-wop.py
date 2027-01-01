"""Ruhige Musik für „Weird On Purpose“, komplett selbst erzeugt (keine Fremdrechte): python3 musik-wop.py <aus.wav> [sekunden] [variante 0-3]"""
import sys,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
from scipy.io import wavfile
SR=48000;D=float(sys.argv[2]) if len(sys.argv)>2 else 60;var=int(sys.argv[3]) if len(sys.argv)>3 else 0
N=int(SR*(D+4));BPM=84;B=60/BPM;r=np.random.default_rng(7+var);L=np.zeros((N,2));dr=np.zeros((N,2));hz=lambda m:440*2**((m-69)/12)
def add(bus,x,t,v,pan=0):
    i=int(max(0,t)*SR);x=x[:max(0,N-i)]
    if not len(x):return
    bus[i:i+len(x),0]+=x*v*(1-max(0,pan));bus[i:i+len(x),1]+=x*v*(1+min(0,pan))
def ep(m,d):
    t=np.arange(int(d*SR))/SR;f=hz(m);a=1-np.exp(-t*400);return a*(np.sin(2*np.pi*f*t+.9*np.exp(-t*5)*np.sin(2*np.pi*f*t*2))*np.exp(-t*1.7)+.18*np.sin(2*np.pi*f*4*t)*np.exp(-t*9))*np.clip((d-t)/.08,0,1)
def pad(m,d):
    t=np.arange(int(d*SR))/SR;f=hz(m);e=np.clip(t/.9,0,1)*np.clip((d-t)/.9,0,1);return e*sum(np.sin(2*np.pi*f*q*t+p)/k for q,k,p in((1,1,0),(1.004,1,1),(2,5,2)))
def bass(m,d):
    t=np.arange(int(d*SR))/SR;f=hz(m);return (1-np.exp(-t*90))*np.exp(-t*1.1)*(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*np.clip((d-t)/.06,0,1)
CH=[[(48,[60,64,67,71]),(45,[60,64,67,69]),(41,[60,64,65,69]),(43,[59,62,64,67])],[(45,[60,64,67,71]),(41,[60,64,65,69]),(48,[59,64,67,71]),(43,[59,62,67,69])],[(50,[60,65,69,72]),(43,[59,65,69,71]),(48,[59,64,67,71]),(45,[60,64,67,71])],[(41,[60,64,65,69]),(43,[59,62,64,67]),(45,[60,64,67,71]),(48,[59,64,67,71])]][var%4]
bar=4*B;k=0;t=0.
while t<D+2:
    root,c=CH[k%4];[add(L,pad(m,bar+.9),t,.030,(-.3,.3)[i%2]) for i,m in enumerate(c)]
    pat=[0,1.5,2.5,3] if k%2==0 else [0,1,2.5,3.5]
    for j,q in enumerate(pat):add(L,ep(c[(j*2+k)%4]+12*(j==2),1.9),t+q*B+r.uniform(-.008,.012),.10*r.uniform(.8,1.05),(.35,-.3)[j%2])
    add(L,bass(root-12,B*1.9),t,.24);add(L,bass(root-12,B*1.2),t+2.5*B,.17)
    if k>=2:
        for b in range(4):
            x=np.arange(int(.22*SR))/SR
            if b%2==0:add(dr,np.sin(2*np.pi*(46*x+14*(1-np.exp(-x*32))))*np.exp(-x*17),t+b*B,.30)
            else:
                n=r.standard_normal(len(x));add(dr,sosfilt(butter(2,[900,3800],'band',fs=SR,output='sos'),n)*np.exp(-x*34),t+b*B,.07)
            for h in (0,.5):y=r.standard_normal(int(.05*SR));add(dr,sosfilt(butter(2,6500,'high',fs=SR,output='sos'),y)*np.exp(-np.arange(len(y))/SR*90),t+(b+h)*B+(.03 if h else 0),.018,.2)
    t+=bar;k+=1
x=np.arange(int(1.9*SR))/SR;ir=np.stack([r.standard_normal(len(x))*np.exp(-x*3.4) for _ in(0,1)],1);ir=sosfilt(butter(2,[250,4200],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
w=np.stack([fftconvolve(L[:,i],ir[:,i])[:N] for i in(0,1)],1);m=L+.28*w+dr;m=sosfilt(butter(2,7500,'low',fs=SR,output='sos'),m,axis=0)[:int(D*SR)];m*=.7/np.abs(m).max();m[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]
wavfile.write(sys.argv[1],SR,(m*32767).astype(np.int16));print('Musik',D,'s Variante',var)
