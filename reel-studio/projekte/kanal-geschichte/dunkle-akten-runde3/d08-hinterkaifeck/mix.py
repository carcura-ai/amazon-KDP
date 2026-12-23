#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 08 – Hinterkaifeck: Stimme + „Drums of the Deep“ (Kevin MacLeod, CC BY 4.0) ab 34 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe („Kein Täter. Bis heute.“) schweigt die Musik, nur der Wind bleibt; mit dem Stempel kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 34.0, 0.30
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
WIND = 'lowpass=f=900,tremolo=f=0.22:d=0.75'
HOWL = F('wind_howling_synthesized_by_qvantor.mp3')
CREAK = F('woodcrek_winter_tree_branch_squeak_cold_.mp3')
SCRAPE = F('11_scratching_wood_wav_by_16hpanskazavad.mp3')
THUD = (f"{sfx}/impact.wav", 'lowpass=f=220')
STAMP = e(149) + 0.25
STILL_A, STILL_B = cut(146), STAMP            # „Kein Täter. Bis heute.“ nur mit Wind
def wind(a, b, v=0.3, ss=0.0): return (NOISE, a, v, ss, b - a, WIND)
cues = [
    wind(0.0, cut(29), 0.32), (HOWL, 0.4, 0.12, 0, 6.0, 'lowpass=f=1500'),                                  # Nacht am Waldrand
    (CREAK, s(36) - 0.1, 0.35, 0, 1.2, 'lowpass=f=1800'),                                                     # Dachboden knarzt
    (f"{sfx}/subdrop.wav", s(41), 0.35, 0, 1.4, ''),                                                          # „Niemand ist da.“
    (F('paper_rustling_03_by_spaghetto87.mp3'), cut(44) + 0.15, 0.4, 0, 0.7, ''),                             # die Zeitung
    (f"{sfx}/click.wav", s(60), 0.45, 0, 0.12, 'lowpass=f=2500'),                                             # der leere Haken
    wind(cut(61), cut(85), 0.22, 2.0),
    (CREAK, s(75), 0.3, 1.0, 1.0, 'lowpass=f=1600'),                                                          # „Auf dem Dachboden ist jemand.“
    (f"{sfx}/subdrop.wav", s(77), 0.3, 0, 1.4, ''),
    wind(cut(85), cut(92), 0.34, 4.0), (HOWL, cut(85), 0.15, 3.0, cut(92) - cut(85), 'lowpass=f=1300'),
    (F('switch_light_05_wav_by_tbrook.mp3'), s(91) - 0.05, 0.35, 0, 0.4, 'lowpass=f=3000'),                   # die Fenster gehen aus
    (f"{sfx}/subdrop.wav", s(91), 0.5, 0, 1.6, ''),                                                           # „tot“
    (f"{sfx}/subdrop.wav", s(106), 0.35, 0, 1.4, ''),                                                         # „unheimlicher“
    (F('vent_sanatorium_by_nicotep.mp3'), cut(101), 0.12, 0, cut(112) - cut(101), 'lowpass=f=700'),          # der Stall
    (f"{sfx}/click.wav", s(113) + 0.3, 0.3, 0, 0.1, 'lowpass=f=1500'),                                        # das Messer
    wind(cut(116), cut(129), 0.3, 6.0),
    (SCRAPE, s(127), 0.3, 0, 1.0, 'lowpass=f=2000'),                                                          # das Tor
    (SCRAPE, cut(129) + 0.35, 0.45, 1.0, 1.2, 'lowpass=f=2500'),                                              # die Diele hebt sich
    (THUD[0], s(136), 0.4, 0, 0.7, THUD[1]),                                                                  # Tatwaffe
    wind(STILL_A - 0.3, END, 0.3, 1.0),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(THUD[0], s(33) + k * 0.42, 0.32, 0, 0.35, THUD[1]) for k in range(4)]                                  # Schritte über der Stube
cues += [(f"{sfx}/click.wav", s(144) + k * 0.09, 0.22, 0, 0.08, 'lowpass=f=1800') for k in range(8)]          # Nadeln an der Pinnwand
inp = ['-i', voice, '-i', music]; fl = []; labels = []
for k, (f, t, v, ss, d, flt) in enumerate(cues):
    inp += ['-i', f]; j = k + 2
    fx = f"atrim={ss}:{ss + d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.08)}:d=0.08" + (',' + flt if flt else '')
    fl.append(f"[{j}]{fx},aformat=sample_rates=48000:channel_layouts=stereo,volume={v},adelay={int(t * 1000)}:all=1[s{k}]"); labels.append(f"[s{k}]")
fl.append(f"[0]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={END},asplit=2[v][vk]")
gate = f"volume='if(between(t,{STILL_A - 0.2:.2f},{STILL_B:.2f}),0,if(lt(t,{STILL_A - 0.2:.2f}),1,min(0.7,(t-{STILL_B:.2f})/0.5)))':eval=frame"
fl.append(f"[1]atrim={MFROM}:{MFROM + END},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.6,volume={MVOL},{gate},afade=t=out:st={END - 0.5}:d=0.5[m0]")
fl.append("[m0][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[m]")
fl.append(f"[v][m]{''.join(labels)}amix=inputs={2 + len(labels)}:normalize=0:duration=longest,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[o]")
tmp = out + '.roh.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', tmp], check=True)
def lufs(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
g = -14.0 - lufs(tmp)[0]
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.66:level=false,aresample=48000', out], check=True)
print('Lautheit/Spitze', lufs(out)); print('wrote', out, round(END, 2), 's')
