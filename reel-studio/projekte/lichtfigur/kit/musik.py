import json,urllib.request
from concurrent.futures import ThreadPoolExecutor
B=" Instrumental only, no vocals, no voice samples. Leaves space in the midrange for a narrator. Immediate start with the main motif in the first second, no long intro. Constant tempo. Full groove from the very first beat, steady energy all the way through, no breakdown, no quiet section, no fade out before 70 seconds. Premium, expensive, modern sound for a short video about money and psychology."
P={"A2":"Dark cinematic hip hop, 96 BPM, B minor. Hypnotic muted piano motif, deep sustained 808 sub bass with slides, sparse hard kick and tight snap on two and four, subtle ticking hi-hats, low string swells, tense and confident."+B,
"B2":"Slow atmospheric phonk, 92 BPM, D minor. Distorted warm 808 bass line, dusty cowbell-like bell melody kept low, dark pads, punchy kick, crisp clap, night drive mood, addictive looping groove, powerful but not aggressive."+B,
}
def f(k):
    r=urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",data=json.dumps({"prompt":P[k],"music_length_ms":78000,"model_id":"music_v1","force_instrumental":True}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
    try: d=urllib.request.urlopen(r,timeout=110).read();open(k+'.mp3','wb').write(d);return k,len(d)
    except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
with ThreadPoolExecutor(2) as x:
    for r in x.map(f,P): print(r)
