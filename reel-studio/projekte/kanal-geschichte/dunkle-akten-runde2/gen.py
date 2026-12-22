import json,sys,base64,urllib.request
txt=open(sys.argv[1]).read().strip(); out=sys.argv[2]
req=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/kkJxCnlRCckmfFvzDW5Q/with-timestamps?output_format=mp3_44100_128",
 data=json.dumps({"text":txt,"model_id":"eleven_v3","language_code":"de"}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
d=json.load(urllib.request.urlopen(req,timeout=300))
open(out+".mp3","wb").write(base64.b64decode(d["audio_base64"]))
json.dump(d.get("alignment"),open(out+".json","w"))
print(out,len(txt))
