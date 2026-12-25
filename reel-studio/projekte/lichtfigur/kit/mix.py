"""Ton der Reihe: python3 ../kit/mix.py <musik.mp3> <ausgabe> – im Projektordner. Stimme take.mp3, Effekte aus sfx.json [[Name, Wortindex, Versatz, Lautstärke, Dauer?]…], Pausen der Musik aus "stille"."""
import json,subprocess,sys,re,numpy as np
SR=48000;OFF=.15;X='/home/user/amazon-KDP/reel-studio/remotion/public/sfx/'
DUR=float(re.search(r'const DUR=([\d.]+)',open('film.js').read())[1]);N=int(SR*DUR)
W=json.load(open('words.json'));J=json.load(open('sfx.json'));T=lambda i:W[i]['s']+OFF
F={'stamp':'es_stamp_wav_by_eddies2000','brk':'shard_of_glass_rolling_back_and_fourth_o','tick':'clock_tick_far_t002_by_jjtaynos','coin':'coins_jingle_by_yuliana_yurukova','boom':'dsgnstngr_basic_trailer_boom_impact_by_h','paper':'paper_rustling_03'}
import glob
def load(f,af=''):
    r=subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).reshape(-1,2).copy()
def put(bus,a,at,v,d=None):
    if d:a=a[:int(d*SR)].copy()
    n=min(len(a),int(.06*SR));a=a.copy();a[-n:]*=np.linspace(1,0,n)[:,None];i=int(at*SR);a=a[max(0,-i):];i=max(0,i);a=a[:max(0,N-i)];bus[i:i+len(a)]+=a*v
rms=lambda x:np.sqrt(np.mean(x[np.abs(x).max(1)>.01]**2))
vb=np.zeros((N,2));put(vb,load('take.mp3','highpass=f=85,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1'),OFF,1);vb*=.13/rms(vb)
mb=np.zeros((N,2))
if sys.argv[1]!='-':put(mb,load(sys.argv[1]),0,1);mb*=.085/rms(mb)
lev=np.convolve(np.abs(vb).max(1)[::480],np.ones(16)/16,'same');sp=np.clip(np.repeat(lev,480),0,.05)[:N]/.05;sp=np.pad(sp,(0,N-len(sp)))
# Mitten der Musik unter der Stimme absenken, Bass bleibt stehen
S=np.fft.rfft(mb,axis=0);f=np.fft.rfftfreq(N,1/SR);lo=1/(1+(f/170)**4);bass=np.fft.irfft(S*lo[:,None],N,axis=0);mid=mb-bass
g=np.ones(N);t=np.arange(N)/SR
for a,oa,b,ob in J['stille']:
    s,e=T(a)+oa,T(b)+ob;g*=1-np.clip((t-s)/.06,0,1)*np.clip((e-t)/.02,0,1)
mus=(bass*(1-.12*sp)[:,None]+mid*(1-.5*sp)[:,None])*g[:,None]
sx=np.zeros((N,2));C={}
for k,i,o,v,*d in J['sfx']:
    if k not in C:C[k]=load(X+k+'.wav') if k not in F else load(glob.glob(X+'freesound/'+F[k]+'*.mp3')[0])
    put(sx,C[k],T(i)+o,v,d[0] if d else (1.6 if k in F else None))
mix=vb+mus+sx*(1-.3*sp)[:,None];mix*=.8/np.abs(mix).max()
p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=mix.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',p)[-1]);G=-13.6-I
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={G}dB,aresample=192000,alimiter=limit=0.76:level=false:attack=2:release=60,aresample=48000','-c:a','aac','-b:a','256k',sys.argv[2]],input=mix.astype(np.float32).tobytes(),check=True)
