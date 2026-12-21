#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 02 – Annabelle: Stimme + „Darkest Child“ (Kevin MacLeod, CC BY 4.0) ab 61 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Vor der Pointe schweigt die Musik; mit dem Stempel (D03) bzw. dem Licht (D02) kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM = 61.0
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
STAMP = e(85) + 0.25
STILL_A, STILL_B = cut(73), cut(80)          # Stille um „Aber die echte Annabelle sieht so aus.“
zettel = [cut(32) + k * 0.45 for k in range(3)]
cues = [
    (F('music_box_j_brahms_opus_39_waltz_no_3_by.mp3'), 0.0, 0.16, 0, cut(8), 'lowpass=f=3000'),             # Spieluhr in der Vitrine
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(14) - 0.15, 0.6, 0, 0.4, ''),                                # Geschenkpapier
    (f"{sfx}/pop.wav", s(14) - 0.02, 0.45, 0, 0.3, ''),                                                        # Deckel springt
    (f"{sfx}/impact.wav", cut(23), 0.3, 0, 0.5, 'lowpass=f=900'),                                              # Sofa
    (f"{sfx}/impact.wav", cut(26), 0.33, 0, 0.5, 'lowpass=f=900'),                                             # Bett
    (f"{sfx}/impact.wav", cut(29), 0.36, 0, 0.5, 'lowpass=f=900'),                                             # Tür
    (F('woodcrek_winter_tree_branch_squeak_cold_.mp3'), cut(29) + 0.05, 0.55, 0, 0.9, ''),                    # die Tür knarrt
    (f"{sfx}/whoosh.wav", s(47) - 0.1, 0.25, 0, 0.6, 'lowpass=f=1200'),                                        # die Flamme duckt sich
    (f"{sfx}/subdrop.wav", s(47), 0.4, 0, 1.4, ''),
    (F('old_scots_clock_ticking_wav_by_fauxpress.mp3'), cut(53), 0.25, 0, cut(65) - cut(53), ''),             # Museum
    (F('jm_movie_clapperboard_wav_by_julien_matt.mp3'), s(65) - 0.05, 0.8, 0, 0.5, ''),                       # Klappe
    (F('music_box_j_brahms_opus_39_waltz_no_3_by.mp3'), STILL_A, 0.14, 8.0, STILL_B - STILL_A, 'lowpass=f=2500'),  # in der Stille nur die Spieluhr
    (F('switch_light_05_wav_by_tbrook.mp3'), STILL_B - 0.05, 0.9, 0, 0.5, ''),                                 # Licht an
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(F('rustling_paper_wav_by_keweldog.mp3'), t, 0.5, 0, 0.35, '') for t in zettel]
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
