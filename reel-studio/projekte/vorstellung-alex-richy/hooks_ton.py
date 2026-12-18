"""Ton für die drei Einstiegs-Varianten (hooks.html, je 3,3 s): selbst erzeugt aus den Klangbausteinen von keramik-story/ton.py.
Aufruf: python3 hooks_ton.py → ausgabe/hook_A.wav, hook_B.wav, hook_C.wav (−14 LUFS)"""
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

HIER = Path(__file__).resolve().parent
AUS = HIER / "ausgabe"
SR = 48000
RNG = np.random.default_rng(5)
q = (HIER.parent / "keramik-story" / "ton.py").read_text(encoding="utf-8")
exec(compile(q[q.index("def tt("):q.index("# ---------- Musik ----------")], "ton.py", "exec"))
DAUER, HOOK = 3.3, 2.6
N = int(DAUER * SR) + SR
def kurz(sig, d, r=.3):
    n = int(d * SR); return sig[:n] * huelle(n, .001, r)

def spur_A():
    s = np.zeros(N)
    lege(s, klick(), 0, -8)                                    # Lichtpunkt springt an
    lege(s, flaeche([45, 52, 57], 2.6, hell=700), 0, -12)
    lege(s, riser(1.3), .15, -10)                              # Linie zeichnet sich
    for k, z in enumerate((.9, 1.0, 1.2)):
        lege(s, klick(), z, -14)                               # Räder, Fenster rasten ein
    lege(s, glitzer(), 1.45, -8)                               # Lichtlauf
    lege(s, pop(), 1.5, -10); lege(s, pop(), 1.68, -8)         # „Dein“ „Auto.“
    lege(s, whoosh(.6, 300, 4000), 1.95, -9)                   # Auto flacht zur Linie
    lege(s, aufschlag(), 2.45, -4)                             # Vorhang auf
    return s

def spur_B():
    s = np.zeros(N)
    lege(s, regen(1.3) * .7, 0, -12)                           # Staub rieselt
    lege(s, whoosh(.5, 200, 2000), .05, -10)
    lege(s, kurz(aufschlag(), .5), .48, -8)                    # Pad landet
    lege(s, pop(), .2, -10)                                    # „Dreck?“
    lege(s, riser(1.2), .5, -8)                                # Pad dreht hoch
    lege(s, whoosh(1.1, 150, 6000), .7, -9)                    # Wirbel
    lege(s, pop(), 1.55, -6)                                   # „Weg.“
    lege(s, glitzer(), 1.6, -9)                                # Lack glänzt
    lege(s, whoosh(.6, 300, 4000), 2.05, -9)
    lege(s, aufschlag(), 2.5, -4)                              # Iris auf
    return s

def spur_C():
    s = np.zeros(N)
    for z in (.12, .52, .86, 1.14):                            # vier Einschläge, Kick darunter
        lege(s, kurz(aufschlag(), .45), z, -6); lege(s, kick(), z, -6)
    lege(s, riser(1.2), .1, -14)
    lege(s, whoosh(.3, 800, 6000), 1.5, -12)                   # Kasten wird Kreis
    # 1,6–1,78: kurze Stille
    lege(s, pop(), 1.78, -8); lege(s, pop(), 1.92, -6)         # „Kein Problem.“
    lege(s, whoosh(.6, 300, 4000), 2.05, -9)
    lege(s, aufschlag(), 2.5, -4)
    return s

for name, f in (("A", spur_A), ("B", spur_B), ("C", spur_C)):
    sig = hall(f(), 1.2, .2)
    aus = np.ones(len(sig)); k0 = int((DAUER - .4) * SR); aus[k0:] = np.clip(np.linspace(1, 0, len(sig) - k0), 0, 1)
    sig = sig * (aus[:, None] if sig.ndim == 2 else aus)
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * .89
    roh = AUS / f"hook_{name}_roh.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2" if sig.ndim == 2 else "1", "-i", "-", str(roh)],
                   input=sig.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af", f"atrim=0:{DAUER},loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-ac", "2",
                    str(AUS / f"hook_{name}.wav")], check=True)
    roh.unlink()
print("fertig")
