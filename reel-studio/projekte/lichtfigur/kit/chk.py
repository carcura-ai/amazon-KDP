import subprocess,sys,re,difflib,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=2)
for d in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',d+'/ton.m4a','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
    h=' '.join(x.text for x in m.transcribe(a)[0]);k=lambda s:re.findall(r"[a-z0-9']+",s.lower().replace('-',' '));r=k(open(d+'/take.txt').read());q=k(h)
    print(d,'Treffer %.0f%%'%(100*difflib.SequenceMatcher(None,r,q).ratio()),[(' '.join(r[a:b]),' '.join(q[c:e])) for t,a,b,c,e in difflib.SequenceMatcher(None,r,q).get_opcodes() if t!='equal'])
