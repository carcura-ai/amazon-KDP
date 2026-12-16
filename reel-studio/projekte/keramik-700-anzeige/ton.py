"""Musik und Effekte für die Keramik-Anzeige „700 € – klingt viel?“ (31,5 s), selbst erzeugt (Klangbausteine aus keramik-story/ton.py), plus Stimme.
Aufruf: python3 ton.py → ausgabe/ton.wav (−14 LUFS, Musik unter der Stimme abgesenkt)"""
import json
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
DAUER = 31.5
N = int(DAUER * SR) + SR
W = {}
for w in json.load(open(AUS / "stimme_final.woerter.json", encoding="utf-8")):
    W.setdefault(w["wort"].strip("„“.,:!?").lower(), []).append(w["von"])
def t(wort, n=0):
    return W[wort][n]

# Musik: kaltes Moll mit Herzschlag (Winter, Schaden, Kosten), Herzschlag wird bei den Preisen lauter, danach Dur mit Beat (Keramik)
musik = np.zeros(N)
lege(musik, flaeche([45, 52, 57], 7.8, hell=800), 0, -6)
lege(musik, flaeche([64, 69, 72], 7.2, hell=1300), .3, -17)
lege(musik, flaeche([41, 48, 53, 56], 6.5, hell=900), 7.0, -7)
lege(musik, flaeche([40, 47, 52, 55], 6.5, hell=700), t("ausbessern") - .2, -7)
z = 4.6
while z < t("mit") - .9:
    lege(musik, herz(), z, -15 + 9 * min(1, (z - 4.6) / 12)); z += .8
STILLE = (t("bauteil") + .55, t("mit") - .02)                           # Referenz-Regel: eine Stelle bekommt Stille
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
def stille(sig):
    g = np.ones(len(sig)); a, b = int(STILLE[0] * SR), int(STILLE[1] * SR); f = int(.08 * SR)
    g[a - f:a] = np.linspace(1, 0, f); g[a:b] = 0
    return sig * g[:, None] if sig.ndim == 2 else sig * g
musik = stille(musik)

fx = np.zeros(N)
lege(fx, regen(2.0) * .5, 0, -14)                                          # Winterluft
lege(fx, aufschlag(), 0, -2)                                               # „700 €“ knallt rein
lege(fx, whoosh(1.3, 120, 1400), .15, -12)                                 # Auto rollt rein
lege(fx, kick(), 1.5, -12)                                                 # Auto bremst, Karosserie nickt
lege(fx, fehlerton(), t("viel"), -10)
lege(fx, whoosh(.4, 800, 6000), t("warte") - .12, -10)
lege(fx, whoosh(.5, 600, 6000), t("im") - .1, -10)                         # Lupe geht auf
lege(fx, salz(), t("salz") - .05, -9)
lege(fx, salz(), t("dreck") - .05, -11)
lege(fx, fehlerton(), t("stumpf"), -8)
lege(fx, aufschlag()[:int(.8 * SR)] * huelle(int(.8 * SR), .001, .4), t("steinschlag"), -5)
lege(fx, fehlerton(), t("blech"), -8)
lege(fx, whoosh(.5, 300, 3000), t("ausbessern") - .25, -10)
lege(fx, aufschlag()[:int(.7 * SR)] * huelle(int(.7 * SR), .001, .3), t("euro", 1) + .1, -6)   # 300 € schlägt ein
lege(fx, whoosh(.4, 300, 3000), t("neu") - .2, -12)
lege(fx, aufschlag()[:int(.7 * SR)] * huelle(int(.7 * SR), .001, .3), t("achthundert") + .7, -4)  # 800 € schlägt ein
lege(fx, fehlerton(), t("bauteil") - .25, -9)                              # Wertverlust-Chip
lege(fx, aufschlag()[:int(.9 * SR)] * huelle(int(.9 * SR), .001, .5), t("mit"), -6)   # nach der Stille: Einschlag
lege(fx, whoosh(.9, 2000, 12000), t("keramik") - .1, -8)
lege(fx, glitzer(), t("keramik") + .9, -7)
for d in (0, .25, .5, .7, .95, 1.2):
    lege(fx, tropf(), t("perlen") + .45 + d, -7)
for d in (0, .3, .55):
    lege(fx, klick(), t("salz", 2) + .25 + d, -10)
lege(fx, pop(), t("waschen"), -9)
lege(fx, glitzer(), t("glanz") + .1, -9)
lege(fx, aufschlag(), t("carcura"), -4)
lege(fx, pop(), t("ab", 1), -6)
lege(fx, pop(), t("nur"), -6)
lege(fx, whoosh(.6), t("tipp") - .2, -10)
lege(fx, pop(), t("antwort"), -7)
fx = stille(hall(fx, 1.2, .18))

for name, sig in (("musik.wav", musik), ("effekte.wav", fx)):
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * .89
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(AUS / name)],
                   input=sig.astype(np.float32).tobytes(), check=True)
# Stimme auf 48 kHz bringen, vor und nach loudnorm (sonst schneidet der Mix das Ende ab, Fehler 14.12.)
kette = ("[2]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-2,aresample=48000,asplit=2[v][sc];[0]volume=0.22[m];"
         "[m][sc]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=350[md];"
         f"[1]volume=0.4[f];[v][md][f]amix=inputs=3:normalize=0,atrim=0:{DAUER},loudnorm=I=-14:TP=-1.5:LRA=9[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(AUS / "musik.wav"), "-i", str(AUS / "effekte.wav"), "-i", str(AUS / "stimme_final.wav"),
                "-filter_complex", kette, "-map", "[a]", "-ar", "48000", str(AUS / "ton.wav")], check=True)
print("ton.wav fertig")
