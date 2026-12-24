#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 11 – Kelly: Stimme + „Day of Chaos“ (Kevin MacLeod, CC BY 4.0) ab 176 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Schüsse synthetisch (Einschlag + Rauschstoß + Tiefton) auf voice/guns.json; bei der Frage schweigt die Musik.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, os, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 176.0, 0.34
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
GUNS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(words)), 'guns.json')))
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
METAL, WHOOSH = F('metal_hit_echo_mp3_by_hitsoundz.mp3'), F('whoosh_set_3_by_sramse.mp3')
SUB, IMP = f"{sfx}/subdrop.wav", f"{sfx}/impact.wav"
STAMP = s(98)
STILL_A, STILL_B = cut(98), e(104) + 0.25
def noise(a, b, v, flt, ss=0.0): return (NOISE, a, v, ss, b - a, flt)
cues = []
for k, g in enumerate(GUNS):                                                                   # Schüsse
    v = 0.35 if g in (2.45, 3.0, 21.5) else 1.0 if k % 2 else 0.85                           # leiser, wo die Stimme sonst untergeht
    cues += [(IMP, g, 0.5 * v, 0, 0.45, 'highpass=f=70'), (NOISE, g, 0.75 * v, 0.5 + k * 0.4, 0.22, 'lowpass=f=5200,afade=t=out:st=0.01:d=0.2')]
cues += [(METAL, g + 0.03, 0.18, 0, 0.6, 'highpass=f=900') for g in (1.1, 2.45, 3.0, 21.5, 22.2)]              # Treffer klingen nach Metall
cues += [
    (WHOOSH, 0.5, 0.3, 0, 0.8, ''), (WHOOSH, 4.5, 0.4, 0, 0.8, ''), (IMP, 5.6, 0.4, 0, 0.8, 'lowpass=f=700'),   # springt auf uns zu
    noise(cut(16), cut(18), 0.2, 'lowpass=f=700,tremolo=f=0.3:d=0.6', 1.0),
    (f"{sfx}/riser.wav", s(28) - 1.4, 0.3, 0, 1.4, ''), (F('dsgnstngr_basic_trailer_boom_impact_by_h.mp3'), s(28), 0.7, 0, 1.4, ''),  # Gesicht am Fenster
    (WHOOSH, s(33), 0.3, 0, 0.6, ''), (F('clawing_or_scratching_at_wood_by_wiggles.mp3'), s(35), 0.5, 0, 0.9, ''),
    (F('shard_of_glass_rolling_back_and_fourth_o.mp3'), 18.77, 0.7, 0, 1.0, 'highpass=f=900'), noise(18.75, 19.1, 0.5, 'highpass=f=4500,afade=t=out:st=0.05:d=0.3', 3.0),
    (F('car_door_slam_by_mandymatz.mp3'), cut(54) - 0.25, 0.45, 0, 0.6, ''), (F('car_startdriveaway_aif_by_kbnevel.mp3'), cut(54), 0.5, 1.5, cut(58) - cut(54), ''),
    noise(cut(54), cut(58), 0.3, 'lowpass=f=400,tremolo=f=18:d=0.4', 2.0),
    (F('car_door_slam_by_sheyvan.mp3'), cut(58) + 0.7, 0.35, 0, 0.6, ''), (IMP, s(68), 0.3, 0, 0.6, ''),
    (SUB, s(73), 0.4, 0, 1.4, ''), (F('dsgnstngr_basic_trailer_boom_impact_by_h.mp3'), s(84), 0.7, 0, 1.5, ''),
    (F('clawing_or_scratching_at_wood_by_wiggles.mp3'), s(90), 0.5, 1.0, 0.8, ''),
    (F('door_wood_creak_open_slow_flac_by_kyles.mp3'), cut(91), 0.5, 0.3, 1.8, ''),
    noise(cut(91), END, 0.2, 'lowpass=f=900,tremolo=f=0.22:d=0.75', 5.0),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''), (IMP, STAMP, 0.35, 0, 0.8, ''),
    (SUB, s(103), 0.6, 0, 1.5, ''), (F('dsgnstngr_basic_trailer_boom_impact_by_h.mp3'), s(103), 0.4, 0, 1.6, ''),
]
cues += [(f"{sfx}/click.wav", cut(75) + 0.1 + k * 0.5, 0.35, 0, 0.08, 'lowpass=f=1800') for k in range(5)]     # Uhr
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
