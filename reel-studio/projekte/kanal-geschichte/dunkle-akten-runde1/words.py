import json,subprocess,numpy as np,sys
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
m=WhisperModel('small',device='cpu',compute_type='int8')
seg,_=m.transcribe(a,language='de',word_timestamps=True,initial_prompt=sys.argv[3] if len(sys.argv)>3 else None)
W=[dict(w=w.word.strip(),s=round(w.start,3),e=round(w.end,3)) for s in seg for w in s.words]
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False)
for i,w in enumerate(W): print(i,w['w'],w['s'],end=' | ')
