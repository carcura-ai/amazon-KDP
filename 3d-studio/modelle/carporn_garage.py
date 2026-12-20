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
    if MEIN[i] in ("--still", "--frames", "--engine", "--samples", "--out", "--rad-y", "--t"): i += 2; continue
    weiter.append(MEIN[i]); i += 1
sys.argv = [sys.argv[0], "--"] + weiter + ["--step", "5", "--kein-render"]
exec(compile(open(os.path.join(HIER, "garage_entsteht.py")).read(), "garage_entsteht.py", "exec"))

def arg(n, d=None): return MEIN[MEIN.index(n) + 1] if n in MEIN else d   # nach exec neu (Garage überschreibt arg)
sc = bpy.context.scene
FPS = 30; sc.render.fps = FPS
BEAT = 60 / 145                                   # Phonk-Beat 145 bpm (reel-studio/projekte/carporn-garage/musik/phonk_145_7.wav)
LAENGEN = [8, 6, 6, 4, 6, 6, 8]                   # Einstellungslängen in Beats → Schnitte liegen auf dem Takt
SCHNITTE = [0.0]
for n in LAENGEN: SCHNITTE.append(SCHNITTE[-1] + n * BEAT)
DAUER = SCHNITTE[-1]
F = lambda t: int(round(t * FPS)) + 1
sc.frame_start, sc.frame_end = 1, int(DAUER * FPS)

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

# Einstellungen: (start_pos, end_pos, start_ziel, end_ziel, Brennweite, Fokus, Kurve)
EIN = [
    ((0.3, -11.0, 1.15), (0.3, -8.4, 1.0), (0.2, -4.5, 1.1), (0.2, -3.0, 0.9), 35, None, inout),        # 0 Tor geht auf
    ((0.80, -5.0, 1.45), (0.72, -4.2, 1.28), (0.05, 1.1, 0.9), (0.05, 1.0, 0.85), 22, None, ease),       # 1 Lampe flackert an
    (W(2.3, -1.7, -0.22), W(2.1, 1.3, -0.20), W(0.75, -0.9, -0.05), W(0.75, 2.0, 0.0), 35, "ziel", inout),  # 2 Flanke
    (W(2.05, RY - 1.27, -0.05), W(2.35, RY + 0.33, 0.0), W(0.85, RY - 0.07, -0.15), W(0.85, RY + 0.08, -0.15), 35, "ziel", inout),  # 3 Felge
    (W(2.5, -3.3, -0.22), W(1.0, -4.0, -0.22), W(0.3, -1.0, -0.05), W(0.0, -1.0, -0.05), 30, "ziel", inout),  # 4 Front
    (W(0.9, 3.3, -0.05), W(0.7, 3.15, 0.45), W(0.0, 1.9, -0.28), W(0.0, 1.7, 0.1), 26, "ziel", inout),       # 5 Heck + Flammen
    (W(0.5, -2.4, 1.5), (0.95, -4.25, 2.2), W(0.0, 0.1, 0.0), W(0.0, 0.2, -0.1), 24, None, ease),          # 6 Totale
]
ziel = bpy.data.objects.new("Ziel", None); sc.collection.objects.link(ziel)
for c in list(cam.constraints): cam.constraints.remove(c)
tc = cam.constraints.new("TRACK_TO"); tc.target = ziel; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
cd.dof.focus_object = ziel

def _wurzel(o):
    while o.parent: o = o.parent
    return o
REIFEN = [o for o in sc.objects if o.type == "MESH" and "old_tyre" in _wurzel(o).name]

def einstellung(t):
    for k in range(len(LAENGEN)):
        if t < SCHNITTE[k + 1] or k == len(LAENGEN) - 1: return k

def setze(frame):
    t = (frame - 1) / FPS
    k = einstellung(t)
    a, b, za, zb, lens, fok, kurve = EIN[k]
    u = min(max((t - SCHNITTE[k]) / (SCHNITTE[k + 1] - SCHNITTE[k]), 0), 1)
    if k == len(LAENGEN) - 1: u = min(u / 0.7, 1.0)   # letzte Sekunde halten
    u = kurve(u)
    cam.location = mathutils.Vector(a).lerp(mathutils.Vector(b), u)
    ziel.location = mathutils.Vector(za).lerp(mathutils.Vector(zb), u)
    cd.lens = lens
    for o in REIFEN: o.hide_render = (k == 4)      # Reifenstapel verdeckt sonst das Heldenbild
    cd.dof.aperture_fstop = 2.0 if k == 3 else (5.6 if k in (0, 1, 6) else 2.8)
    if TOR:
        tt = t - SCHNITTE[0]
        setze_tor(inout(min(max((tt - 0.5) / 2.4, 0), 1)) if k == 0 else 1.0)
    return k, u

# Licht: in Einstellung 0 nur Kante + Wandlampe; Lampe flackert zu Beginn von Einstellung 1 an; Lichtstreifen in 2 und 4
spot = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "SPOT"][0]
glut = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "POINT" and o.name != "Wandlampe"][0]
VOLL_S, VOLL_G = spot.data.energy, glut.data.energy
streifen_l = bpy.data.lights.new("Streifen", "AREA"); streifen_l.shape = "RECTANGLE"
streifen_l.size, streifen_l.size_y = 0.25, 3.5; streifen_l.energy = 0
streifen = bpy.data.objects.new("Streifen", streifen_l); sc.collection.objects.link(streifen)
streifen.rotation_euler = (0, 0, TH)
streifen.visible_glossy = True
for o in sc.objects:                     # großes Kantenlicht nicht als Rechteck im nassen Asphalt spiegeln
    if o.type == "LIGHT" and o.data.type == "AREA" and o.name != "Streifen": o.visible_glossy = False

# Auspuffflammen (Pops & Bangs) in Einstellung 5, auf Beats
AUSPUFF = [(-0.07, 1.93, -0.33), (0.07, 1.93, -0.33)]   # Modellraum (Porsche, mittige Doppelendrohre) – geprüft per Standbild
flamme_mat = bpy.data.materials.new("Flamme"); flamme_mat.use_nodes = True
nt = flamme_mat.node_tree; nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
mx = nt.nodes.new("ShaderNodeMixShader"); tc2 = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
no = nt.nodes.new("ShaderNodeTexNoise"); no.noise_dimensions = "4D"; no.inputs["Scale"].default_value = 7; no.inputs["Detail"].default_value = 8
ramp = nt.nodes.new("ShaderNodeValToRGB")          # entlang der Flamme: hinten blau-weiß, dann orange, Ende transparent
ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (1.0, 0.5, 0.12, 1)
ramp.color_ramp.elements[1].position = 1.0; ramp.color_ramp.elements[1].color = (0.9, 0.12, 0.0, 1)
e2 = ramp.color_ramp.elements.new(0.12); e2.color = (1.0, 0.28, 0.02, 1)
dicht = nt.nodes.new("ShaderNodeMath"); dicht.operation = "SUBTRACT"
zf = nt.nodes.new("ShaderNodeMath"); zf.operation = "MULTIPLY"; zf.inputs[1].default_value = 0.6
nt.links.new(tc2.outputs["Generated"], sep.inputs["Vector"]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
nt.links.new(tc2.outputs["Object"], no.inputs["Vector"])
nt.links.new(ramp.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = 3.5
nt.links.new(no.outputs["Fac"], dicht.inputs[0]); nt.links.new(sep.outputs["Z"], zf.inputs[0])
zo = nt.nodes.new("ShaderNodeMath"); zo.operation = "ADD"; zo.inputs[1].default_value = 0.3
nt.links.new(zf.outputs[0], zo.inputs[0]); nt.links.new(zo.outputs[0], dicht.inputs[1])
# Flamme als Volumen (Glut ohne Oberfläche): Dichte aus Rauschen, nach hinten ausfransend
mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = 4.0; mul2.use_clamp = True
nt.links.new(dicht.outputs[0], mul2.inputs[0])
vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = 0.0
nt.links.new(ramp.outputs["Color"], vol.inputs["Emission Color"])
st = nt.nodes.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 140.0
nt.links.new(mul2.outputs[0], st.inputs[0]); nt.links.new(st.outputs[0], vol.inputs["Emission Strength"])
nt.links.new(vol.outputs[0], out.inputs["Volume"])
nt.nodes.remove(em); nt.nodes.remove(mx); nt.nodes.remove(tr)
flammen = []
for (x, y, z) in AUSPUFF:
    bpy.ops.mesh.primitive_cone_add(radius1=0.07, radius2=0.035, depth=1.0, vertices=24)
    f = bpy.context.object; f.data.materials.append(flamme_mat)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=False)
    for v in f.data.vertices: v.co.z += 0.5            # Spitze nach +Z, Basis bei 0
    p0 = W(x, y, z); rueck = (W(x, y + 1, z) - W(x, y, z)).normalized()
    f.location = p0; f.rotation_euler = rueck.to_track_quat("Z", "Y").to_euler()
    f.hide_render = True; flammen.append(f)
pl = bpy.data.lights.new("Flammenlicht", "POINT"); pl.color = (1.0, 0.45, 0.1); pl.shadow_soft_size = 0.1; pl.energy = 0
plo = bpy.data.objects.new("Flammenlicht", pl); plo.location = W(0, 2.15, -0.3); sc.collection.objects.link(plo)
KNALLE = [1, 2, 2.5, 4, 5]                          # Beats innerhalb von Einstellung 5 → gleiche Zeiten für die Knall-Sounds
KNALL_ZEITEN = [SCHNITTE[5] + b * BEAT for b in KNALLE]

def flamme(t):
    staerke = 0.0
    for tk in KNALL_ZEITEN:
        d = t - tk
        if 0 <= d < 0.16: staerke = max(staerke, (1 - d / 0.16) ** 0.6)
    for i, f in enumerate(flammen):
        f.hide_render = staerke <= 0.02
        laenge = 0.12 + 0.4 * staerke * (1.0 + 0.15 * math.sin(t * 97 + i))
        f.scale = (0.8 + 0.6 * staerke, 0.8 + 0.6 * staerke, laenge)
    no.inputs["W"].default_value = t * 25.0
    pl.energy = 60 * staerke

def licht(frame):
    t = (frame - 1) / FPS
    k = einstellung(t)
    if k == 0:
        an = 0.0
    else:
        tl = t - SCHNITTE[1]
        flacker = [0, 0.6, 0, 0, 0.9, 0.2, 1.0]
        an = flacker[min(int(tl / 0.1), 6)] if tl < 0.7 else 1.0
    spot.data.energy = VOLL_S * an; glut.data.energy = VOLL_G * max(an, 0.02)
    streifen_l.energy = 0
    for kk in (2, 4):
        t0, t1 = SCHNITTE[kk], SCHNITTE[kk + 1]
        if t0 <= t < t1:
            u = inout((t - t0) / (t1 - t0))
            streifen.location = W(0.0, -2.6 + 5.2 * u, 1.35)
            streifen_l.energy = 450 * math.sin(math.pi * (t - t0) / (t1 - t0))
    flamme(t)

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
    k = int(arg("--still"))
    mitte = float(arg("--t")) if arg("--t") else (SCHNITTE[k] + SCHNITTE[k + 1]) / 2
    bild(F(mitte), os.path.abspath(arg("--out")))
    print("FERTIG still", k + 1)
elif "--frames" in MEIN:
    s, e = [int(v) for v in arg("--frames").split("-")]
    ordner = os.path.abspath(arg("--out")); os.makedirs(ordner, exist_ok=True)
    for f in range(s, e + 1):
        datei = os.path.join(ordner, f"f_{f:04d}.png")
        if os.path.exists(datei): continue         # Fortsetzen nach Abbruch
        bild(f, datei)
    print("FERTIG frames", s, e)
