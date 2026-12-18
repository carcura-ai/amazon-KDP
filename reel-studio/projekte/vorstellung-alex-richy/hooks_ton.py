"""Ton für die Einstiegs-Varianten (hooks.html). C (3,9 s) nur aus echten CC0-Aufnahmen von Freesound; A/B (3,3 s) waren selbst erzeugt.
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
DAUER_C = 3.9
N = int(3.9 * SR) + SR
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

SFX = HIER.parents[1] / "remotion" / "public" / "sfx" / "freesound"
def echt(name, von=0.0, dauer=1.0, rate=1.0, aus=.15):
    """Echte Aufnahme (Freesound, CC0) als Mono-Ausschnitt; rate < 1 = tiefer und schwerer (nur Tonhöhe/Tempo, keine Synthese)."""
    f = f"atrim=0:{dauer / rate:.3f},asetrate={int(SR * rate)},aresample={SR}" if rate != 1 else f"atrim=0:{dauer:.3f}"
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(von), "-i", str(SFX / name), "-ac", "1", "-ar", str(SR), "-af", f, "-f", "f32le", "-"],
                                     capture_output=True, check=True).stdout, dtype=np.float32).astype(float)
    n = len(a); k = int(aus * SR); a[max(0, n - k):] *= np.linspace(1, 0, min(k, n)); return a

def spur_C():
    # nur echte Aufnahmen: Hochdruckreiniger als Spannung, Autotüren als Einschläge, Stille, Metallschlag, Rolltor
    s = np.zeros(N)
    hd = echt("pressure_washer_by_richwise.mp3", 50, 1.42, aus=.02) * np.linspace(.25, 1, int(1.42 * SR))[:int(1.42 * SR)]
    lege(s, hd, 0, -14)                                                    # schwillt an, reißt bei 1,42 ab
    TUEREN = [("car_door_slam_by_mandymatz.mp3", 0, .3), ("car_door_slam_by_sheyvan.mp3", 1.28, .7),
              ("car_door_slam_by_sheyvan.mp3", 5.02, .7), ("door_metal_heavy_close_both_sides_same_t.mp3", 11.76, 1.2)]
    for j, ((name, von, d), z) in enumerate(zip(TUEREN, (.15, .55, .9, 1.18))):
        lege(s, echt(name, von, d), z - .01, -3 + j)                       # Tür knallt
        lege(s, echt(name, von, d, rate=.55), z - .01, -6 + j)             # dieselbe Tür tiefer = Wucht
    # 1,45–2,1: Stille
    lege(s, echt("metal_impact_by_jeffpearson.mp3", 0, 2.6, rate=.6, aus=.8), 2.11, 0)   # „Problem.“ – schwerer Metallschlag
    lege(s, echt("metal_impact_by_jeffpearson.mp3", 0, 1.2, aus=.5), 2.11, -6)
    lege(s, echt("roller_shutter_by_nicola_ariutti.mp3", .06, 1.25, aus=.25), 2.6, -4)  # Rolltor fährt hoch
    lege(s, echt("roller_shutter_by_nicola_ariutti.mp3", 1.3, .6, aus=.4), 3.38, -8)   # Tor schlägt oben an
    return s

for name, f in (("C", spur_C),):   # A und B sind verworfen (Nutzer wählte C am 18.12.)
    sig = hall(f(), 1.2, .2)
    aus = np.ones(len(sig)); k0 = int((DAUER_C - .4) * SR); aus[k0:] = np.clip(np.linspace(1, 0, len(sig) - k0), 0, 1)
    sig = sig * (aus[:, None] if sig.ndim == 2 else aus)
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * .89
    roh = AUS / f"hook_{name}_roh.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2" if sig.ndim == 2 else "1", "-i", "-", str(roh)],
                   input=sig.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(roh), "-af", f"atrim=0:{DAUER_C},loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-ac", "2",
                    str(AUS / f"hook_{name}.wav")], check=True)
    roh.unlink()
print("fertig")
