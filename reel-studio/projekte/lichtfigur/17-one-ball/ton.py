"""Eigener Ton zur Simulation: python3 ton.py <ev.json> <aus.wav>. Fläche, Glocke je Schnitt (Moll-Pentatonik), Klingen-Zischen, Glassplitter je neuer Kugel, Anstieg, Knall."""
import json,sys,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000;D=43.5;N=int(SR*D);E=json.load(open(sys.argv[1]));TB=E[-1][0];rg=np.random.default_rng(3);t=np.arange(N)/SR
o=np.zeros((N,2));wet=np.zeros((N,2))
def put(b,a,at,v,pan=0):
    i=int(at*SR);j=max(0,-i);a=a[j:];i=max(0,i);a=a[:N-i];b[i:i+len(a),0]+=a*v*np.sqrt((1-pan)/2);b[i:i+len(a),1]+=a*v*np.sqrt((1+pan)/2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'bandpass',fs=SR,output='sos'),x)
lp=lambda x,a:sosfilt(butter(2,a,fs=SR,output='sos'),x)
def bell(f,d=2.4):
    x=np.arange(int(d*SR))/SR;return sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((1,1,2.2),(2.0,.45,3.5),(3.01,.22,5),(5.4,.12,9),(8.9,.05,16)))*np.minimum(1,x/.002)
hz=lambda m:440*2**((m-69)/12)
# Flächen: 4 Akkorde zu je 4 Schnitten
CH=[(45,52,57,60,64),(41,48,57,60,65),(48,55,60,64,67),(43,50,55,59,62)];L=1.45*4
for c in range(8):
    x=np.arange(int((L+1.6)*SR))/SR;e=np.minimum(1,x/1.4)*np.clip((L+1.6-x)/1.6,0,1);up=min(1,c/6)
    for m in CH[c%4]:
        for dt in(-.05,.05):
            f=hz(m+dt);w=sum(np.sin(2*np.pi*f*h*x+h*dt*9)/h**(2.3-up*.8) for h in range(1,7));put(o,w*e*(1+.15*np.sin(2*np.pi*.23*x+m)),c*L,.020+.012*up,dt*9)
SC=[69,72,76,79,81,84,81,79,76,79,84,88]
for k,(s,n,add,x,y) in enumerate(E[:-1]):
    p=max(-.7,min(.7,x/500))
    q=int(.42*SR);z=bp(rg.standard_normal(q),900,5200)*np.linspace(0,1,q)**3;put(o,z,s+.2-.42,.10,p)
    put(wet,bell(hz(SC[k%12])),s,.17 if add else .06,p)
    if add:
        put(wet,bell(hz(SC[k%12]-12),2.8),s,.10,-p)
        xx=np.arange(int(.5*SR))/SR;put(o,np.sin(2*np.pi*(48*xx+34*(1-np.exp(-xx*22))/22*2))*np.exp(-xx*8),s,.20+.008*k)
        for _ in range(int(min(46,4+add**.55))):
            xx=np.arange(int(.09*SR))/SR;put(wet,np.sin(2*np.pi*rg.uniform(2600,7200)*xx)*np.exp(-xx*70),s+abs(rg.normal(0,.13)),.018,rg.uniform(-.9,.9))
q=int((TB-33)*SR);r=np.linspace(0,1,q);z=bp(rg.standard_normal(q),300,3800)*r**2.4*.16+np.sin(2*np.pi*np.cumsum(70+240*r**2)/SR)*r**2*.09;z*=1-.45*r*(.5+.5*np.sin(2*np.pi*np.cumsum(3+9*r)/SR));put(o,z,33,1)
# kurze Stille vor dem Knall
g=np.interp(t,[0,TB-.16,TB-.13,TB-.005,TB,TB+.01],[1,1,.0,.0,0,1]);w2=wet.copy()
fb=np.zeros((N,2));  # Hall
for d,a in((.031,.32),(.047,.28),(.073,.24),(.113,.2),(.171,.16),(.257,.12),(.381,.09),(.563,.06)):
    i=int(d*SR);fb[i:]+=np.roll(w2,1,axis=1)[:-i]*a
o=(o+wet+fb)*g[:,None]
x=np.arange(int(2.0*SR))/SR;put(o,np.sin(2*np.pi*(34*x+60*(1-np.exp(-x*9))/9))*np.exp(-x*2.6),TB,.85)
for s in(-.6,.6):put(o,lp(rg.standard_normal(len(x)),2600)*np.exp(-x*4.2),TB,.42,s)
for _ in range(150):
    xx=np.arange(int(.12*SR))/SR;put(o,np.sin(2*np.pi*rg.uniform(2400,8200)*xx)*np.exp(-xx*45),TB+rg.exponential(.38),.03,rg.uniform(-.95,.95))
put(o,bell(hz(81),1.0),TB+1.0,.16)
o*=np.interp(t,[0,.03,D-.25,D],[0,1,1,0])[:,None];o=np.tanh(o*1.3);o*=.8/abs(o).max();wavfile.write(sys.argv[2],SR,(o*32767).astype(np.int16))
