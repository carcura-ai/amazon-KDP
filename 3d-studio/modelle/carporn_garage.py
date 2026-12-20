"""Carporn in der Garage: 6 Einstellungen, 15 s, 9:16, 30 fps. Szene aus garage_entsteht.py (Schritt 5: eine Lampe).
Regieblatt (director-Skill):
| # | Zeit      | Bild                         | Bewegung                          | Licht                          | Kamera            | Ton            |
| 1 | 0,0–2,0   | Garage dunkel, Lampe geht an | Push-in, langsam auslaufend       | Lampe flackert an, dann warm   | weit, 22 mm       | Klick + Brummen|
| 2 | 2,0–4,5   | Flanke, tief über dem Boden  | Fahrt entlang der Seite, Bogen    | Lichtstreifen wandert über Lack| 35 mm, 30 cm hoch | Whoosh         |
| 3 | 4,5–6,5   | Vorderrad, Felge             | Kreisbahn ums Rad, Schärfe aufs Rad| Lampe + Kante                 | 55 mm, f/2        | tiefer Bass    |
| 4 | 6,5–9,0   | Front 3/4 Heldenbild         | Kreisbahn 25°, tief               | Lichtstreifen zweite Bahn      | 30 mm             | Riser          |
| 5 | 9,0–11,5  | Heck, Flügel                 | Kran von Diffusor hoch zum Flügel | kühles Kantenlicht hinten      | 35 mm             | Impact         |
| 6 | 11,5–15,0 | Totale von oben              | Kran zurück und hoch, 1 s halten  | alles ruhig                    | 24 mm             | ausklingen     |
Aufruf: blender -b ... --python carporn_garage.py -- --assets A --car auto.glb --faerben --still 1..6 --out x.png
        blender -b ... --python carporn_garage.py -- --assets A --car auto.glb --faerben --frames 1-450 --out ordner/
        Optional: --engine eevee (schnell) | cycles, --res 720x1280, --samples 32
"""
import bpy, sys, os, math, mathutils

MEIN = sys.argv[sys.argv.index("--") + 1:]
def arg(n, d=None): return MEIN[MEIN.index(n) + 1] if n in MEIN else d

HIER = os.path.dirname(os.path.abspath(__file__))
# Szene aus dem Garagen-Skript aufbauen (Schritt 5, ohne Render)
weiter = []
i = 0
while i < len(MEIN):                       # --still/--frames/--engine/--samples nicht an die Garage weitergeben
    if MEIN[i] in ("--still", "--frames", "--engine", "--samples", "--out", "--rad-y"): i += 2; continue
    weiter.append(MEIN[i]); i += 1
sys.argv = [sys.argv[0], "--"] + weiter + ["--step", "5", "--kein-render"]
exec(compile(open(os.path.join(HIER, "garage_entsteht.py")).read(), "garage_entsteht.py", "exec"))

def arg(n, d=None): return MEIN[MEIN.index(n) + 1] if n in MEIN else d   # nach exec neu (Garage überschreibt arg)
sc = bpy.context.scene
FPS = 30; sc.render.fps = FPS
SCHNITTE = [0.0, 2.0, 4.5, 6.5, 9.0, 11.5, 15.0]
F = lambda t: int(round(t * FPS)) + 1
sc.frame_start, sc.frame_end = 1, F(15.0) - 1

# Modellraum → Welt (Auto: Mitte 0.15/0.6, Drehung -32°, Skalierung 1.17, Boden bei Modell-z -0.53)
TH, S, C = math.radians(-32), 1.17, mathutils.Vector((0.15, 0.6, 0))
def W(x, y, z):
    v = mathutils.Matrix.Rotation(TH, 3, "Z") @ mathutils.Vector((S * x, S * y, 0))
    return mathutils.Vector((C.x + v.x, C.y + v.y, S * (z + 0.53)))

RY = float(arg("--rad-y", "-0.884"))      # Vorderachse im Modellraum (Mischmodell -0.884, Porsche 911 ≈ -1.14)
cam = sc.camera; cd = cam.data
cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.8

def ease(t): return 1 - (1 - t) ** 3          # expo-artig auslaufend
def inout(t): return t * t * (3 - 2 * t)

# Einstellungen: (start_pos, end_pos, start_ziel, end_ziel, Brennweite, Fokus-Punkt, Kurve)
EIN = [
    ((0.80, -5.0, 1.45), (0.72, -4.2, 1.28), (0.05, 1.1, 0.9), (0.05, 1.0, 0.85), 22, None, ease),
    (W(2.3, -1.7, -0.22), W(2.1, 1.3, -0.20), W(0.75, -0.9, -0.05), W(0.75, 2.0, 0.0), 35, "ziel", inout),
    (W(2.05, RY - 1.27, -0.05), W(2.35, RY + 0.33, 0.0), W(0.85, RY - 0.07, -0.15), W(0.85, RY + 0.08, -0.15), 35, "ziel", inout),
    (W(2.5, -3.3, -0.22), W(1.0, -4.0, -0.22), W(0.3, -1.0, -0.05), W(0.0, -1.0, -0.05), 30, "ziel", inout),
    (W(0.9, 3.3, 0.0), W(0.6, 3.1, 1.0), W(0.0, 1.9, -0.25), W(0.0, 1.6, 0.42), 26, "ziel", inout),
    (W(0.5, -2.4, 1.5), (0.95, -4.9, 2.5), W(0.0, 0.1, 0.0), W(0.0, 0.2, -0.1), 24, None, ease),
]
ziel = bpy.data.objects.new("Ziel", None); sc.collection.objects.link(ziel)
for c in list(cam.constraints): cam.constraints.remove(c)
tc = cam.constraints.new("TRACK_TO"); tc.target = ziel; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
cd.dof.focus_object = ziel

def _wurzel(o):
    while o.parent: o = o.parent
    return o
REIFEN = [o for o in sc.objects if o.type == "MESH" and "old_tyre" in _wurzel(o).name]

def setze(frame):
    t = (frame - 1) / FPS
    for k in range(6):
        if t < SCHNITTE[k + 1] or k == 5: break
    a, b, za, zb, lens, fok, kurve = EIN[k]
    u = min(max((t - SCHNITTE[k]) / (SCHNITTE[k + 1] - SCHNITTE[k]), 0), 1)
    if k == 5: u = min(u / 0.72, 1.0)              # letzte Sekunde halten
    u = kurve(u)
    cam.location = mathutils.Vector(a).lerp(mathutils.Vector(b), u)
    ziel.location = mathutils.Vector(za).lerp(mathutils.Vector(zb), u)
    cd.lens = lens
    for o in REIFEN: o.hide_render = (k == 3)      # Reifenstapel verdeckt sonst das Heldenbild
    cd.dof.aperture_fstop = 2.0 if k == 2 else (4.0 if k in (0, 5) else 2.8)
    return k, u

# Licht animieren: Lampe flackert an (Einstellung 1), Lichtstreifen wandert (2 und 4)
spot = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "SPOT"][0]
glut = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "POINT"][0]
VOLL_S, VOLL_G = spot.data.energy, glut.data.energy
streifen_l = bpy.data.lights.new("Streifen", "AREA"); streifen_l.shape = "RECTANGLE"
streifen_l.size, streifen_l.size_y = 0.25, 3.5; streifen_l.energy = 0
streifen = bpy.data.objects.new("Streifen", streifen_l); sc.collection.objects.link(streifen)
streifen.rotation_euler = (0, 0, TH)

def licht(frame):
    t = (frame - 1) / FPS
    an = 1.0
    if t < 1.2:
        flacker = [0, 0, 0.6, 0, 0, 0.9, 0.2, 1.0]
        an = 0.0 if t < 0.35 else flacker[min(int((t - 0.35) / 0.1), 7)]
    spot.data.energy = VOLL_S * an; glut.data.energy = VOLL_G * max(an, 0.02 if t < 0.35 else an)
    streifen_l.energy = 0
    for (t0, t1) in ((2.0, 4.5), (6.5, 9.0)):
        if t0 <= t < t1:
            u = inout((t - t0) / (t1 - t0))
            streifen.location = W(0.0, -2.6 + 5.2 * u, 1.35)
            streifen_l.energy = 450 * math.sin(math.pi * (t - t0) / (t1 - t0))

def bild(frame, pfad):
    sc.frame_set(frame); setze(frame); licht(frame)
    sc.render.filepath = pfad; bpy.ops.render.render(write_still=True)

engine = arg("--engine", "cycles")
if engine == "eevee":
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = int(arg("--samples", "64"))
    sc.eevee.use_raytracing = True
else:
    sc.cycles.samples = int(arg("--samples", "48"))

if "--still" in MEIN:
    k = int(arg("--still")) - 1
    mitte = (SCHNITTE[k] + SCHNITTE[k + 1]) / 2 if k != 0 else 1.6
    bild(F(mitte), os.path.abspath(arg("--out")))
    print("FERTIG still", k + 1)
elif "--frames" in MEIN:
    s, e = [int(v) for v in arg("--frames").split("-")]
    ordner = os.path.abspath(arg("--out")); os.makedirs(ordner, exist_ok=True)
    for f in range(s, e + 1):
        bild(f, os.path.join(ordner, f"f_{f:04d}.png"))
    print("FERTIG frames", s, e)
