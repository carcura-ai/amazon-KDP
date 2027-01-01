"""python3 ../kit/why-mix.py <musik> <name.mp4> – im Projektordner. Stimme take.mp3, Effekte sfx.json [[name,zeit,laut,dauer?]], Bild stumm.mp4; Ergebnis -14 LUFS"""
import json,subprocess,sys,re,os,numpy as np
from scipy.signal import butter,sosfilt
SR=48000;J=json.load(open('sfx.json'));DUR=J['dur'];N=int(SR*DUR);X='/home/user/amazon-KDP/reel-studio/remotion/public/sfx/'
FS={'stamp':'freesound/es_stamp_wav_by_eddies2000.mp3','boom':'freesound/dsgnstngr_basic_trailer_boom_impact_by_h.mp3'}
def load(f,af=None):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
r=np.random.default_rng(3);bp=lambda a,b,x:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x,axis=0)
def syn(k):
    if k=='airsnd':t=np.arange(int(3*SR))/SR;return bp(500,2600,r.standard_normal((len(t),2)))*(np.minimum(t/.5,1)*np.minimum((3-t)/.9,1)*(.7+.3*np.sin(t*5)))[:,None]*.5
    if k=='drillsnd':t=np.arange(int(1.6*SR))/SR;f=150+40*np.minimum(t/.3,1);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25+.4*r.standard_normal(len(t))*(.6+.4*np.sin(2*np.pi*55*t));return bp(180,3500,np.stack([s,s],1))*(np.minimum(t/.08,1)*np.minimum((1.6-t)/.3,1))[:,None]
    if k=='paper':t=np.arange(int(.7*SR))/SR;e=np.exp(-t*7)*(.5+.5*np.abs(np.sin(t*60+3*np.sin(t*23))));return bp(1500,8000,r.standard_normal((len(t),2)))*e[:,None]*.6
def put(bus,a,at,v,d=None):
    a=a[:int(d*SR)].copy() if d else a.copy();n=min(len(a),int(.06*SR));a[-n:]*=np.linspace(1,0,n)[:,None];i=max(0,int(at*SR));a=a[:max(0,N-i)];bus[i:i+len(a)]+=a*v
rms=lambda x:np.sqrt(np.mean(x[np.abs(x).max(1)>.01]**2))
vb=np.zeros((N,2));put(vb,load('take.mp3','highpass=f=80,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=-22dB:ratio=2.6:attack=6:release=110'),.1,1);vb*=.13/rms(vb)
mb=np.zeros((N,2));put(mb,load(sys.argv[1]),0,1);mb*=.05/rms(mb);e=np.abs(vb).max(1);lev=np.convolve(e[::480],np.ones(30)/30,'same');sp=np.interp(np.arange(N),np.arange(len(lev))*480,np.clip(lev/.05,0,1));mb*=(1-.45*sp)[:,None]
sx=np.zeros((N,2));C={}
for k,t,v,*d in J['sfx']:
    if k not in C:
        q=syn(k);q=load(X+FS.get(k,k+'.wav')) if q is None else q;C[k]=q/np.abs(q).max()
    put(sx,C[k],t,v*.42,d[0] if d else (1.2 if k in FS else None))
mix=vb+mb+sx*(1-.2*sp)[:,None]
def lufs(x):return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode())[-1])
G=-13.7-lufs(mix);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={G}dB,aresample=192000,alimiter=limit=0.78:level=false:attack=3:release=80,aresample=48000','-c:a','aac','-b:a','256k','ton.m4a'],input=mix.astype(np.float32).tobytes(),check=True)
if os.path.exists('stumm.mp4'):subprocess.run(['ffmpeg','-v','error','-y','-i','stumm.mp4','-i','ton.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart','-shortest',sys.argv[2]],check=True);print('fertig',sys.argv[2])
