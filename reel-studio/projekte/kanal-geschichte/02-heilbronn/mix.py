#!/usr/bin/env python3
"""Tonmischung Akte 02: Stimme + Musik (je Akte eine andere dramatische Musik, hier „Division“ von Kevin MacLeod, CC BY 4.0, unter der Stimme geduckt) + gezielte Geräusche (CC0).
Bei „Das ist unmöglich.“ verstummt die Musik ganz (Stille als Kontrast), mit dem Licht der Auflösung kommt sie zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.4
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
STILL_A, STILL_B = cut(78), cut(81)          # Stille um „Das ist unmöglich.“
y2007 = s(43)
# (Datei, Start s, Lautstärke, Ausschnitt-Start, Länge, Filter)
cues = [
    (F('clock_tick_far_t002_by_jjtaynos.mp3'), 0.0, 0.35, 0, cut(15), ''),                       # Uhr tickt im dunklen Büro
    (f"{sfx}/click.wav", s(15) + 0.62, 0.7, 0, 0.12, 'lowpass=f=2200'),                          # die erste Nadel sticht
    (f"{sfx}/click.wav", s(35) + 0.2, 0.55, 0, 0.12, 'highpass=f=600'),                          # Faden 1
    (f"{sfx}/click.wav", s(37) + 0.2, 0.55, 0, 0.12, 'highpass=f=600'),                          # Faden 2
    (f"{sfx}/click.wav", s(39) + 0.3, 0.55, 0, 0.12, 'highpass=f=600'),                          # Faden 3
    (F('mapex_snare_roll_105bpm_wav_by_laffik.mp3'), y2007 + 0.1, 0.45, 0.0, 1.9, ''),          # die Flut der Fäden
    (f"{sfx}/whoosh.wav", y2007 + 0.05, 0.35, 0, 0.6, ''),
    (f"{sfx}/subdrop.wav", s(49), 0.45, 0, 1.6, ''),                                             # Heilbronn: tief und ernst
    (F('rolled_paper_slapping_8_wav_by_nahmandub.mp3'), s(55) - 0.02, 0.8, 0, 0.6, ''),         # Zeitung auf den Tisch
    (F('es_stamp_wav_by_eddies2000.mp3'), s(59), 0.9, 0, 0.6, ''),                               # Stempel BELOHNUNG
    (F('200th_sound_lenovo_desktop_ram_error_bee.mp3'), s(77), 0.35, 0, 0.7, ''),                # Abgleich: Treffer
    (F('switch_light_05_wav_by_tbrook.mp3'), STILL_B - 0.05, 0.9, 0, 0.5, ''),                   # das Licht springt an
    (f"{sfx}/impact.wav", STILL_B, 0.4, 0, 0.8, ''),
    (F('industrial_conveyor_belt_by_kinoton.mp3'), cut(92), 0.45, 1.0, cut(95) - cut(92), ''),    # Fließband
    (F('paper_crumple_1_by_wasabiwielder.mp3'), s(98) - 0.05, 0.75, 0, 1.3, ''),                 # die Silhouette zerfällt
    (F('book_slamming_shut_1_by_zmobie.mp3'), s(103) + 0.42, 0.8, 0, 0.42, ''),                  # Akte zu
    (f"{sfx}/click.wav", s(106) + 0.02, 0.4, 0, 0.1, 'lowpass=f=1500'),                          # das Stäbchen fällt darauf
]
inp = ['-i', voice, '-i', music]; fl = []; labels = []
for k, (f, t, v, ss, d, flt) in enumerate(cues):
    inp += ['-i', f]; j = k + 2
    fx = f"atrim={ss}:{ss + d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.08)}:d=0.08" + (',' + flt if flt else '')
    fl.append(f"[{j}]{fx},aformat=sample_rates=48000:channel_layouts=stereo,volume={v},adelay={int(t * 1000)}:all=1[s{k}]"); labels.append(f"[s{k}]")
fl.append(f"[0]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={END},asplit=2[v][vk]")
gate = f"volume='if(between(t,{STILL_A - 0.15:.2f},{STILL_B:.2f}),0,if(lt(t,{STILL_A - 0.15:.2f}),1,min(1,(t-{STILL_B:.2f})/0.4)))':eval=frame"
fl.append(f"[1]atrim=0:{END},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.32,{gate},afade=t=out:st={END - 0.4}:d=0.4[m0]")
fl.append("[m0][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[m]")
fl.append(f"[v][m]{''.join(labels)}amix=inputs={2 + len(labels)}:normalize=0:duration=longest,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[o]")
tmp = out + '.roh.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', tmp], check=True)
# zweiter Durchgang: loudnorm trifft −14 LUFS nicht genau und lässt Spitzen bis 0 dBFS → messen, nachregeln, begrenzen (Spitze ≤ −1,5)
import re
def lufs(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
g = -14.0 - lufs(tmp)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.8:level=false,aresample=48000', out], check=True)
print('Lautheit', round(lufs(out), 1), 'LUFS')
print('wrote', out, round(END, 2), 's')
