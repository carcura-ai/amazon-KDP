#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 13 – Die Tote, die ihren Mörder nennt: Stimme (Vincent) + „Dark Times“ (Kevin MacLeod, CC BY 4.0) ab 132 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Bei der Frage schweigt die Musik.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 132.0, 0.62
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
METAL, WHOOSH, BOOM = F('metal_hit_echo_mp3_by_hitsoundz.mp3'), F('whoosh_set_3_by_sramse.mp3'), F('dsgnstngr_basic_trailer_boom_impact_by_h.mp3')
SUB, IMP = f"{sfx}/subdrop.wav", f"{sfx}/impact.wav"
STAMP = s(91)
STILL_A, STILL_B = cut(91), e(97) + 0.25
def noise(a, b, v, flt, ss=0.0): return (NOISE, a, v, ss, b - a, flt)
NIGHTS = [s(44) - 0.08, s(46), s(48), s(50)]
cues = [
    (IMP, 0.12, 0.45, 0, 0.7, ''), (BOOM, 0.12, 0.55, 0, 1.6, ''), noise(0.15, 0.9, 0.35, 'lowpass=f=1500,afade=t=out:st=0.1:d=0.6', 0.5),   # Erde bricht auf
    noise(0, cut(13), 0.2, 'lowpass=f=700,tremolo=f=0.25:d=0.7', 1.0), (WHOOSH, s(6) - 0.15, 0.4, 0, 0.7, ''), (SUB, s(6), 0.4, 0, 1.2, ''),   # sie zeigt auf uns
    (F('door_wood_creak_open_slow_flac_by_kyles.mp3'), cut(13), 0.35, 0.3, 1.0, ''),
    (f"{sfx}/riser.wav", s(37) - 1.4, 0.25, 0, 1.4, ''), (IMP, s(37), 0.45, 0, 0.8, 'lowpass=f=1200'),                                     # Wut
    noise(cut(38), cut(52), 0.17, 'lowpass=f=600,tremolo=f=0.3:d=0.6', 4.0),
    (SUB, cut(54), 0.4, 0, 1.3, ''), (IMP, s(60), 0.4, 0, 0.7, 'lowpass=f=900'),                                                         # Schatten
    (F('door_wood_creak_open_slow_flac_by_kyles.mp3'), s(62), 0.4, 0.4, e(68) - s(62), 'asetrate=44100*0.8,aresample=48000'),             # Kopf dreht sich
    (f"{sfx}/riser.wav", s(66) - 0.3, 0.3, 0, 1.4, ''), (BOOM, e(68), 0.6, 0, 1.2, ''),
    (IMP, cut(69) + 0.98, 0.3, 0, 0.5, 'lowpass=f=1500'),                                                                                 # Hand auf den Tisch
    (WHOOSH, s(82) - 0.2, 0.35, 0, 0.6, ''), (IMP, s(82), 0.45, 0, 0.7, 'lowpass=f=900'), (SUB, s(82) + 0.1, 0.45, 0, 1.2, ''),            # Sargdeckel
    (F('es_stamp_wav_by_eddies2000.mp3'), s(86), 0.4, 0, 0.6, ''),
    (F('door_metal_heavy_close_both_sides_same_t.mp3'), s(90) - 0.12, 0.5, 0, 1.2, ''), (METAL, s(90), 0.22, 0, 0.9, 'highpass=f=700'),                          # Gitter
    noise(cut(91), END, 0.2, 'lowpass=f=900,tremolo=f=0.22:d=0.75', 5.0),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.7, 0, 0.6, ''), (IMP, STAMP, 0.3, 0, 0.8, ''),
    (SUB, s(96), 0.6, 0, 1.5, ''), (BOOM, s(96), 0.4, 0, 1.6, ''),
]
for k, t in enumerate(NIGHTS): cues += [(WHOOSH, max(0, t - 0.12), 0.22 + 0.08 * k, 0, 0.5, ''), (IMP, t, 0.2 + 0.1 * k, 0, 0.5, 'lowpass=f=600')]   # vier Nächte
cues += [noise(cut(74) + k * 0.35, cut(74) + k * 0.35 + 0.22, 0.4, 'bandpass=f=1800:w=1800,afade=t=out:st=0.03:d=0.18', k * 0.7) for k in range(4)]   # Schaufeln
cues += [(F('clock_tick_far_t002_by_jjtaynos.mp3'), cut(44) + 0.1, 0.4, 0, cut(52) - cut(44), '')]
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
