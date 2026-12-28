import json,urllib.request
from concurrent.futures import ThreadPoolExecutor
B=" Instrumental only, no vocals, no voice samples. Very dark mix: almost all energy is deep sub bass below 120 Hz, muted low mids, hardly any highs, no bright hi-hats, no cymbals. Leaves the midrange free for a narrator. Starts immediately, constant tempo. First 24 seconds restrained and quiet, then the bass opens up wide and clearly louder and stays that way to the end. No fade out."
P={"M1":"Minimal dark ambient hip hop, 74 BPM half-time, C minor. Slow pulsing round sub bass, soft muffled heartbeat kick, distant low piano notes, warm low drone, hypnotic, focused, calm and expensive."+B,
"M2":"Minimal deep cinematic trap underscore, 112 BPM with half-time feel, C minor. Gliding 808 sub bass melody, muffled soft plucks with short echo, low-pass filtered pads, steady quiet pulse, mysterious, thoughtful, premium."+B}
def f(k):
    r=urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",data=json.dumps({"prompt":P[k],"music_length_ms":60000,"model_id":"music_v1","force_instrumental":True}).encode(),headers={"Content-Type":"application/json","xi-api-key":"x"})
    try:open(f'm/{k}.mp3','wb').write(urllib.request.urlopen(r,timeout=100).read());return k,'ok'
    except urllib.error.HTTPError as e:return k,e.code,e.read()[:300]
with ThreadPoolExecutor(2) as x:
    for r in x.map(f,P):print(r)
