#!/bin/bash
# why-check.sh (im Projektordner): mischt nicht, prüft ../vorrat/<ordner>.mp4: Technik, Sprache gegen Skript, Bogen 1 Bild/s
V=../vorrat/$(basename "$PWD").mp4; bash ../kit/technik.sh $V & ffmpeg -v error -y -i $V -vf "fps=1,scale=180:-1,tile=14x4" -frames:v 1 s3.jpg &
python3 - <<'P' 2>/dev/null &
import subprocess,re,difflib,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=2)
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ton.m4a','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
h=' '.join(x.text for x in m.transcribe(a)[0]);k=lambda s:re.findall(r"[a-z0-9']+",s.lower());r=k(open('take.txt').read());q=k(h);S=difflib.SequenceMatcher(None,r,q)
print('Sprache %.0f%%'%(100*S.ratio()),[(r[a:b],q[c:e]) for t,a,b,c,e in S.get_opcodes() if t!='equal'])
P
wait
