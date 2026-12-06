"""Musik und Geräusche unter die Stimme legen, Lautheit -14 LUFS.
Aufruf (venv mit scipy): python ton.py   → musik.wav, ton.wav"""
import json, re, subprocess
from pathlib import Path
HIER = Path(__file__).resolve().parent
BAU = HIER.parent / "keramik-story/ton.py"
exec(compile(BAU.read_text(encoding="utf-8").split("# ---------- Musik ----------")[0].replace(
    'zp = json.load(open(AUS / "zeitplan.json", encoding="utf-8"))', 'zp = {"dauer": 1, "saetze": []}'), "ton.py", "exec"))
d = json.load(open(HIER / "woerter.json", encoding="utf-8")); WO = d["woerter"]
DAUER = d["dauer"] + 1.6
n = lambda w: re.sub(r"[^a-zäöüß0-9]", "", w.lower())
zeilen = [z for z in (HIER / "skript.txt").read_text(encoding="utf-8").splitlines() if z.strip()]
S, i = [], 0
for z in zeilen:
    k = len([w for w in z.split() if n(w)]); S.append((i, i + k)); i += k
start = lambda k: WO[S[k][0]][1]
def wz(k, stamm):
    for j in range(*S[k]):
        if WO[j][0].startswith(stamm):
            return WO[j][1]
    return start(k)

N = int(DAUER * SR) + SR
musik = np.zeros(N)
AKK = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]   # Am F G Em: ruhig, nachdenklich
t, j, TAKT = 0.0, 0, 2.4
while t < DAUER:
    lege(musik, flaeche(AKK[j % 4], TAKT + .8, hell=1500), t, -9)
    for q in range(4):
        lege(musik, pluck(AKK[j % 4][(q % 3) + 1] + 12), t + q * TAKT / 4 + .1, -18)
        if t > start(2) - .3:
            lege(musik, kick() * .5, t + q * TAKT / 4, -17)
    t += TAKT; j += 1
aus = np.ones(N); k0 = int((DAUER - 1.2) * SR); aus[k0:] = np.clip(np.linspace(1, 0, N - k0), 0, 1)
musik = hall(musik * aus, 2.6, .32)
fx = np.zeros(N)
for k in (2, 7, 8, 13, 14):
    lege(fx, whoosh(.7), start(k) - .55, -10)
for st in ("waschanlage", "falsche", "dreckige"):
    for q in range(4):
        lege(fx, klick(), wz(5, st) + .15 + q * .18, -20)
lege(fx, glitzer(), wz(9, "glatt"), -14)
lege(fx, fehlerton(), wz(12, "hängen"), -16)
lege(fx, glitzer(), start(14) + .4, -14)
lege(fx, aufschlag(), start(14) - .25, -12)
mix = musik / (np.max(np.abs(musik)) + 1e-9) * .89
fxn = fx / (np.max(np.abs(fx)) + 1e-9) * .8
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(HIER / "musik.wav")],
               input=mix.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(HIER / "fx.wav")],
               input=fxn.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(HIER / "stimme.wav"), "-i", str(HIER / "musik.wav"), "-i", str(HIER / "fx.wav"), "-filter_complex",
                "[0]aformat=channel_layouts=stereo,asplit=2[v][sc];[1]volume=0.2[m];[m][sc]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=350[md];"
                f"[2]volume=0.35[f];[v][md][f]amix=inputs=3:normalize=0:duration=longest,atrim=0:{DAUER:.2f},loudnorm=I=-14:TP=-1.5:LRA=9[a]",
                "-map", "[a]", "-ar", "48000", str(HIER / "ton.wav")], check=True)
print("ton.wav fertig", round(DAUER, 1), "s")
