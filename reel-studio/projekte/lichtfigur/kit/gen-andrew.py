"""gen-andrew.py [stability] [text.txt] [ausgabe-ohne-endung] – feste Stimme ab Folge 45: Andrew, eleven_v4, mit Regie.
take.txt darf Regie in [eckigen Klammern] und GROSSE Betonungswörter enthalten; beides steht nicht in words.json."""
import json,base64,re,sys,urllib.request
ST=float(sys.argv[1]) if len(sys.argv)>1 else .3;src=sys.argv[2] if len(sys.argv)>2 else 'take.txt';out=sys.argv[3] if len(sys.argv)>3 else None
t=open(src).read().strip()
r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/gUABw7pXQjhjt0kNFBTF/with-timestamps?output_format=mp3_44100_128",data=json.dumps({"text":t,"model_id":"eleven_v4","voice_settings":{"stability":ST,"similarity_boost":0.8}}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
try:d=json.load(urllib.request.urlopen(r,timeout=120))
except urllib.error.HTTPError as e:print(e.code,e.read()[:400]);raise SystemExit(1)
open((out or 'take')+'.mp3','wb').write(base64.b64decode(d['audio_base64']));a=d['alignment'];W=[];cur='';tag=False
def zu():
    global cur
    if re.search(r'\w',cur):w=cur if len(cur.strip('.,?!'))<2 or not cur.strip('.,?!').isupper() else cur.lower();W.append(dict(w=w,s=round(st,3),e=round(en,3)))
    cur=''
for c,s,e in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
    if c=='[':zu();tag=True
    elif c==']':tag=False
    elif tag:pass
    elif c.isspace():zu()
    else:
        if not cur:st=s
        cur+=c;en=e
zu()
for i,w in enumerate(W):
    if i==0 or W[i-1]['w'][-1] in '.?!' and not W[i-1]['w'].endswith('...'):w['w']=w['w'][0].upper()+w['w'][1:]
json.dump(W,open((out+'.json') if out else 'words.json','w'));print(out or 'take',len(t),'Zeichen',W[-1]['e'],'s')
