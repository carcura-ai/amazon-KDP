"""stimmprobe.py <ausgabeordner> <modell> name=voice_id … – gleiche Probe mit mehreren Stimmen, mit Zeitmarken (Kostenkontrolle: Text kurz halten)"""
import sys,json,base64,urllib.request
from concurrent.futures import ThreadPoolExecutor
TX="The end of your tape measure is loose. Please, do not fix it. So who builds a measuring tool that moves?"
def f(a):
    n,v=a.split('=');r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128",data=json.dumps({"text":TX,"model_id":sys.argv[2],"voice_settings":{"stability":0.5,"similarity_boost":0.8}}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
    try:d=json.load(urllib.request.urlopen(r,timeout=90))
    except urllib.error.HTTPError as e:return n,e.code,e.read()[:250]
    open(f'{sys.argv[1]}/{n}.mp3','wb').write(base64.b64decode(d['audio_base64']));return n,'ok',round(d['alignment']['character_end_times_seconds'][-1],1)
with ThreadPoolExecutor(3) as x:
    for q in x.map(f,sys.argv[3:]):print(q)
