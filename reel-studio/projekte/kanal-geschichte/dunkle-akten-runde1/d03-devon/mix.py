#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 03 – Teufelsspuren: Stimme + „Devastation and Revenge“ (Kevin MacLeod, CC BY 4.0) ab 94 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe schweigt die Musik; mit dem Stempel (D03) bzw. dem Licht (D02) kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM = 94.0
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
STAMP = e(92) + 0.25
STILL_A, STILL_B = cut(90), STAMP            # „Was glaubst du?“ in der Stille, nur die neuen Abdrücke
SNOW = F('footstep_in_the_snow_02_raw_by_cabled_me.mp3')
neu = [s(92) + 0.15 + k * 0.17 for k in range(1, 7)]                     # world.tsx Feld: neue Abdrücke
punkte = [s(51) - 0.1 + k * ((s(56) + 0.4 - s(51)) / 10) for k in range(10)]
cues = [
    (F('vent_sanatorium_by_nicotep.mp3'), 0.0, 0.3, 0, cut(10), 'lowpass=f=700'),                              # Nachtwind
    (SNOW, cut(10) + 0.3, 0.6, 0, 0.5, ''), (SNOW, cut(10) + 0.85, 0.55, 0, 0.5, ''),                          # der Bauer im Schnee
    (SNOW, s(16), 0.85, 0, 0.45, 'lowpass=f=900'),                                                               # „Hufe“
    (SNOW, s(18), 0.85, 0, 0.45, 'lowpass=f=900'),                                                               # „einer“
    (F('metal_hit_echo_mp3_by_hitsoundz.mp3'), s(33), 0.25, 0, 0.9, 'lowpass=f=2500'),                         # das Rohr
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(38) - 0.25, 0.4, 0, 0.3, ''),                                # der Handschuh
    (f"{sfx}/whoosh.wav", cut(39), 0.28, 0, 0.6, 'lowpass=f=1500'),                                            # durch das Rohr hindurch
    (F('quill_pen_writing_on_hard_paper_various_.mp3'), s(47), 0.4, 0, s(56) - s(47), ''),                    # die Linie auf der Karte
    (f"{sfx}/subdrop.wav", s(61), 0.45, 0, 1.4, ''),                                                           # „Teufel“
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(74), 0.55, 0, 0.6, ''),                                      # die Karten fallen
    (f"{sfx}/drop.wav", s(74) + 0.55, 0.35, 0, 0.4, ''),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(f"{sfx}/click.wav", t, 0.3, 0, 0.1, 'highpass=f=1500') for t in punkte]
cues += [(f"{sfx}/click.wav", t, 0.5, 0, 0.1, 'lowpass=f=1800') for t in (s(66) - 0.12, s(68) - 0.12, s(70) - 0.12)]   # Nadeln in die Pinnwand
cues += [(SNOW, t, 0.75 - k * 0.1, 0, 0.4, 'lowpass=f=1000') for k, t in enumerate(neu)]
inp = ['-i', voice, '-i', music]; fl = []; labels = []
for k, (f, t, v, ss, d, flt) in enumerate(cues):
    inp += ['-i', f]; j = k + 2
    fx = f"atrim={ss}:{ss + d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.08)}:d=0.08" + (',' + flt if flt else '')
    fl.append(f"[{j}]{fx},aformat=sample_rates=48000:channel_layouts=stereo,volume={v},adelay={int(t * 1000)}:all=1[s{k}]"); labels.append(f"[s{k}]")
fl.append(f"[0]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={END},asplit=2[v][vk]")
gate = f"volume='if(between(t,{STILL_A - 0.2:.2f},{STILL_B:.2f}),0,if(lt(t,{STILL_A - 0.2:.2f}),1,min(0.7,(t-{STILL_B:.2f})/0.5)))':eval=frame"
fl.append(f"[1]atrim={MFROM}:{MFROM + END},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.6,volume=0.34,{gate},afade=t=out:st={END - 0.5}:d=0.5[m0]")
fl.append("[m0][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[m]")
fl.append(f"[v][m]{''.join(labels)}amix=inputs={2 + len(labels)}:normalize=0:duration=longest,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[o]")
tmp = out + '.roh.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', tmp], check=True)
def lufs(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
g = -14.0 - lufs(tmp)[0]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.8:level=false,aresample=48000', out], check=True)
print('Lautheit/Spitze', lufs(out)); print('wrote', out, round(END, 2), 's')
