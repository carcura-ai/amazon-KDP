#!/usr/bin/env python3
"""Tonmischung Akte 01: Stimme + Musik (Investigations, Kevin MacLeod, CC BY 4.0, unter der Stimme geduckt) + gezielte Geräusche (CC0).
Aufruf: python3 -I mix.py <words.json> <stimme.wav> <musik.mp3> <sfx-ordner> <ausgabe.wav>"""
import json, subprocess, sys
words, voice, music, sfx, out = sys.argv[1:6]
W = json.load(open(words)); s = lambda i: W[i]['s']
END = W[-1]['e'] + 0.6
cut = lambda i: (int((s(i) - 0.08) * 30) + 0.5) / 30
F = lambda n: f"{sfx}/freesound/{n}"
# (Datei, Start s, Lautstärke, Ausschnitt-Start, Länge, Filter)
cues = [
    (F('rustling_paper_wav_by_keweldog.mp3'), 0.25, 0.55, 0.3, 0.9, ''),                       # die Akte klappt auf
    (f"{sfx}/subdrop.wav", cut(11), 0.5, 0, 1.6, ''),                                           # „eroberte ein Rathaus“
    (F('marching_concrete_loop_aif_by_stib.mp3'), cut(38), 0.5, 0, s(45) - 0.3 - cut(38), ''),  # Grenadiere marschieren heran
    (F('mapex_snare_roll_105bpm_wav_by_laffik.mp3'), s(48) - 1.0, 0.55, 0.7, 1.05, ''),        # Wirbel in „Befehl“
    (f"{sfx}/impact.wav", s(48), 0.45, 0, 0.8, ''),
    (f"{sfx}/click.wav", s(52) + 0.05, 0.6, 0, 0.1, 'lowpass=f=1800'),                           # Hacken zusammen beim Gruß
    (F('marching_concrete_loop_aif_by_stib.mp3'), cut(53), 0.45, 2.0, cut(55) - cut(53), ''),   # Marsch über den Platz
    (f"{sfx}/whoosh.wav", s(58) - 0.2, 0.4, 0, 0.5, ''),                                        # „verhaften“
    (F('metal_hit_echo_mp3_by_hitsoundz.mp3'), cut(59) + 0.05, 0.35, 0, 1.0, 'lowpass=f=1400'), # Tresortür
    (F('coin_jingling_by_chridopher.mp3'), s(63) - 0.05, 0.6, 0, 1.6, ''),                      # „4.000 Mark“
    (F('quill_pen_writing_on_hard_paper_various_.mp3'), cut(65) + 0.1, 0.6, 2.0, cut(70) - cut(65) - 0.2, ''),  # Quittung
    (f"{sfx}/whoosh.wav", cut(82) - 0.1, 0.3, 0, 0.5, ''),
    (F('marching_concrete_loop_aif_by_stib.mp3'), cut(82), 0.5, 4.0, cut(89) - cut(82), ''),    # „blinden Gehorsam“
    (F('book_slamming_shut_1_by_zmobie.mp3'), s(92) + 0.38, 0.8, 0, 0.42, ''),                  # Akte zu
]
inp = ['-i', voice, '-i', music]; fl = []; labels = []
for k, (f, t, v, ss, d, flt) in enumerate(cues):
    inp += ['-i', f]; j = k + 2
    fx = f"atrim={ss}:{ss + d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.08)}:d=0.08" + (',' + flt if flt else '')
    fl.append(f"[{j}]{fx},aformat=sample_rates=48000:channel_layouts=stereo,volume={v},adelay={int(t * 1000)}:all=1[s{k}]"); labels.append(f"[s{k}]")
fl.append(f"[0]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v][vk]")
fl.append(f"[1]atrim=0:{END},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.32,afade=t=out:st={END - 0.25}:d=0.25[m0]")
fl.append("[m0][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[m]")
fl.append(f"[v][m]{''.join(labels)}amix=inputs={2 + len(labels)}:normalize=0:duration=longest,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[o]")
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', out], check=True)
print('wrote', out, round(END, 2), 's')
