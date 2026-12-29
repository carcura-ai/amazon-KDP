"""Eigener Ton: python3 ton3.py <ringe|takt|faden> <ev.json> <aus.wav>"""
import json,sys,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
M=sys.argv[1];J=json.load(open(sys.argv[2]));SR=48000;D=J['dur'];N=int(SR*D);E=J['ev'];TE=J['tE'] if J['tE']<1e8 else None
rg=np.random.default_rng(5);t=np.arange(N)/SR;o=np.zeros((N,2));wet=np.zeros((N,2))
def put(b,a,at,v,pan=0):
    i=int(at*SR);j=max(0,-i);a=a[j:];i=max(0,i);a=a[:max(0,N-i)];b[i:i+len(a),0]+=a*v*np.sqrt((1-pan)/2);b[i:i+len(a),1]+=a*v*np.sqrt((1+pan)/2)
flt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
X=lambda d:np.arange(int(d*SR))/SR
def ton(f,d,P,att=.002):
    x=X(d);return sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in P)*np.minimum(1,x/att)
GL=((1,1,2.4),(2,.4,4),(3.01,.2,6),(5.4,.1,10),(8.9,.04,18));MB=((1,1,5),(4,.28,14),(9.2,.08,30));ZP=((1,1,3.2),(2,.5,4.5),(3,.33,6),(4,.2,8),(5,.12,10),(6,.07,13))
def pad(CH,L,v,D2):
    for c in range(int(D2/L)+1):
        d=min(L+1.5,D2+.2-c*L)
        if d<.4:break
        x=X(d);e=np.minimum(1,x/1.2)*np.clip((d-x)/min(1.5,d/2),0,1);u=min(1,c*L/D2)
        for m in CH[c%len(CH)]:
            for dt in(-.05,.05):put(o,sum(np.sin(2*np.pi*hz(m+dt)*h*x+h*dt*9)/h**(2.4-u*.8) for h in range(1,7))*e,c*L,v*(1+.6*u),dt*9)
def knall(at,ch):
    x=X(2.0);put(o,np.sin(2*np.pi*(36*x+60*(1-np.exp(-x*9))/9))*np.exp(-x*2.6),at,.8)
    for s in(-.6,.6):put(o,flt(rg.standard_normal(len(x)),2600,'low')*np.exp(-x*4.5),at,.34,s)
    for i,m in enumerate(ch):put(wet,ton(hz(m),2.2,GL),at+.02*i,.12,(-1)**i*.5)
    for _ in range(120):xx=X(.12);put(o,np.sin(2*np.pi*rg.uniform(2400,8200)*xx)*np.exp(-xx*45),at+rg.exponential(.35),.026,rg.uniform(-.95,.95))
if M=='ringe':
    pad([(38,45,53,57),(34,46,50,58),(41,48,53,57),(36,43,52,55)],3.6,.024,TE)
    SC=[0,3,5,7,10];last=-1
    for s,k,v,p in E:
        n=int(v)
        if k==0:put(wet,ton(hz(62+[0,7,3,10][n%4]),.5,MB),s,.085,p);put(o,np.sin(2*np.pi*95*X(.09))*np.exp(-X(.09)*45),s,.16,p)
        if k==1:
            q=n-1;m=62+12*(q//10)+SC[q%5]+(12 if q%10>4 else 0);m=min(m,98);put(wet,ton(hz(m),1.8,GL),s,.17,p);put(o,np.sin(2*np.pi*(50*X(.3)+3*(1-np.exp(-X(.3)*25))))*np.exp(-X(.3)*11),s,.22)
            z=X(.28);put(o,flt(rg.standard_normal(len(z)),[2500,9000],'band')*np.exp(-z*16),s,.07,p)
    knall(TE,(62,69,74,77,81,86))
elif M=='takt':
    pad([(41,48,57,60),(45,52,55,60),(38,45,53,57),(43,50,55,62)],4.25,.013,D)
    PT=[0,2,4,7,9]
    for s,k,v,p in E:i=int(v);m=53+12*((16-i)//5)+PT[(16-i)%5];put(wet,ton(hz(m),1.5,MB if m<77 else GL),s,.082,p)
    for i in range(17):m=53+12*((16-i)//5)+PT[(16-i)%5];put(wet,ton(hz(m),2.2,GL),0,.045,(-1)**i*.6)
    x=X(1.4);put(o,(np.sin(2*np.pi*hz(41)*x)*np.exp(-x*2)),0,.3)
    q=X(1.4);put(o,flt(rg.standard_normal(len(q)),[400,5000],'band')*(q/1.4)**3,D-1.4,.10)
else:
    pad([(40,47,55,59),(36,43,52,59),(43,50,55,62),(38,45,54,57)],3.9,.022,TE)
    ME=[0,4,2,7,4,9,7,12,9,7,11,14,12,9,7,4];last=-9;st=0
    for s,k,v,p in E[:-1]:
        c=[(0,3,7,10,12),(-4,0,3,7,8),(3,7,10,14,15),(-2,2,5,9,10)][int(s/3.9)%4];g=s-last;last=s;st+=1
        m=64+c[(st*3)%5]+(12 if (st//5)%2 else 0);put(wet,ton(hz(m),1.6,ZP),s,.13*min(1,.45+g*2),p*.8)
        if g>.12:n=int(v);put(o,np.sin(2*np.pi*(52*X(.25)+2.5*(1-np.exp(-X(.25)*25))))*np.exp(-X(.25)*13),s,.10+.0012*n)
    knall(TE,(64,71,76,79,83,88))
if TE:
    a=TE-7;q=int(7*SR);r=np.linspace(0,1,q);put(o,flt(rg.standard_normal(q),[300,3800],'band')*r**2.4*.12+np.sin(2*np.pi*np.cumsum(70+230*r**2)/SR)*r**2*.07,a,1)
    g=np.interp(t,[0,TE-.10,TE-.08,TE-.004,TE,TE+.01],[1,1,0,0,0,1])
else:g=np.ones(N)
fb=np.zeros((N,2))
for d,a in((.031,.32),(.047,.28),(.073,.24),(.113,.2),(.171,.16),(.257,.12),(.381,.09),(.563,.06)):i=int(d*SR);fb[i:]+=np.roll(wet,1,axis=1)[:-i]*a
if TE:
    i=int(TE*SR);pre=o+wet+fb;pre*=g[:,None]
    # der Knall selbst beginnt exakt bei TE und bleibt ungekürzt
    o=pre
else:o=o+wet+fb
o*=np.interp(t,[0,.004,D-.2,D],[0,1,1,0 if TE else .25])[:,None];o=np.tanh(o*1.3);o*=.8/abs(o).max();wavfile.write(sys.argv[3],SR,(o*32767).astype(np.int16))
