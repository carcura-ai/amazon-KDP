"""Nachbearbeitung, damit die Stimme nach Aufnahme statt nach Synthese klingt:
tiefer (Klangfarbe bleibt), Wärme, weniger Schärfe, sanft komprimiert, kleiner Raum (8 %), leiser Raumton.
  python3 veredeln.py ein.wav aus.wav [halbtoene=-1.5]"""
import subprocess, sys, numpy as np, soundfile as sf
from pathlib import Path
ein, aus = sys.argv[1], sys.argv[2]; st = float(sys.argv[3]) if len(sys.argv) > 3 else -1.5
SR = 48000; ir = Path(aus).with_suffix(".ir.wav")
rng = np.random.default_rng(1); n = int(0.28 * SR); t = np.arange(n) / SR
h = rng.standard_normal(n) * np.exp(-t / 0.07); h[0] = 0; h /= np.abs(h).sum() / 6
h = np.convolve(h, np.ones(8) / 8, "same"); h[0] += 1.0          # Direktschall + kleiner, dunkler Raum
sf.write(ir, h.astype(np.float32), SR)
k = 2 ** (st / 12)
af = (f"[0]aresample={SR},apad=pad_dur=0.6,rubberband=pitch={k:.4f}:formant=preserved:pitchq=quality,"
      "highpass=f=70,equalizer=f=140:t=q:w=0.9:g=2.2,equalizer=f=3200:t=q:w=1.4:g=-1.8,equalizer=f=9000:t=q:w=1:g=1.0,"
      "deesser=i=0.35,acompressor=threshold=-22dB:ratio=2.8:attack=8:release=120:makeup=2[v];"
      "[v][1]afir=dry=10:wet=10[r];"
      f"anoisesrc=color=pink:amplitude=0.0009:r={SR}[n];[r][n]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-2[o]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ein, "-i", str(ir), "-filter_complex", af, "-map", "[o]", "-ar", str(SR), aus], check=True)
ir.unlink(); print("ok", aus)
