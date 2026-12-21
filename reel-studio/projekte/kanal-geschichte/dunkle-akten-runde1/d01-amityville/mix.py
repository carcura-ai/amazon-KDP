#!/usr/bin/env python3
"""Tonmischung Dunkle Akte 01 – Amityville: Stimme + „This House“ (Kevin MacLeod, CC BY 4.0) ab 188 s, unter der Stimme geduckt,
+ Geräusche (CC0, freesound) genau auf die Bildmomente aus film/src (cues.ts, world.tsx).
Ab „Der Spuk war erfunden“ schweigt die Musik bis zum Stempel; mit dem Stempel kommt sie leise zurück.
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, re, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
MFROM = 188.0
W = json.load(open(words)); s = lambda i: W[i]['s']; e = lambda i: W[i]['e']
END = e(len(W) - 1) + 1.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
STAMP = s(104) + 0.75
STILL_A, STILL_B = cut(97), STAMP
licht = [s(14) + 0.05 + i * ((e(19) - s(14)) / 5.6) for i in range(6)]          # die sechs Fenster gehen aus (world.tsx winLit)
dosen = [s(60) - 0.15] + [s(62) - 0.1 + k * 0.11 for k in range(10)]               # Filmdosen stapeln sich
# (Datei, Start s, Lautstärke, Ausschnitt-Start, Länge, Filter)
cues = [(F('vent_sanatorium_by_nicotep.mp3'), 0.0, 0.22, 0, cut(32), 'lowpass=f=900')]  # Nachtluft, tief
cues += [(F('light_switch_click_by_handygaber.mp3'), t, 0.75, 0, 0.25, '') for t in licht]
cues += [
    (F('paper_rustling_03_by_spaghetto87.mp3'), s(28) - 0.1, 0.6, 0, 0.35, ''),                # Schild klappt: VERKAUFT
    (F('fly_buzzing_around_wav_by_kevinhilt.mp3'), cut(32), 0.55, 0, cut(38) - cut(32), ''),   # Fliegen am Fenster
    (F('woodcrek_winter_tree_branch_squeak_cold_.mp3'), cut(38) + 0.1, 0.6, 0, 1.0, ''),      # die Tür knarrt auf
    (f"{sfx}/subdrop.wav", s(41) - 0.05, 0.45, 0, 1.4, ''),                                    # rote Augen
    (F('writing_with_marker_wav_by_krb21.mp3'), s(45) - 0.3, 0.55, 0, 1.1, ''),               # 28 Kreuze
    (F('car_start_drive_away_wav_by_monotraum.mp3'), cut(47), 0.5, 0, cut(53) - cut(47), ''), # Flucht im Kombi
    (F('book_drop_10_by_spacejoe.mp3'), s(54) - 0.02, 0.8, 0, 0.6, ''),                       # das Buch fällt auf den Tisch
    (F('old_scots_clock_ticking_wav_by_fauxpress.mp3'), cut(86), 0.28, 0, cut(97) - cut(86), ''),  # Kanzlei
    (F('glass_pill_bottle_rolling_on_floor_by_pl.mp3'), s(96) - 0.1, 0.6, 0, 1.6, ''),        # die Flasche kippt und rollt
    (F('es_stamp_wav_by_eddies2000.mp3'), STAMP, 0.9, 0, 0.6, ''),                             # Stempel GELÖST
    (f"{sfx}/impact.wav", STAMP, 0.35, 0, 0.8, ''),
]
cues += [(f"{sfx}/click.wav", t, 0.35 if k else 0.5, 0, 0.1, 'highpass=f=1800') for k, t in enumerate(dosen)]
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
