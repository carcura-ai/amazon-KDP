#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 10 – Lady Be Good: Stimme + „Lightless Dawn“ (Kevin MacLeod, CC BY 4.0) ab 168 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Motorbrummen synthetisch aus Rauschen; bei der Frage schweigt die Musik, nur Wüstenwind; Stempel „WAHR ODER ERFUNDEN?“ auf „Ist“.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 168.0, 0.30
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
WIND = 'lowpass=f=900,tremolo=f=0.22:d=0.75'
ENGINE = 'lowpass=f=160,tremolo=f=22:d=0.35,volume=2.2'
SUB = f"{sfx}/subdrop.wav"
STAMP = s(146)
STILL_A, STILL_B = cut(143), e(152) + 0.25
def noise(a, b, v, flt, ss=0.0): return (NOISE, a, v, ss, b - a, flt)
cues = [
    noise(0.0, cut(2), 0.45, ENGINE), noise(cut(2), cut(4), 0.3, ENGINE, 3.0), noise(cut(5), cut(7), 0.3, ENGINE, 6.0),
    (F('computer_glitch_2_by_cb9382.mp3'), s(16) - 0.1, 0.18, 0, 0.6, 'lowpass=f=2500'),                       # Peilgerät kaputt
    (F('helicopter_and_plane_flying_over_the_des.mp3'), cut(4), 0.35, 0, cut(5) - cut(4), 'lowpass=f=1800'),  # Überflug Stützpunkt
    (F('clock_tick_far_t002_by_jjtaynos.mp3'), cut(5), 0.3, 0, cut(6) - cut(5), ''),                           # Tankanzeige
    (F('whoosh_set_3_by_sramse.mp3'), s(49), 0.3, 0, 0.8, ''),                                                 # Absprung
    noise(cut(6), cut(8), 0.3, 'lowpass=f=700,tremolo=f=0.3:d=0.6', 1.0),                                      # Nachtwind
    (SUB, s(62), 0.35, 0, 1.4, ''),                                                                            # verschwindet
    noise(cut(8), cut(13), 0.22, WIND, 2.0),
    (F('computer_glitch_3_by_cb9382.mp3'), s(82) + 0.3, 0.2, 0, 0.7, 'lowpass=f=3000'),                         # Funkgerät
    (SUB, s(96), 0.35, 0, 1.4, ''),                                                                            # keine Spur
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(108), 0.35, 0, 0.7, ''),                                     # Tagebuch
    noise(cut(13), cut(15), 0.26, WIND, 4.0),
    (F('book_drop_10_by_spacejoe.mp3'), cut(15) + 0.15, 0.22, 0, 0.5, 'lowpass=f=1500'),                       # Halle
    (F('gentle_ocean_waves_loop_by_kkenny101.mp3'), cut(16), 0.35, 0, cut(17) - cut(16), ''),
    (f"{sfx}/impact.wav", s(142), 0.45, 0, 0.9, 'lowpass=f=600'),                                              # ins Meer
    noise(STILL_A - 0.3, END, 0.3, WIND, 5.0),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(f"{sfx}/click.wav", cut(97) + 1.2 + k * 0.275, 0.25, 0, 0.08, 'lowpass=f=1500') for k in range(8)]    # acht Striche (Einstellung 12)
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
