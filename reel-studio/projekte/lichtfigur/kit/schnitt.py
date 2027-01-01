"""schnitt.py <von-bis,…> <pause_max> <tempo>: Wörter streichen, Pausen kürzen, Tempo ziehen. roh.mp3/roh.json -> take.mp3/words.json (im Projektordner)"""
import json,os,shutil,subprocess,sys,re,numpy as np
if not os.path.exists('roh.json'):shutil.copy('take.mp3','roh.mp3');shutil.copy('words.json','roh.json')
SR=44100;W=json.load(open('roh.json'));a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','roh.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
weg=set();[weg.update(range(int(x.split('-')[0]),int(x.split('-')[1])+1)) for x in sys.argv[1].split(',') if x!='-']
P=float(sys.argv[2]);TP=float(sys.argv[3]);keep=[i for i in range(len(W)) if i not in weg]
# zusammenhängende Stücke: Schnitt nur in Pausen
seg=[];cur=[keep[0]]
for x,y in zip(keep,keep[1:]):
    gap=W[y]['s']-W[x]['e']
    if y!=x+1 or gap>P:seg.append(cur);cur=[]
    cur.append(y)
seg.append(cur);out=[];pos=0.;new=[]
for k in seg:
    s=max(0,W[k[0]]['s']-.06);e=W[k[-1]]['e']+.09;x=a[int(s*SR):int(e*SR)].copy();n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    for i in k:new.append(dict(w=W[i]['w'],s=round((pos+W[i]['s']-s)/TP,3),e=round((pos+W[i]['e']-s)/TP,3)))
    out+=[x,np.zeros(int((P-.15)*SR),np.float32)];pos+=len(x)/SR+(P-.15)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={TP}','-b:a','192k','take.mp3'],input=np.concatenate(out).astype(np.float32).tobytes(),check=True)
json.dump(new,open('words.json','w'));open('take.txt','w').write(re.sub(r'(?<=[.?!]) ',' ',' '.join(w['w'] for w in new))+'\n');print(new[-1]['e'],' '.join(w['w'] for w in new))
