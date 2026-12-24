import json,base64,urllib.request
t=open('take.txt').read().strip()
r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/VMCgCMbBs53ElBxVD4VB/with-timestamps?output_format=mp3_44100_128",
 data=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.5,"similarity_boost":0.8,"style":0.15,"speed":1.05}}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
try: d=json.load(urllib.request.urlopen(r,timeout=100))
except urllib.error.HTTPError as e: print(e.read()[:400]); raise SystemExit
open('take.mp3','wb').write(base64.b64decode(d['audio_base64'])); a=d['alignment']
W=[];cur=''
for c,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
    if c.isspace():
        if cur: W.append(dict(w=cur,s=round(st,3),e=round(en,3))); cur=''
    else:
        if not cur: st=s
        cur+=c; en=e
if cur: W.append(dict(w=cur,s=round(st,3),e=round(en,3)))
json.dump(W,open('words.json','w'))
print(len(t)); print(' '.join(f"{i}:{w['w']}@{w['s']:.2f}" for i,w in enumerate(W)))
