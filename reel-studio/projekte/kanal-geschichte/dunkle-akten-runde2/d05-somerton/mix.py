#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 05 – Somerton Man: Stimme + „The House of Leaves“ (Kevin MacLeod, CC BY 4.0) ab 84 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe schweigt die Musik; mit dem Stempel (D03) bzw. dem Licht (D02) kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 84.0, 0.32
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
STAMP = e(102) + 0.25
STILL_A, STILL_B = cut(99), STAMP            # „Wie er starb, nicht.“ nur mit Brandung
cues = [
    (NOISE, 0.0, 0.3, 0, cut(10), 'lowpass=f=700,tremolo=f=0.18:d=0.8'),                                     # Brandung
    (F('clothes_fabric_cut_down_scissors_metal_w.mp3'), s(19) - 0.1, 0.6, 0, 1.0, ''),                      # Etiketten herausgeschnitten
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(26), 0.55, 0, 0.8, ''),                                    # der Fetzen
    (f"{sfx}/subdrop.wav", s(30), 0.4, 0, 1.4, ''),                                                         # „Tamám Schud“
    (f"{sfx}/whoosh.wav", cut(35) - 0.2, 0.3, 0, 0.5, ''),
    (F('car_door_slam_by_mandymatz.mp3'), s(49) - 0.1, 0.4, 0, 0.8, ''),                                     # das Auto
    (F('writing_with_marker_wav_by_krb21.mp3'), s(54), 0.35, 0, 1.4, ''),                                     # Buchstaben
    (F('old_scots_clock_ticking_wav_by_fauxpress.mp3'), cut(63), 0.35, 0, cut(72) - cut(63), ''),                             # siebzig Jahre laufen
    (F('typewriter_typing_04_by_nvmbky.mp3'), s(73) - 0.1, 0.25, 0, 0.5, ''),                                # die Jahreszahl steht
    (F('computer_glitch_2_by_cb9382.mp3'), s(76), 0.18, 0, 0.6, 'lowpass=f=3000'),                           # DNA
    (f"{sfx}/impact.wav", s(85), 0.45, 0, 0.8, ''),                                                         # Treffer
    (F('typewriter_typing_04_by_nvmbky.mp3'), s(90) - 0.2, 0.4, 0, 1.6, ''),                                 # der Name tippt sich
    (NOISE, STILL_A - 0.3, 0.3, 3.0, END - STILL_A + 0.3, 'lowpass=f=700,tremolo=f=0.18:d=0.8'),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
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
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.76:level=false,aresample=48000', out], check=True)
print('Lautheit/Spitze', lufs(out)); print('wrote', out, round(END, 2), 's')
