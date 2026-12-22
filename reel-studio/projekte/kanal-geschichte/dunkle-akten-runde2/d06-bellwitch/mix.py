#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 06 – Bell Witch: Stimme + „Come Play with Me“ (Kevin MacLeod, CC BY 4.0) ab 43 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe schweigt die Musik; mit dem Stempel (D03) bzw. dem Licht (D02) kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 43.0, 0.5
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
WIND = F('windy_night_in_berlin_by_bruno_auzet.mp3')
STAMP = e(88) + 0.25
STILL_A, STILL_B = cut(85), STAMP            # „Bezeugt ist er kaum.“ nur mit Wind
cues = [
    (WIND, 0.0, 0.35, 0, cut(5), 'lowpass=f=1200'),
    (F('11_scratching_wood_wav_by_16hpanskazavad.mp3'), s(12), 0.5, 0, 1.3, ''),                                # Kratzen
    (f"{sfx}/whoosh.wav", s(15) + 0.1, 0.35, 0, 0.6, ''),                                                     # die Decke fliegt
    (WIND, cut(21), 0.3, 6.0, cut(28) - cut(21), 'lowpass=f=1200'),                                         # Nachbarn draußen
    (F('paper_rustling_03_by_spaghetto87.mp3'), cut(28), 0.45, 0, 0.6, ''),
    (f"{sfx}/subdrop.wav", s(38), 0.4, 0, 1.4, ''),                                                           # 1820
    (F('glass_pill_bottle_rolling_on_floor_by_pl.mp3'), s(45), 0.35, 0, 0.7, ''),                             # das Fläschchen
    (f"{sfx}/whoosh.wav", s(53) - 0.05, 0.3, 0, 0.4, 'lowpass=f=1500'),                                       # die Kerze geht aus
    (f"{sfx}/impact.wav", s(54), 0.4, 0, 0.8, ''),                                                           # Amerikas berühmteste …
    (f"{sfx}/subdrop.wav", s(61) - 0.1, 0.35, 0, 1.2, ''),                                                    # Problem
    (F('book_drop_10_by_spacejoe.mp3'), cut(72) + 0.3, 0.5, 0, 0.8, ''),                                                  # das Buch fällt auf den Tisch
    (F('old_scots_clock_ticking_wav_by_fauxpress.mp3'), s(77) - 1.6, 0.3, 0, 1.8, ''),                        # die Jahre laufen
    (WIND, cut(81), 0.3, 12.0, END - cut(81), 'lowpass=f=1200'),
    (F('switch_light_05_wav_by_tbrook.mp3'), s(88) - 0.05, 0.4, 0, 0.3, ''),                                                # das Fenster geht aus
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
k = s(5)
while k < s(12) - 0.1:                                                                                         # Klopfen an der Wand
    cues.append((f"{sfx}/impact.wav", k, 0.5, 0, 0.18, 'lowpass=f=280')); k += 0.45
cues += [(F('writing_with_marker_wav_by_krb21.mp3'), t, 0.4, 0, 0.3, '') for t in (s(63) - 0.25, s(69) - 0.15, s(71) - 0.15)]   # drei Kreuze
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
