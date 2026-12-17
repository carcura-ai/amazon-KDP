"""Musik und Effekte für das Vorstellungsvideo „Alex & Richy“ (≈26 s), selbst erzeugt (Klangbausteine aus keramik-story/ton.py), plus Stimme.
Aufruf: python3 ton.py → ausgabe/ton.wav (−14 LUFS, Musik unter der Stimme abgesenkt). Zeiten = Wortzeit + V (Hook vor der Stimme)."""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

HIER = Path(__file__).resolve().parent
AUS = HIER / "ausgabe"
SR = 48000
RNG = np.random.default_rng(11)
q = (HIER.parent / "keramik-story" / "ton.py").read_text(encoding="utf-8")
exec(compile(q[q.index("def tt("):q.index("# ---------- Musik ----------")], "ton.py", "exec"))
V = 1.8
W = {}
for w in json.load(open(AUS / "stimme.woerter.json", encoding="utf-8")):
    W.setdefault(w["wort"].strip("„“.,:!?").lower(), []).append(w["von"] + V)
ENDE = json.load(open(AUS / "stimme.woerter.json", encoding="utf-8"))[-1]["bis"] + V
DAUER = ENDE + 3.1
N = int(DAUER * SR) + SR
def t(wort, n=0):
    return W[wort][n]
TEAM, CHAT, LOGO = 1.62, t("du", 1) - .25, ENDE + .1

# Musik: Hook dunkel und gespannt → Beat setzt mit dem Team ein → Chat atmet (nur Fläche) → Logo: voller Akkord, ausklingen
musik = np.zeros(N)
lege(musik, flaeche([45, 52, 57], 1.9, hell=700), 0, -8)
lege(musik, riser(1.5), .1, -14)
TAKT = 2.0
AKK = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]]
ARP = [[57, 60, 64, 69], [57, 60, 65, 69], [60, 64, 67, 72], [59, 62, 67, 71]]
z, i = TEAM, 0
while z < LOGO - .05:
    im_chat = z >= CHAT - .1
    lege(musik, flaeche(AKK[i % 4], TAKT + .6, hell=1400 if im_chat else 2200), z, -8)
    for k in range(8):
        lege(musik, pluck(ARP[i % 4][k % 4] + (12 if k >= 4 else 0)), z + k * TAKT / 8, -19 if im_chat else -14)
    if not im_chat:
        for k in range(4):
            lege(musik, kick(), z + k * TAKT / 4, -9)
        if z >= t("innenraum") - .1:                                       # Leistungen: mehr Energie
            for k in range(8):
                lege(musik, shaker(), z + k * TAKT / 8 + TAKT / 16, -12)
    z += TAKT; i += 1
lege(musik, flaeche([45, 52, 57, 61, 64], DAUER - LOGO + .5, hell=2600), LOGO, -6)   # Schluss in Dur
aus = np.ones(N); k0 = int((DAUER - 1.4) * SR); aus[k0:] = np.clip(np.linspace(1, 0, N - k0), 0, 1)
musik = hall(musik * aus, 2.4, .3)

fx = np.zeros(N)
lege(fx, aufschlag(), 0, -3)                                               # erstes Bild: Einschlag
lege(fx, whoosh(.7, 600, 9000), .55, -9)                                   # Lichtbalken wischt den Dreck weg
lege(fx, glitzer(), 1.2, -8)                                               # sauber
lege(fx, whoosh(.5, 300, 3000), TEAM - .2, -10)                            # Vorhang zum Team
lege(fx, aufschlag()[:int(.7 * SR)] * huelle(int(.7 * SR), .001, .3), TEAM, -9)
lege(fx, pop(), t("ritschi"), -11)                                         # gelber Kasten „Richy.“
lege(fx, whoosh(.6, 400, 5000), t("egal") - .45, -10)                      # Fahrt in die Halle
lege(fx, glitzer(), t("egal") + .3, -13)                                   # Lichtstreifen über den M2
lege(fx, whoosh(.5, 800, 7000), t("innenraum") - .3, -10)                  # Streifenkante wird Bildrand
for wort in ("innenraum", "handwäsche", "politur", "keramik", "tierhaare", "flecken", "gerüche", "wohnmobile"):
    lege(fx, pop(), t(wort) - .02, -10)
lege(fx, glitzer(), t("keramik") + .1, -9)                                 # Iris öffnet in die Keramik
lege(fx, whoosh(.35, 1500, 12000), t("leasingrückgabe") - .2, -7)          # der eine Reißschwenk
lege(fx, pop(), t("leasingrückgabe"), -9)
lege(fx, aufschlag()[:int(.8 * SR)] * huelle(int(.8 * SR), .001, .4), t("wohnmobile"), -7)
lege(fx, pop(), t("wohnmobile") + .3, -9)                                  # Anhänger
lege(fx, whoosh(.5, 300, 3000), CHAT - .15, -11)                           # Wechsel in den Chat
for k in range(9):                                                         # Tippen
    lege(fx, klick(), CHAT + .35 + k * .13 + RNG.uniform(-.02, .02), -17)
lege(fx, klick(), t("schreib"), -9); lege(fx, klick(), t("schreib") + .09, -11)   # ✓✓ gesendet
lege(fx, pop(), t("wir", 1), -6)                                           # Antwort kommt
lege(fx, whoosh(.8, 300, 4000), LOGO - .35, -10)
lege(fx, aufschlag(), LOGO, -5)                                            # Logo
lege(fx, glitzer(), LOGO + .7, -8)                                         # Glanz über das Logo
fx = hall(fx, 1.2, .18)

for name, sig in (("musik.wav", musik), ("effekte.wav", fx)):
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * .89
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(AUS / name)],
                   input=sig.astype(np.float32).tobytes(), check=True)
ms = int(V * 1000)
# Stimme vorab auf volle Länge bringen (verzögert, aufgefüllt), damit der Mix nicht vorzeitig endet
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(AUS / "stimme.mp3"), "-af",
                f"aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-2,aresample=48000,adelay={ms}|{ms},apad=whole_dur={DAUER:.3f}",
                "-ar", "48000", str(AUS / "stimme_lang.wav")], check=True)
kette = ("[2]asplit=2[v][sc];[0]volume=0.22[m];"
         "[m][sc]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=350[md];"
         f"[1]volume=0.4[f];[v][md][f]amix=inputs=3:normalize=0:duration=longest,atrim=0:{DAUER:.3f},loudnorm=I=-14:TP=-1.5:LRA=9[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(AUS / "musik.wav"), "-i", str(AUS / "effekte.wav"), "-i", str(AUS / "stimme_lang.wav"),
                "-filter_complex", kette, "-map", "[a]", "-ar", "48000", str(AUS / "ton.wav")], check=True)
print(f"ton.wav fertig ({DAUER:.2f} s)")
