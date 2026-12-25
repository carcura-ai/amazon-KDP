import json,urllib.request
from concurrent.futures import ThreadPoolExecutor
B=" Instrumental only, no vocals, no voice samples. Leaves space in the midrange for a narrator. Immediate start with the main motif in the first second. Constant tempo. Steady groove from the first beat to the end, no breakdown, no quiet section, no fade out. Clean premium modern production for a short animated video about money and mindset. Completely original melody."
P={"C1":"Dark motivational trap beat, 84 BPM, A minor. Very heavy clean sub bass carrying most of the energy, slow half-time kick and deep clap, a simple melancholic piano and bell motif, warm dark pad, almost no bright highs, emotional and determined, slowly growing tension."+B,
"C2":"Dark ambient phonk-trap, 99 BPM, B minor. Massive smooth 808 sub bass, minimal plucked synth motif with long reverb, soft punchy kick, tight rim snap, very few hi-hats, moody night atmosphere, hypnotic and confident."+B}
def f(k):
    r=urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",data=json.dumps({"prompt":P[k],"music_length_ms":72000,"model_id":"music_v1","force_instrumental":True}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
    try: d=urllib.request.urlopen(r,timeout=110).read();open(k+'.mp3','wb').write(d);return k,len(d)
    except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
with ThreadPoolExecutor(2) as x:
    for r in x.map(f,P): print(r)
