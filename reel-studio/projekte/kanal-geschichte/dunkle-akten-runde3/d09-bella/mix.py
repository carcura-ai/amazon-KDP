#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 09 – Bella in der Ulme: Stimme + „Ghost Story“ (Kevin MacLeod, CC BY 4.0) ab 0,5 s, unter der Stimme geduckt, + Geräusche (CC0) auf die Bildmomente aus film/src.
Bei der Frage („Und jetzt du …“) schweigt die Musik, nur der Wind bleibt; der Stempel „WAHR ODER ERFUNDEN?“ knallt auf „Ist“, danach kommt die Musik leise zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM, MVOL = 0.5, 0.30
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
NOISE = F('megabass_whitenoise_10sec_wav_by_hear_no.mp3')
WIND = 'lowpass=f=900,tremolo=f=0.22:d=0.75'
HOWL = F('wind_howling_synthesized_by_qvantor.mp3')
CREAK = F('woodcrek_winter_tree_branch_squeak_cold_.mp3')
SCRAPE = F('11_scratching_wood_wav_by_16hpanskazavad.mp3')
THUD = f"{sfx}/impact.wav"
SUB = f"{sfx}/subdrop.wav"
STAMP = s(139)
STILL_A, STILL_B = cut(136), e(145) + 0.25        # die Frage nur mit Wind
def wind(a, b, v=0.3, ss=0.0): return (NOISE, a, v, ss, b - a, WIND)
cues = [
    wind(0.0, cut(11), 0.26),
    (SCRAPE, s(13), 0.35, 0, 1.0, 'lowpass=f=2500'),                                                          # er klettert
    (CREAK, s(21) - 0.1, 0.35, 0, 1.2, 'lowpass=f=1800'),                                                     # der hohle Stamm
    (SUB, s(27), 0.4, 0, 1.4, ''),                                                                            # Schädel
    (HOWL, cut(6), 0.13, 2.0, cut(8) - cut(6), 'lowpass=f=1300'),                                             # Nacht
    (F('switch_light_05_wav_by_tbrook.mp3'), cut(7) + 0.1, 0.3, 0, 0.4, 'lowpass=f=3000'),                    # Lampe an
    (SUB, s(55), 0.35, 0, 1.4, ''),                                                                           # Skelett
    (F('paper_rustling_03_by_spaghetto87.mp3'), cut(8) + 0.1, 0.35, 0, 0.6, ''),                              # Fundstücke
    (F('metal_hit_echo_mp3_by_hitsoundz.mp3'), s(62), 0.12, 0, 0.8, 'highpass=f=1500'),                       # Ehering
    (F('writing_with_marker_wav_by_krb21.mp3'), s(90) - 0.2, 0.4, 0, s(100) + 0.3 - s(90), 'highpass=f=600'), # Kreide
    (F('windy_night_in_berlin_by_bruno_auzet.mp3'), cut(11), 0.18, 3.0, cut(13) - cut(11), 'lowpass=f=2500'), # die Gasse
    (SUB, s(109), 0.3, 0, 1.4, ''),                                                                           # „nannte sie Bella“
    wind(cut(13), cut(14), 0.22, 2.0),
    (F('book_drop_10_by_spacejoe.mp3'), cut(15) + 0.15, 0.25, 0, 0.5, 'lowpass=f=1500'),                      # Archiv
    (SUB, s(135), 0.35, 0, 1.4, ''),                                                                          # verschwunden
    wind(STILL_A - 0.3, END, 0.3, 4.0),
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(THUD, cut(5) + 0.1 + k * 0.17, 0.18, 0, 0.12, 'lowpass=f=260') for k in range(14)]                    # die Jungen rennen
cues += [(THUD, cut(12) + 0.4 + k * 0.6, 0.16, 0, 0.2, 'lowpass=f=320,aecho=0.8:0.5:120:0.3') for k in range(10)]  # Schritte in der Gasse
cues += [(f"{sfx}/click.wav", t - 0.1, 0.45, 0, 0.1, 'lowpass=f=1800') for t in (s(127), s(128), s(130))]          # Nadeln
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
