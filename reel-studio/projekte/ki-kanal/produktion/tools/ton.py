"""Tonmischung fuer eine Folge: Dialog (getrennte Spuren je Figur), Geraeusche, Raumton, leise Lounge-Musik.
Aufruf: python tools/ton.py out/f01/plan.json out/ton out/f01/mix.wav [--musik pfad.mp3]
Musik: vorhandenes UNLOOPD-Lounge-Stueck (bestand/UNLOOPD_The_Spare_Key_Lounge.mp3), sonst lokal erzeugtes Stueck
(tools/musik.py). Alles lokal, 0 EUR."""
import json, sys, os, subprocess, argparse, tempfile
import numpy as np, soundfile as sf

SR = 48000
ap = argparse.ArgumentParser()
ap.add_argument("plan"); ap.add_argument("ton"); ap.add_argument("out"); ap.add_argument("--musik")
A = ap.parse_args()
plan = json.load(open(A.plan, encoding="utf-8"))
N = int(plan["ende"] * SR)
rng = np.random.default_rng(3)

def lade(p):
    tmp = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-ac", "1", "-ar", str(SR), tmp], check=True)
    a, _ = sf.read(tmp); os.remove(tmp); return a

def lege(spur, a, t, gain=1.0):
    i = int(t * SR); j = min(N, i + len(a))
    if i < N: spur[i:j] += a[: j - i] * gain

def db(x): return 10 ** (x / 20)

def tiefpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

# ---------------------------------------------------------------- Dialog je Figur
dialog = {"glitch": np.zeros(N), "dad": np.zeros(N)}
fenster = []
for zid, t0 in plan["start"].items():
    z = plan["zeilen"][zid]
    a = lade(os.path.join(A.ton, z["datei"]))
    lege(dialog[z["figur"]], a, t0)
    fenster.append((t0, t0 + len(a) / SR))

# ---------------------------------------------------------------- Geraeusche (synthetisch)
fx = np.zeros(N)
def env(n, att, dec):
    t = np.arange(n) / SR; return np.minimum(t / max(att, 1e-4), 1) * np.exp(-t / dec)
def klirr(staerke=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * w for f, w in ((3150, 1), (4720, .7), (6230, .5), (8410, .3)))
    return s * env(n, 0.001, 0.07) * 0.18 * staerke
def dumpf():
    n = int(0.25 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 150 * t) * 0.5 + tiefpass(rng.normal(0, 1, n), 900) * 1.4) * env(n, 0.002, 0.035) * 0.35
def schleifen(d):
    n = int(d * SR); x = bandpass(rng.normal(0, 1, n), 2500, 9000)
    return x * np.hanning(n) * 0.03
def schnauf():
    n = int(0.45 * SR); x = bandpass(rng.normal(0, 1, n), 500, 2600)
    e = np.exp(-((np.arange(n) / SR - 0.10) / 0.06) ** 2) + 0.6 * np.exp(-((np.arange(n) / SR - 0.27) / 0.07) ** 2)
    return x * e * 0.06
for e in plan["ton"]:
    if e["typ"] == "schluessel_ab": lege(fx, klirr(), e["t"])
    elif e["typ"] == "schluessel_auf": lege(fx, klirr(0.6), e["t"])
    elif e["typ"] == "schluessel_schieben": lege(fx, schleifen(e["dauer"]), e["t"]); lege(fx, klirr(0.35), e["t"])
    elif e["typ"] == "becher_ab": lege(fx, dumpf(), e["t"])
    elif e["typ"] == "schnaufen": lege(fx, schnauf(), e["t"])

# Raumton Werkstatthof: leises Rauschen + seltene Voegel
raum = tiefpass(np.cumsum(rng.normal(0, 1, N)) * 0.002, 400)
raum = raum - tiefpass(raum, 30)
raum = raum / (np.abs(raum).max() + 1e-9) * db(-42)
for t in (2.4, 9.1, 13.8, 19.5, 26.9):
    n = int(0.18 * SR); tt = np.arange(n) / SR
    zw = np.sin(2 * np.pi * (3200 + 1800 * np.sin(2 * np.pi * 9 * tt)) * tt) * np.hanning(n) * db(-46)
    lege(raum, zw, t); lege(raum, zw * 0.7, t + 0.24)

# ---------------------------------------------------------------- Musik
if A.musik and os.path.exists(A.musik):
    mu = lade(A.musik)
else:
    from musik import erzeuge
    mu = erzeuge(plan["ende"] + 1, SR)
mu = np.resize(mu, N) if len(mu) < N else mu[:N]
mu = mu / (np.sqrt(np.mean(mu ** 2)) + 1e-9) * db(-30)          # leise Grundlautstaerke
# Absenken waehrend Sprache (weich), Pointe bekommt kurz Luft
g = np.ones(N)
for a, b in fenster:
    i, j = int((a - 0.15) * SR), int((b + 0.25) * SR); g[max(i, 0):j] = db(-7)
pointe = plan["start"]["G3"] + plan["zeilen"]["G3"]["dauer"]
i, j = int(pointe * SR), int((pointe + 1.0) * SR); g[i:j] = np.minimum(g[i:j], db(-14))
k = int(0.12 * SR); g = np.convolve(g, np.ones(k) / k, mode="same")
mu = mu * g
fade = int(1.2 * SR); mu[-fade:] *= np.linspace(1, 0, fade); mu[: int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))

# ---------------------------------------------------------------- Summe + Lautheit
for k_ in dialog: sf.write(A.out.replace(".wav", f"_{k_}.wav"), dialog[k_], SR)
summe = dialog["glitch"] + dialog["dad"] + fx + raum + mu
tmp = A.out.replace(".wav", "_roh.wav"); sf.write(tmp, summe, SR, subtype="FLOAT")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af",
                "acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=9",
                "-ar", str(SR), "-ac", "2", A.out], check=True)
print("Mix:", A.out)
