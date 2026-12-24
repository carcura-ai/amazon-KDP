"""Ton „Quiet people win deals“: Stimme (Steven, ElevenLabs) + selbst erzeugte Musik (numpy, keine fremde Lizenz) + CC0-Geräusche. Musik schweigt, wo der Raum still wird."""
import json,subprocess,numpy as np
SR=48000;DUR=67.4;N=int(SR*DUR);X='/home/user/amazon-KDP/reel-studio/remotion/public/sfx/';F=X+'freesound/';OFF=.15
W=json.load(open('words.json'));T=lambda i:W[i]['s']+OFF;E=lambda i:W[i]['e']+OFF
def load(f,ss=0,d=None,flt=''):
    a=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f]+(['-af',flt] if flt else [])+['-ar',str(SR),'-ac','2','-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
mix=np.zeros((N,2));t=np.arange(N)/SR
def put(bus,a,at,v,d=None):
    if d: a=a[:int(d*SR)].copy(); n=min(len(a),int(.08*SR)); a[-n:]*=np.linspace(1,0,n)[:,None]
    i=int(at*SR); a=a[max(0,-i):]; i=max(0,i); a=a[:max(0,N-i)]; bus[i:i+len(a)]+=a*v
# Musik: 84 BPM, d-Moll
beat=60/84;mus=np.zeros((N,2));f=lambda m:440*2**((m-69)/12)
CH=[[38,57,62,65],[34,58,62,65],[41,57,60,65],[36,55,60,64]]
bar=beat*4
for b in range(int(DUR/bar)+1):
    ch=CH[(b//2)%4];a=int(b*bar*SR);L=int(bar*1.25*SR);
    if a>=N: break
    u=np.arange(L)/SR;env=np.minimum(1,u/.5)*np.minimum(1,(bar*1.25-u)/.6)
    s=np.zeros((L,2))
    for k,m in enumerate(ch):
        for dt,pan in((-.07,.3),(.06,.7)):
            w=sum(np.sin(2*np.pi*f(m)*(1+dt*.01)*h*u+k)/h**2.1 for h in(1,2,3,4))*(.5 if k==0 else .22)
            s[:,0]+=w*(1-pan);s[:,1]+=w*pan
    s*=env[:,None];e=min(N,a+L);mus[a:e]+=s[:e-a]
    for q in range(8):   # leises Zupfen
        m=ch[1+[0,2,1,2,0,1,2,1][q]]+12;ta=b*bar+q*beat/2;i=int(ta*SR);l=int(.9*SR);uu=np.arange(l)/SR
        n=(np.sin(2*np.pi*f(m)*uu)+.35*np.sin(4*np.pi*f(m)*uu))*np.exp(-uu*6)*np.minimum(1,uu/.004)*.13
        if i<N:
            e=min(N,i+l);p=.35+.3*(q%2);mus[i:e,0]+=n[:e-i]*(1-p);mus[i:e,1]+=n[:e-i]*p
    for q in(0,2):       # Tiefpuls
        i=int((b*bar+q*beat)*SR);l=int(.4*SR);uu=np.arange(l)/SR;n=np.sin(2*np.pi*(48*uu+14*(1-np.exp(-uu*30))/30*2))*np.exp(-uu*9)*.8
        if i<N: e=min(N,i+l);mus[i:e]+=n[:e-i,None]
g=np.interp(t,[0,E(5),E(5)+.12,T(8),T(8)+.5,T(23),T(23)+.12,T(27),T(27)+.6,T(57)-.1,T(57),T(60),T(60)+.4,T(70),T(70)+.6,T(91)-.1,T(91),T(96),T(96)+.4,T(103),T(103)+1.5,T(128),T(128)+.3,T(136),T(136)+.4,T(144)-.4,T(144),DUR-.8,DUR],
 [.8,.8,0,0,.7,.8,0,0,.65,.7,.25,.25,.7,.75,.8,.8,.15,.15,1.1,1.0,1.15,1.0,0,0,.8,.8,.12,.12,.7])
vo=load('take.mp3');vb=np.zeros((N,2));put(vb,vo,OFF,1)
rms=lambda x:np.sqrt(np.mean(x[np.abs(x).max(1)>.01]**2));vb*=.12/rms(vb)
lev=np.convolve(np.abs(vb).max(1)[::480],np.ones(12)/12,'same');duck=1-.45*np.clip(np.repeat(lev,480)[:N]/.06,0,1)
mus*=.05/np.sqrt(np.mean(mus**2));mix+=mus*g[:,None]*duck[:,None]+vb
sfx=np.zeros((N,2));S={k:load(X+k+'.wav') for k in('impact','subdrop','whoosh','whip','pop','click','ding','riser','drop','cash')}
def q(k,at,v,d=None): put(sfx,S[k],at,v,d)
stamp=load(F+'es_stamp_wav_by_eddies2000.mp3');brk=load(F+'shard_of_glass_rolling_back_and_fourth_o.mp3',0,1.2);tick=load(F+'clock_tick_far_t002_by_jjtaynos.mp3',0,3);coin=load(F+'coins_jingle_by_yuliana_yurukova.mp3',0,1.8);boom=load(F+'dsgnstngr_basic_trailer_boom_impact_by_h.mp3',0,1.8)
q('whoosh',0,.3,.4);q('impact',T(2),.5);put(sfx,stamp,T(2),.5);put(sfx,tick,E(5),.7,2.9)
[q('whip',T(8)+k*.37,.1) for k in range(5)]
[q('pop',T(14)+k*.05,.12) for k in range(12)]
q('pop',T(20),.3);q('subdrop',T(23),.35);q('riser',T(31)-1.1,.16,1.1);put(sfx,boom,T(31),.35)
[q('pop',T(32)+.05+k*.14,.16) for k in range(11)];q('drop',T(38),.25)
for k,i in enumerate((42,44,46,49)): q('drop',T(i),.3);q('click',T(i),.3)
q('whoosh',T(52),.3);[q('click',T(52)+.2+k*.09,.16) for k in range(14)]
q('impact',T(57),.3);q('whip',T(60),.2);q('ding',T(62),.12);put(sfx,boom,T(67),.45);put(sfx,brk,T(67),.6);q('impact',T(67),.4)
q('ding',T(75)+.1,.2);q('pop',T(78),.25);q('ding',T(83),.14)
[q('click',T(91)+k*.4167,.55) for k in range(3)];q('ding',T(91)+1.25,.25)
q('riser',T(96)-.7,.18,1.0);q('impact',T(96)+.35,.45);put(sfx,boom,T(96)+.35,.35)
put(sfx,coin,T(103),.45);q('cash',T(106),.18);[q('pop',T(108)+.3+k*.055,.1) for k in range(22)]
q('whoosh',T(112),.3);q('ding',T(112)+1.1,.14);q('whoosh',T(125)-.35,.25,.4);q('impact',T(125),.45);put(sfx,stamp,T(125),.5);q('click',T(128)+.2,.4)
for k in(131,132,133): q('subdrop',T(k),.5,1.0);q('impact',T(k),.22)
q('pop',T(136)+.1,.3);q('cash',T(137)+.1,.25);q('ding',T(137)+.1,.2);q('subdrop',T(144),.35);q('impact',T(146),.3);q('whoosh',DUR-.6,.25,.5)
mix+=sfx*(1-.35*np.clip(np.repeat(lev,480)[:N]/.06,0,1))[:,None]
mix*=.8/np.abs(mix).max()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','mix.wav'],input=mix.astype(np.float32).tobytes(),check=True)
