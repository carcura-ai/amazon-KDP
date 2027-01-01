"""python3 kit/aufruf.py <folge> <kommentar|senden> "<Satz>": spricht einen Schlusssatz (Jessa), hängt ihn an take/words/film an. Danach kit/bogen.sh + kit/fertig.sh."""
import json,base64,re,subprocess,sys,urllib.request,pathlib
d,art,satz=sys.argv[1:4];D=pathlib.Path(d);t=(D/'take.txt').read_text().rstrip();W=json.loads((D/'words.json').read_text())
if t.endswith(satz): raise SystemExit('schon angehängt')
r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/yj30vwTGJxSHezdAGsv9/with-timestamps?output_format=mp3_44100_128",
 data=json.dumps({"text":satz,"previous_text":t[-200:],"model_id":"eleven_multilingual_v2","voice_settings":{"stability":.38,"similarity_boost":.8,"style":.2,"speed":1.06}}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
j=json.load(urllib.request.urlopen(r,timeout=100));a=j['alignment'];(D/'ruf.mp3').write_bytes(base64.b64decode(j['audio_base64']))
neu=[];cur=''
for c,s,e in list(zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']))+[(' ',0,0)]:
    if c.isspace():
        if cur: neu.append((cur,st,en));cur=''
    else:
        if not cur: st=s
        cur+=c;en=e
ab=W[-1]['e']+.12;st0=max(0,neu[0][1]-.03);off=ab+.25-st0
subprocess.run(['ffmpeg','-v','error','-y','-i',str(D/'take.mp3'),'-i',str(D/'ruf.mp3'),'-filter_complex',f'[0]atrim=0:{ab},apad=whole_dur={ab+.25}[a];[1]atrim={st0},asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1','-b:a','192k',str(D/'neu.mp3')],check=True)
(D/'neu.mp3').replace(D/'take.mp3');(D/'ruf.mp3').unlink()
k=lambda s:re.sub(r"[^a-z0-9’'-]",'',s.lower());alt=[k(w['w']) for w in W];W+=[dict(w=w,s=round(s+off,3),e=round(e+off,3)) for w,s,e in neu]
(D/'words.json').write_text(json.dumps(W));(D/'take.txt').write_text(t+'\n\n'+satz+'\n')
f=k(neu[0][0]);cue=f"{f}#{alt.count(f)+1}";s=(D/'film.js').read_text()
z=f"""S({json.dumps(cue)},t=>ruf('{art}',{json.dumps(cue)}),{json.dumps(cue+':'+('pop' if art=='kommentar' else 'whoosh'))});\n"""
assert s.count('\nEND();')==1;(D/'film.js').write_text(s.replace('\nEND();','\n'+z+'END();'));print(d,cue,len(satz),W[-1]['e'])
