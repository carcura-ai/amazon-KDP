"""Musik und Effekte für die Salz-Keramik-Anzeige „Ey, du!“ (35 s), selbst erzeugt (Klangbausteine aus keramik-story/ton.py), plus Stimme.
Aufruf: python3 salz_ton.py → ausgabe/salz_ton.wav (−14 LUFS, Musik unter der Stimme abgesenkt)"""
import json
import os
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

HIER = Path(__file__).resolve().parent
AUS = HIER / "ausgabe"
SR = 48000
RNG = np.random.default_rng(7)
q = (HIER.parent / "keramik-story" / "ton.py").read_text(encoding="utf-8")
exec(compile(q[q.index("def tt("):q.index("# ---------- Musik ----------")], "ton.py", "exec"))
DAUER = 35.0
N = int(DAUER * SR) + SR
W = {}
for w in json.load(open(AUS / "stimme.woerter.json", encoding="utf-8")):
    W.setdefault(w["wort"].strip("„“.,:!?").lower(), []).append(w["von"])
def t(wort, n=0):
    return W[wort][n]

# Musik: kaltes Moll mit Herzschlag (Winter + Schuld), Stille-Loch auf „Das hätte nicht sein müssen“, danach Dur mit Beat (Keramik)
musik = np.zeros(N)
lege(musik, flaeche([45, 52, 57], 7.8, hell=800), 0, -6)
lege(musik, flaeche([64, 69, 72], 7.2, hell=1300), .3, -17)
lege(musik, flaeche([41, 48, 53, 56], 5.0, hell=900), 7.6, -7)          # Frühling: f-Moll, es wird nicht besser
z = 4.3
while z < 12.4:
    lege(musik, herz(), z, -14 + 6 * (z - 4.3) / 8); z += .8
lege(musik, herz(), t("und") - .05, -4)                                     # lauter Herzschlag auf „Rost poliert keiner mehr weg“
lege(musik, riser(1.2), t("mit") - 1.15, -6)
TAKT = 2.4
AKK = [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]]
ARP = [[60, 64, 67, 72], [59, 62, 67, 71], [57, 60, 64, 69], [57, 60, 65, 69]]
z, i = t("mit"), 0
while z < DAUER:
    lege(musik, flaeche(AKK[i % 4], TAKT + .6, hell=2200), z, -8)
    for k in range(8):
        lege(musik, pluck(ARP[i % 4][k % 4] + (12 if k >= 4 else 0)), z + k * TAKT / 8, -13)
    for k in range(4):
        lege(musik, kick(), z + k * TAKT / 4, -9 if z >= t("ab", 1) - .1 or k % 2 == 0 else -40)
    if z >= t("ab", 1) - .1:
        for k in range(8):
            lege(musik, shaker(), z + k * TAKT / 8 + TAKT / 16, -11)
    z += TAKT; i += 1
aus = np.ones(N); k0 = int((DAUER - 1.0) * SR); aus[k0:] = np.clip(np.linspace(1, 0, N - k0), 0, 1)
musik = hall(musik * aus, 2.4, .3)

fx = np.zeros(N)
lege(fx, regen(2.0) * .5, 0, -14)                                          # Winterluft
lege(fx, aufschlag(), 0, -2)                                               # „EY,“ knallt rein
kurz = int(.7 * SR); lege(fx, aufschlag()[:kurz] * huelle(kurz, .001, .3), t("du"), -4)
lege(fx, whoosh(.4, 800, 6000), t("warte") - .12, -10)
lege(fx, fehlerton(), t("schlimmeres"), -9)
lege(fx, whoosh(.5, 600, 6000), t("streusalz") + .1, -10)                   # Lupe geht auf
for w in ("streusalz", "wochenlang", "lack"):
    lege(fx, salz(), t(w) - .05, -9)
lege(fx, whoosh(.7, 300, 3000), t("im", 1) - .3, -10)
lege(fx, fehlerton(), t("stumpfe"), -8)
lege(fx, fehlerton(), t("flecken"), -8)
lege(fx, aufschlag()[:int(.8 * SR)] * huelle(int(.8 * SR), .001, .4), t("rost"), -8)
lege(fx, fehlerton(), t("lackierer"), -8)
lege(fx, whoosh(.9, 2000, 12000), t("keramikversiegelung") - .1, -8)
lege(fx, glitzer(), t("keramikversiegelung") + .9, -7)
B = os.environ.get("FASSUNG") == "B" and (AUS / "treffer.json").exists()
if B:  # Fassung B: Töne genau auf die Aufpralle der Physik, zwei Varianten im Wechsel, Wiederholungen leiser
    def hoeher(k, f):
        return np.interp(np.arange(0, len(k), f), np.arange(len(k)), k)
    VAR = {"w": (tropf(), hoeher(tropf(), 1.18)), "s": (klick(), hoeher(klick(), .82)), "wb": (platsch(), hoeher(platsch(), 1.3))}
    BASIS = {"w": -9, "s": -12, "wb": -19}
    letzte, zaehler = {}, {}
    for h in json.load(open(AUS / "treffer.json")):
        typ = h["typ"]
        if typ not in VAR or h["t"] - letzte.get(typ, -9) < .05:
            continue
        k = zaehler.get(typ, 0); zaehler[typ] = k + 1; letzte[typ] = h["t"]
        lege(fx, VAR[typ][k % 2], h["t"], BASIS[typ] - min(8, .35 * k) + 6 * (h["e"] - .5))
else:
    for d in (0, .25, .5, .7, .95, 1.2):
        lege(fx, tropf(), t("perlt") + .45 + d, -7)
    for d in (0, .3, .55):
        lege(fx, klick(), t("salz") + .25 + d, -10)
lege(fx, whoosh(.5, 300, 2500), t("ach") - .25, -14)                       # Flüstern: leiser Übergang
lege(fx, glitzer(), t("glänzt") + .1, -9)
lege(fx, whoosh(.5, 500, 4000), t("andere") - .1, -13)
lege(fx, pop(), t("waschen"), -9)
lege(fx, aufschlag(), t("carcura"), -4)
lege(fx, pop(), t("ab", 1), -6)
lege(fx, pop(), t("nur"), -6)
lege(fx, whoosh(.6), t("tipp") - .2, -10)
lege(fx, pop(), t("antwort"), -7)
fx = hall(fx, 1.2, .18)

for name, sig in (("salz_musik.wav", musik), ("salz_effekte.wav", fx)):
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * .89
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(AUS / name)],
                   input=sig.astype(np.float32).tobytes(), check=True)
# Stimme kommt mit 44,1 kHz: vorher und nach loudnorm auf 48 kHz bringen, sonst schneidet der Mix das Ende ab (Fehler 14.12.)
FL = (t("ach") - .1, t("also") - .05)                                       # geflüsterte Stelle +6 dB
kette = (f"[2]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,volume=2:enable='between(t,{FL[0]:.2f},{FL[1]:.2f})',loudnorm=I=-16:TP=-2,aresample=48000,asplit=2[v][sc];[0]volume=0.22[m];"
         "[m][sc]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=350[md];"
         f"[1]volume=0.4[f];[v][md][f]amix=inputs=3:normalize=0,atrim=0:{DAUER},loudnorm=I=-14:TP=-1.5:LRA=9[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(AUS / "salz_musik.wav"), "-i", str(AUS / "salz_effekte.wav"), "-i", str(AUS / "stimme.mp3"),
                "-filter_complex", kette, "-map", "[a]", "-ar", "48000", str(AUS / ("salz_ton_b.wav" if B else "salz_ton.wav"))], check=True)
print(("salz_ton_b.wav" if B else "salz_ton.wav") + " fertig")
