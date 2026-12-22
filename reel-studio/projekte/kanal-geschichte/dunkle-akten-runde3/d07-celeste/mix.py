#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 07 – Mary Celeste: Stimme + „Myst on the Moor“ (Kevin MacLeod, CC BY 4.0) ab 62 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe schweigt die Musik; mit dem Stempel (D03) bzw. dem Licht (D02) kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 62.0, 0.32
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
SEA = 'lowpass=f=650,tremolo=f=0.15:d=0.8'
CREAK = F('woodcrek_winter_tree_branch_squeak_cold_.mp3')
STAMP = e(136) + 0.25
STILL_A, STILL_B = cut(129), STAMP            # „Das Schiff wurde gefunden. Die zehn Menschen nie.“ nur mit See
cues = [
    (NOISE, 0.0, 0.35, 0, 9.5, SEA),                                                                        # die See
    (CREAK, s(5), 0.35, 0, 1.4, 'lowpass=f=2500'),                                                           # das Schiff knarzt
    (CREAK, s(9), 0.4, 1.0, 1.2, 'lowpass=f=2000'),                                                          # das Steuerrad dreht sich
    (NOISE, cut(12), 0.3, 1.0, cut(23) - cut(12), SEA),
    (f"{sfx}/whoosh.wav", cut(23) - 0.2, 0.3, 0, 0.5, ''),                                                   # hinab in den Laderaum
    (f"{sfx}/impact.wav", s(27), 0.35, 0, 0.6, 'lowpass=f=300'),                                             # Fässer
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(33), 0.35, 0, 0.6, ''),
    (f"{sfx}/subdrop.wav", s(40), 0.4, 0, 1.4, ''),                                                          # „kein einziger Mensch“
    (NOISE, cut(53), 0.3, 2.0, cut(57) - cut(53), SEA),
    (CREAK, s(55), 0.3, 2.0, 1.0, 'lowpass=f=1800'),                                                         # leere Davits
    (F('quill_pen_writing_on_hard_paper_various_.mp3'), s(65) - 0.4, 0.45, 0, 1.2, ''),                      # der letzte Eintrag
    (F('es_stamp_wav_by_eddies2000.mp3'), s(79) - 0.05, 0.6, 0, 0.5, ''),                                    # ERFUNDEN
    (F('metal_hit_echo_mp3_by_hitsoundz.mp3'), s(97), 0.3, 0, 1.0, 'lowpass=f=2500'),                        # die Pumpe
    (NOISE, s(100), 0.18, 2.0, cut(104) - s(100), 'lowpass=f=900,tremolo=f=0.6:d=0.6'),                      # Wasser im Rumpf
    (f"{sfx}/subdrop.wav", s(115), 0.4, 0, 1.4, ''),                                                         # explodiert
    (NOISE, cut(117), 0.32, 3.0, cut(129) - cut(117), SEA),
    (NOISE, STILL_A - 0.3, 0.32, 5.0, END - STILL_A + 0.3, SEA),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(f"{sfx}/click.wav", t - 0.12, 0.5, 0, 0.1, 'lowpass=f=1800') for t in (s(73), s(75), s(86) - 0.3)]       # Nadeln
cues += [(f"{sfx}/pop.wav", s(92) + 0.1 + k * 0.06, 0.15, 0, 0.15, '') for k in range(9)]                          # neun leere Fässer leuchten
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
