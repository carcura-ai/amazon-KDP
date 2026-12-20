"""Carporn v2 „Das Biest wacht auf“: Porsche 911 (Sketchfab, lionsharp, CC BY-SA) in der Garage, 18,2 s, 9:16, 30 fps, 145 bpm.
Regieblatt (director-Skill), Längen in Beats [4,4,4,4,6,6,7,9]:
| # | Zeit       | Bild                                    | Licht                               | Kamera                    | Ton                 |
| 0 | 0,00–1,66  | Lichtkante gleitet über die Dachlinie   | nur ein Streiflicht                 | Tele 70 mm, Push-in       | Dröhnen             |
| 1 | 1,66–3,31  | Von innen: Tor fährt hoch, Gegenlicht   | kaltes Licht von draußen            | tief hinter dem Auto      | Tor-Rumpeln         |
| 2 | 3,31–4,97  | LED-Leisten springen nacheinander an    | Leisten + Spiegelungen auf der Haube| Halbtotale, Drift         | Klicks, Riser       |
| 3 | 4,97–6,62  | Scheinwerfer an (Drop)                  | Scheinwerfer = Fokuspunkt           | 50 mm, Push-in            | Impact, Beat voll   |
| 4 | 6,62–9,10  | Flanke, Spiegelstreifen gleiten         | Leisten                             | Slider seitlich, tief     | Whoosh              |
| 5 | 9,10–11,59 | Vorderrad, Bremse                       | Leisten + Rim                       | Orbit, f/2                | –                   |
| 6 | 11,59–14,48| Heck tief, 5 Knalle, Flammenzungen      | orange Blitze                       | Wackler bei jedem Knall   | Pops auf dem Beat   |
| 7 | 14,48–18,21| Hero-Front, Rückzug durchs Tor, Halt    | volle Garage                        | Pull-back, 1,2 s Halt     | ausklingen          |
Aufruf: blender -b --python carporn_v2.py -- --assets A --car porsche.glb [--farbe r,g,b] --still K [--t s] --out x.png
        blender -b --python carporn_v2.py -- --assets A --car porsche.glb --frames 1-546 --out ordner/ [--res 720x1280 --samples 24]
"""
import bpy, sys, os, math, mathutils, random

MEIN = sys.argv[sys.argv.index("--") + 1:]
def arg(n, d=None): return MEIN[MEIN.index(n) + 1] if n in MEIN else d
HIER = os.path.dirname(os.path.abspath(__file__))
SK = float(arg("--car-skal", "0.95"))
weiter, i = [], 0
while i < len(MEIN):
    if MEIN[i] in ("--still", "--frames", "--samples", "--out", "--t", "--farbe", "--car-skal"): i += 2; continue
    weiter.append(MEIN[i]); i += 1
sys.argv = [sys.argv[0], "--"] + weiter + ["--step", "5", "--kein-render", "--tor", "--car-skal", str(SK)]
exec(compile(open(os.path.join(HIER, "garage_entsteht.py")).read(), "garage_entsteht.py", "exec"))
def arg(n, d=None): return MEIN[MEIN.index(n) + 1] if n in MEIN else d   # Garage überschreibt arg

sc = bpy.context.scene
FPS = 30; sc.render.fps = FPS
BEAT = 60 / 145
LAENGEN = [4, 4, 4, 4, 6, 6, 7, 9]
SCHNITTE = [0.0]
for n in LAENGEN: SCHNITTE.append(SCHNITTE[-1] + n * BEAT)
DAUER = SCHNITTE[-1]
sc.frame_start, sc.frame_end = 1, int(round(DAUER * FPS))
def einstellung(t):
    for k in range(len(LAENGEN)):
        if t < SCHNITTE[k + 1] or k == len(LAENGEN) - 1: return k
def ease(u): return 1 - (1 - u) ** 3
def inout(u): return u * u * (3 - 2 * u)
def sat(x): return min(max(x, 0.0), 1.0)

# ---------- Modellraum (Sketchfab-Rohdaten: Front −Y, Boden z −0.63) → Welt ----------
TH, C = math.radians(-32), mathutils.Vector((0.15, 0.6, 0))
MX, MY = -0.015, -0.025                              # Mitte der Bounding-Box, die importiere() abzieht
def W(x, y, z):
    v = mathutils.Matrix.Rotation(TH, 3, "Z") @ mathutils.Vector((SK * (x - MX), SK * (y - MY), 0))
    return mathutils.Vector((C.x + v.x, C.y + v.y, SK * (z + 0.63)))

# ---------- Auto: Hilfsobjekte weg, Lack, Glas, Scheinwerfer ----------
for o in car_m:
    if o.name.startswith(("Cube", "Plane_0")): o.hide_render = True
    mats = [s.material.name for s in o.material_slots if s.material]
    if mats == ["coat"]: o.hide_render = True        # Klarlack-Hülle ersetzt durch Coat im Lack
FARBE = tuple(float(v) for v in arg("--farbe", "0.20,0.006,0.006").split(","))
def bsdf(m): return m.node_tree.nodes.get("Principled BSDF")
for m in {s.material for o in car_m for s in o.material_slots if s.material}:
    b = bsdf(m) if m.use_nodes else None
    if not b: continue
    if m.name == "paint":
        for l in list(m.node_tree.links):
            if l.to_node == b: m.node_tree.links.remove(l)
        b.inputs["Base Color"].default_value = (*FARBE, 1); b.inputs["Metallic"].default_value = 0.45
        b.inputs["Roughness"].default_value = 0.32; b.inputs["Coat Weight"].default_value = 1.0
        b.inputs["Coat Roughness"].default_value = 0.02; b.inputs["Coat IOR"].default_value = 1.5
    elif m.name == "window":
        b.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1); b.inputs["Metallic"].default_value = 0.0
        b.inputs["Roughness"].default_value = 0.02; b.inputs["Alpha"].default_value = 0.88
    elif m.name == "glass":
        b.inputs["Roughness"].default_value = 0.0; b.inputs["Alpha"].default_value = 0.25
SCHEINW = bpy.data.materials.new("Scheinwerfer"); SCHEINW.use_nodes = True
sb = bsdf(SCHEINW); sb.inputs["Base Color"].default_value = (0.9, 0.92, 1.0, 1)
sb.inputs["Emission Color"].default_value = (0.85, 0.9, 1.0, 1); sb.inputs["Emission Strength"].default_value = 0
for o in car_m:                                       # nur vordere Leuchten (Front liegt bei −Y)
    for s in o.material_slots:
        if s.material and s.material.name == "lights" and o.name.startswith("bumper_front"): s.link = "OBJECT"; s.material = SCHEINW
sw_l = []
for x in (-0.66, 0.64):                               # echtes Licht aus den Scheinwerfern
    l = bpy.data.lights.new("SW", "SPOT"); l.energy = 0; l.spot_size = math.radians(55); l.spot_blend = 0.5
    l.color = (0.85, 0.9, 1.0); l.shadow_soft_size = 0.03
    o = bpy.data.objects.new("SW", l); o.location = W(x, -2.0, 0.02); sc.collection.objects.link(o)
    o.rotation_euler = (W(x, -6, -0.4) - o.location).to_track_quat("-Z", "Y").to_euler(); sw_l.append(l)

# ---------- Licht der Garage ----------
spot = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "SPOT" and o.name != "SW"][0]
glut = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "POINT" and o.name != "Wandlampe"][0]
rim = [o for o in sc.objects if o.type == "LIGHT" and o.data.type == "AREA"][0]
VOLL_S, VOLL_G, VOLL_R = spot.data.energy, glut.data.energy, rim.data.energy
rim.visible_glossy = False
welt_bg = sc.world.node_tree.nodes["Background"]
# LED-Deckenleisten quer zum Auto: leuchtende Streifen (für Spiegelungen) + unsichtbare Flächenlichter (für ruhiges Licht)
leisten = []
led = bpy.data.materials.new("LED"); led.use_nodes = True; ln = led.node_tree; ln.nodes.clear()
lo = ln.nodes.new("ShaderNodeOutputMaterial"); le = ln.nodes.new("ShaderNodeEmission")
le.inputs["Color"].default_value = (0.92, 0.95, 1.0, 1); ln.links.new(le.outputs[0], lo.inputs["Surface"])
for j, y in enumerate((-2.0, -0.9, 0.2, 1.3, 2.4)):
    bpy.ops.mesh.primitive_plane_add(size=1)
    p_ = bpy.context.object; p_.name = f"Leiste{j}"
    p_.location = (W(0, y, 0).x, W(0, y, 0).y, H - 0.03); p_.rotation_euler = (math.pi, 0, TH)
    p_.scale = (2.6, 0.07, 1); p_.data.materials.append(led)
    p_.visible_diffuse = False; p_.visible_shadow = False
    l = bpy.data.lights.new(f"LeisteL{j}", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = 2.6, 0.12
    l.color = (0.92, 0.95, 1.0); l.energy = 0
    lo_ = bpy.data.objects.new(f"LeisteL{j}", l); lo_.location = (p_.location.x, p_.location.y, H - 0.06)
    lo_.rotation_euler = (0, 0, TH); lo_.visible_glossy = False; sc.collection.objects.link(lo_)
    leisten.append((p_, l))
LED_E, LED_W = 7.0, 160.0
# Streiflicht für Einstellung 0 (gleitet über das Dach)
streif_l = bpy.data.lights.new("Streif", "AREA"); streif_l.shape = "RECTANGLE"; streif_l.size, streif_l.size_y = 3.0, 0.15
streif_l.energy = 0; streif_l.color = (0.9, 0.93, 1.0)
streif = bpy.data.objects.new("Streif", streif_l); sc.collection.objects.link(streif); streif.rotation_euler = (0, 0, TH)
# Gegenlicht von draußen (Einstellung 1): kalte Fläche vor dem Tor
aus_l = bpy.data.lights.new("Draussen", "AREA"); aus_l.size = 3.0; aus_l.color = (0.55, 0.68, 1.0); aus_l.energy = 0
aus = bpy.data.objects.new("Draussen", aus_l); aus.location = (TOR_X, TOR_Y - 3.0, 2.2); sc.collection.objects.link(aus)
aus.rotation_euler = (mathutils.Vector((TOR_X, 0.5, 0.6)) - aus.location).to_track_quat("-Z", "Y").to_euler()
aus.visible_glossy = False
# Nachtdunst vor dem Tor: leuchtende Fläche, damit die Toröffnung als helles Rechteck hinter dem Auto steht (Silhouette)
bpy.ops.mesh.primitive_plane_add(size=1, location=(TOR_X, TOR_Y - 6.0, 2.0), rotation=(math.pi / 2, 0, 0))
dunst = bpy.context.object; dunst.name = "Dunst"; dunst.scale = (14, 6, 1)
dm = bpy.data.materials.new("Dunst"); dm.use_nodes = True; dn = dm.node_tree; dn.nodes.clear()
d_out = dn.nodes.new("ShaderNodeOutputMaterial"); d_em = dn.nodes.new("ShaderNodeEmission")
d_em.inputs["Color"].default_value = (0.25, 0.4, 0.85, 1); d_em.inputs["Strength"].default_value = 0.75
dn.links.new(d_em.outputs[0], d_out.inputs["Surface"]); dunst.data.materials.append(dm)
dunst.visible_diffuse = False; dunst.visible_shadow = False

# ---------- Auspuffflammen: 4 Endrohre, Volumen-Glut, länger als v1 ----------
AUSPUFF = [(-0.515, 2.06, -0.38), (-0.435, 2.06, -0.38), (0.405, 2.06, -0.38), (0.485, 2.06, -0.38)]
fm = bpy.data.materials.new("Flamme"); fm.use_nodes = True; nt = fm.node_tree; nt.nodes.clear()
N = lambda t: nt.nodes.new(t)
out = N("ShaderNodeOutputMaterial"); tc = N("ShaderNodeTexCoord"); sep = N("ShaderNodeSeparateXYZ")
no = N("ShaderNodeTexNoise"); no.noise_dimensions = "4D"; no.inputs["Scale"].default_value = 6; no.inputs["Detail"].default_value = 8
ramp = N("ShaderNodeValToRGB"); el = ramp.color_ramp.elements
el[0].position, el[0].color = 0.0, (0.35, 0.45, 1.0, 1); el[1].position, el[1].color = 1.0, (0.8, 0.08, 0.0, 1)
e2 = el.new(0.08); e2.color = (1.0, 0.6, 0.2, 1); e3 = el.new(0.35); e3.color = (1.0, 0.3, 0.02, 1)
nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
# Dichte: Rauschen minus Länge (franst zur Spitze aus) minus Abstand zur Achse (runde Zunge statt Kegelwand)
radial = N("ShaderNodeVectorMath"); radial.operation = "LENGTH"
mapr = N("ShaderNodeMapping"); mapr.inputs["Location"].default_value = (-0.5, -0.5, 0); mapr.inputs["Scale"].default_value = (2, 2, 0)
nt.links.new(tc.outputs["Generated"], mapr.inputs["Vector"]); nt.links.new(mapr.outputs[0], radial.inputs[0])
d1 = N("ShaderNodeMath"); d1.operation = "MULTIPLY_ADD"; d1.inputs[1].default_value = 0.55; d1.inputs[2].default_value = 0.2
nt.links.new(sep.outputs["Z"], d1.inputs[0])
d2 = N("ShaderNodeMath"); d2.operation = "MULTIPLY_ADD"; d2.inputs[1].default_value = 0.45
nt.links.new(radial.outputs["Value"], d2.inputs[0]); nt.links.new(d1.outputs[0], d2.inputs[2])
dic = N("ShaderNodeMath"); dic.operation = "SUBTRACT"
nt.links.new(no.outputs["Fac"], dic.inputs[0]); nt.links.new(d2.outputs[0], dic.inputs[1])
k4 = N("ShaderNodeMath"); k4.operation = "MULTIPLY"; k4.use_clamp = True; k4.inputs[1].default_value = 5.0
nt.links.new(dic.outputs[0], k4.inputs[0])
vol = N("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = 0.0
st = N("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = 110.0
nt.links.new(k4.outputs[0], st.inputs[0]); nt.links.new(st.outputs[0], vol.inputs["Emission Strength"])
nt.links.new(ramp.outputs["Color"], vol.inputs["Emission Color"]); nt.links.new(vol.outputs[0], out.inputs["Volume"])
flammen = []
for (x, y, z) in AUSPUFF:
    bpy.ops.mesh.primitive_cylinder_add(radius=0.5, depth=1.0, vertices=20)
    f = bpy.context.object; f.data.materials.append(fm)
    for v in f.data.vertices: v.co.z += 0.5
    f.location = W(x, y, z)
    f.rotation_euler = (W(x, y + 1, z) - W(x, y, z)).normalized().to_track_quat("Z", "Y").to_euler()
    f.hide_render = True; flammen.append(f)
fl_l = bpy.data.lights.new("Flammenlicht", "POINT"); fl_l.color = (1.0, 0.42, 0.08); fl_l.shadow_soft_size = 0.15; fl_l.energy = 0
flo = bpy.data.objects.new("Flammenlicht", fl_l); flo.location = W(0, 2.35, -0.35); sc.collection.objects.link(flo)
KNALLE = [1, 2, 2.5, 4, 5]
KNALL_ZEITEN = [SCHNITTE[6] + b * BEAT for b in KNALLE]
def knall(t):
    s = 0.0
    for tk in KNALL_ZEITEN:
        d = t - tk
        if 0 <= d < 0.2: s = max(s, (1 - d / 0.2) ** 0.7)
    return s

# ---------- Kamera ----------
RV = -1.28                                            # Vorderachse (Modellraum)
WH = lambda x, y, z: mathutils.Vector((x, y, z))      # Weltkoordinate direkt
EIN = [  # (start, ende, ziel_start, ziel_ende, mm, blende, kurve)
    (W(3.4, -3.6, 0.35), W(3.0, -3.1, 0.3), W(0.0, -0.4, 0.4), W(0.0, -0.2, 0.4), 70, 2.8, inout),     # 0 Lichtkante
    (WH(0.1, 4.3, 1.75), WH(0.1, 4.1, 1.55), WH(TOR_X, TOR_Y, 0.8), WH(TOR_X, TOR_Y, 0.95), 32, 5.6, inout),  # 1 Tor
    (W(2.3, -3.7, 1.05), W(1.8, -3.9, 0.95), W(0.0, -0.7, 0.15), W(0.0, -0.8, 0.12), 28, 4.0, ease),    # 2 Leisten
    (W(-1.25, -3.05, 0.06), W(-0.95, -2.6, 0.05), W(-0.64, -1.76, 0.03), W(-0.64, -1.76, 0.03), 50, 2.0, ease),  # 3 Scheinwerfer
    (W(2.5, -1.9, -0.2), W(2.5, 1.2, -0.15), W(0.6, -0.9, -0.05), W(0.6, 2.0, 0.0), 32, 2.8, inout),     # 4 Flanke
    (W(2.0, RV - 1.15, -0.32), W(2.2, RV + 0.6, -0.25), W(0.9, RV, -0.3), W(0.9, RV + 0.05, -0.3), 40, 2.0, inout),  # 5 Rad
    (W(1.0, 3.6, -0.38), W(0.75, 3.35, -0.12), W(0.0, 2.1, -0.32), W(0.0, 2.0, -0.18), 28, 2.8, inout),  # 6 Heck
    (W(1.4, -3.4, -0.3), W(2.2, -5.2, 0.15), W(0.0, -0.4, -0.05), W(0.0, -0.3, 0.0), 24, 4.0, ease),     # 7 Hero
]
cam = sc.camera; cd = cam.data; cd.sensor_width = 36; cd.dof.use_dof = True
ziel = bpy.data.objects.new("Ziel", None); sc.collection.objects.link(ziel)
for c in list(cam.constraints): cam.constraints.remove(c)
tcn = cam.constraints.new("TRACK_TO"); tcn.target = ziel; tcn.track_axis = "TRACK_NEGATIVE_Z"; tcn.up_axis = "UP_Y"
cd.dof.focus_object = ziel
REIFEN = []
for o in sc.objects:
    r_ = o
    while r_.parent: r_ = r_.parent
    if o.type == "MESH" and "old_tyre" in r_.name: REIFEN.append(o)
LAMPE = [o for o in lampe_m if o.type == "MESH"]     # Hängelampe: in Einstellung 2 aus dem Bild
rnd = random.Random(7)
WACKEL = [(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)) for _ in range(800)]

def setze(frame):
    t = (frame - 1) / FPS; k = einstellung(t)
    a, b, za, zb, mm, fs, kurve = EIN[k]
    u = sat((t - SCHNITTE[k]) / (SCHNITTE[k + 1] - SCHNITTE[k]))
    if k == len(LAENGEN) - 1: u = sat(u / 0.68)        # Ende 1,2 s halten
    u = kurve(u)
    cam.location = a.lerp(b, u); ziel.location = za.lerp(zb, u); cd.lens = mm; cd.dof.aperture_fstop = fs
    s = knall(t)
    if k == 6 and s > 0:                               # Wackler beim Knall
        w = WACKEL[frame % 800]; cam.location += mathutils.Vector(w) * 0.012 * s
    for o in REIFEN: o.hide_render = k in (2, 6, 7)
    for o in LAMPE: o.hide_render = k == 2
    setze_tor(inout(sat((t - SCHNITTE[1] - 0.15) / 1.4)) if k <= 1 else 1.0)
    if k == 0: setze_tor(0.0)
    return t, k

def licht(t, k):
    # Grundzustand: dunkel
    welt_bg.inputs["Strength"].default_value = 0.02
    spot.data.energy = glut.data.energy = 0; rim.data.energy = 0; streif_l.energy = 0; aus_l.energy = 0
    for p_, l in leisten: p_.hide_render = True; l.energy = 0
    for l in sw_l: l.energy = 0
    SCHEINW.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
    if k == 0:                                         # Streiflicht wandert über das Dach
        u = inout(sat(t / SCHNITTE[1]))
        streif.location = (W(0, -2.2 + 3.6 * u, 0).x, W(0, -2.2 + 3.6 * u, 0).y, H - 0.4)
        streif_l.energy = 70 * math.sin(math.pi * sat(t / SCHNITTE[1])) + 8
        rim.data.energy = VOLL_R * 0.08
        welt_bg.inputs["Strength"].default_value = 0.003
    elif k == 1:                                       # Gegenlicht durchs aufgehende Tor
        auf = inout(sat((t - SCHNITTE[1] - 0.15) / 1.4))
        aus_l.energy = 9000 * auf; rim.data.energy = VOLL_R * 0.15
    else:
        rim.data.energy = VOLL_R; aus_l.energy = 600
        n_an = 0.0
        for j, (p_, l) in enumerate(leisten):
            t_an = SCHNITTE[2] + 0.12 + j * 0.27     # Leisten springen nacheinander an
            d = t - t_an
            an = 0.0 if d < 0 else (0.7 if d < 0.05 else (0.1 if d < 0.1 else 1.0))
            p_.hide_render = an <= 0
            led_n = p_.data.materials[0].node_tree.nodes["Emission"]
            led_n.inputs["Strength"].default_value = LED_E
            l.energy = LED_W * an; n_an += an / 5
        lampe_an = sat((t - SCHNITTE[3]) / 0.08)
        spot.data.energy = VOLL_S * 0.55 * lampe_an; glut.data.energy = VOLL_G * max(lampe_an, 0.02)
        if t >= SCHNITTE[3]:                          # Drop: Scheinwerfer
            d = t - SCHNITTE[3]
            sw = 1.0 + 1.5 * math.exp(-d * 6)           # kurzer Aufblitz
            SCHEINW.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 3 * sw
            for l in sw_l: l.energy = 300 * sw
        welt_bg.inputs["Strength"].default_value = 0.04
        if k == 2:                                     # Raum wird erst mit den Leisten hell
            rim.data.energy = VOLL_R * (0.08 + 0.92 * n_an); aus_l.energy = 600 * (0.3 + 0.7 * n_an)
            welt_bg.inputs["Strength"].default_value = 0.003 + 0.037 * n_an
    # Flammen
    s = knall(t)
    for i_, f in enumerate(flammen):
        f.hide_render = s <= 0.02
        lang = (0.25 + 0.75 * s) * (1 + 0.12 * math.sin(t * 91 + i_ * 1.7))
        brt = 0.07 + 0.05 * s
        f.scale = (brt, brt, lang)
    no.inputs["W"].default_value = t * 22.0
    fl_l.energy = 140 * s

def bild(frame, pfad):
    sc.frame_set(frame); t, k = setze(frame); licht(t, k)
    sc.render.filepath = pfad; bpy.ops.render.render(write_still=True)

sc.cycles.samples = int(arg("--samples", "24"))
sc.cycles.volume_step_rate = 2.0
sc.render.use_persistent_data = True               # Szene bleibt zwischen den Bildern geladen (schneller)
if "--still" in MEIN:
    k = int(arg("--still"))
    t = float(arg("--t")) if arg("--t") else (SCHNITTE[k] + SCHNITTE[k + 1]) / 2
    bild(int(round(t * FPS)) + 1, os.path.abspath(arg("--out")))
    print("FERTIG still", k)
elif "--frames" in MEIN:
    s_, e_ = [int(v) for v in arg("--frames").split("-")]
    ordner = os.path.abspath(arg("--out")); os.makedirs(ordner, exist_ok=True)
    for fr in range(s_, e_ + 1):
        datei = os.path.join(ordner, f"f_{fr:04d}.png")
        if os.path.exists(datei): continue
        bild(fr, datei)
    print("FERTIG frames", s_, e_)
