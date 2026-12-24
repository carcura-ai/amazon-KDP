"""Carcura Weihnachtsgruß 2026 (Instagram-Story, 9:16): rotes Auto mit neon-gelber Geschenkschleife in der Garage,
Lichterkette, Schnee vor dem offenen Tor. Baut auf carporn_v2.py auf (Garage, Auto, Lack), Text kommt danach per Compositing.
Regieblatt (director-Skill):
| # | Zeit      | Bild                                          | Licht                              | Kamera                      |
| 0 | 0,0–3,0   | Von hinten zum Tor: Schnee im Gegenlicht,     | Lichterkette geht Birne für Birne  | tief hinter dem Auto,       |
|   |           | Auto-Silhouette mit Schleife                  | an, sonst nur Blau von draußen     | langsamer Push-in           |
| 1 | 3,0–6,0   | Schleife auf dem Dach, Bänder über dem Lack   | warmes Spotlicht kommt dazu        | Orbit um die Schleife, f/2  |
| 2 | 6,0–Ende  | Hero-Front 3/4, Schnee am Tor, Halt           | volle Garage, warm                 | Pull-back, 1,5 s Halt       |
Aufruf: blender -b --python weihnachten_schleife.py -- --assets A --car porsche.glb --dauer 11 --still K [--t s] --out x.png
        blender -b --python weihnachten_schleife.py -- --assets A --car porsche.glb --dauer 11 --frames 1-330 --out ordner/
"""
import bpy, sys, os, math, mathutils, random

MEIN2 = sys.argv[sys.argv.index("--") + 1:]
def arg2(n, d=None): return MEIN2[MEIN2.index(n) + 1] if n in MEIN2 else d
HIER2 = os.path.dirname(os.path.abspath(__file__))
weiter2 = [a for a in MEIN2]
for f in ("--still", "--frames", "--t", "--out", "--dauer", "--jedes"):          # carporn_v2 soll nur bauen, nicht rendern
    while f in weiter2:
        i = weiter2.index(f); del weiter2[i:i + 2]
sys.argv = [sys.argv[0], "--"] + weiter2
exec(compile(open(os.path.join(HIER2, "carporn_v2.py")).read(), "carporn_v2.py", "exec"))

DAUER = float(arg2("--dauer", "12.5"))
sc.frame_start, sc.frame_end = 1, int(round(DAUER * FPS))
SCHN = [0.0, 3.2, 6.8, DAUER]
def shot(t): return 0 if t < SCHN[1] else (1 if t < SCHN[2] else 2)
for f in flammen: f.hide_render = True
fl_l.energy = 0

GELB = (0.62, 0.78, 0.0)                             # #E8F320 linear (Carcura-Akzent)
def satin(name, farbe, glanz=0.35):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*farbe, 1); b.inputs["Roughness"].default_value = glanz
    b.inputs["Sheen Weight"].default_value = 0.15; b.inputs["Sheen Tint"].default_value = (*farbe, 1); b.inputs["Coat Weight"].default_value = 0.25
    return m
BAND = satin("Band", GELB)

# ---------- Hülle des Autos (für das Band) ----------
huelle_teile = []
for o in car_m:
    if o.type != "MESH" or o.hide_render: continue
    r_ = o
    while r_.parent: r_ = r_.parent
    if "tyre" in o.name.lower() or "wheel" in o.name.lower() or "rim" in o.name.lower(): continue
    k = o.copy(); k.data = o.data.copy(); sc.collection.objects.link(k)
    k.matrix_world = o.matrix_world.copy(); k.parent = None; k.matrix_world = o.matrix_world.copy()
    huelle_teile.append(k)
bpy.ops.object.select_all(action="DESELECT")
for k in huelle_teile: k.select_set(True)
bpy.context.view_layer.objects.active = huelle_teile[0]
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.join()
huelle = bpy.context.object; huelle.name = "Huelle"; huelle.hide_render = True
for m_ in huelle.modifiers: huelle.modifiers.remove(m_)

# höchster Punkt des Daches (Weltkoordinaten) = Mitte der Schleife
top = max((huelle.matrix_world @ v.co for v in huelle.data.vertices), key=lambda p: p.z)
mitte_xy = W(0, 0, 0)
DACH = mathutils.Vector((mitte_xy.x * 0.0 + top.x, top.y, top.z))

# ---------- Bänder: Ellipsen-Streifen um das Auto, auf die Hülle geschrumpft ----------
def band_ring(achse, radius_a, radius_b, breite, z_min):
    """achse 'quer' (um die Längsachse) oder 'laengs'. Streifen in Modellkoordinaten, danach Shrinkwrap."""
    verts, faces = [], []
    n = 160
    for i in range(n + 1):
        a = math.pi * i / n                              # nur obere Hälfte
        u, z = math.cos(a) * radius_a, math.sin(a) * radius_b + 0.05
        if z < z_min: z = z_min
        for s in (-breite / 2, breite / 2):
            if achse == "quer": x, y = u, s
            else: x, y = s, u
            verts.append(W(x, y, z))
    for i in range(n):
        a_, b_ = 2 * i, 2 * i + 1
        faces.append((a_, b_, b_ + 2, a_ + 2))
    me = bpy.data.meshes.new("Band_" + achse); me.from_pydata([tuple(v) for v in verts], [], faces)
    ob = bpy.data.objects.new("Band_" + achse, me); sc.collection.objects.link(ob); ob.data.materials.append(BAND)
    sw_ = ob.modifiers.new("SW", "SHRINKWRAP"); sw_.target = huelle; sw_.wrap_method = "NEAREST_SURFACEPOINT"; sw_.offset = 0.012
    so = ob.modifiers.new("Dicke", "SOLIDIFY"); so.thickness = 0.006
    for p in ob.data.polygons: p.use_smooth = True
    return ob
band_q = band_ring("quer", 1.05, 1.35, 0.16, -0.25)
band_l = band_ring("laengs", 2.35, 1.25, 0.16, -0.30)

# ---------- Schleife auf dem Dach ----------
schleife = bpy.data.objects.new("Schleife", None); sc.collection.objects.link(schleife)
schleife.location = DACH + mathutils.Vector((0, 0, 0.02)); schleife.rotation_euler = (0, 0, TH); schleife.scale = (1.35, 1.35, 1.35)
def teil(obj):
    obj.parent = schleife; obj.data.materials.append(BAND)
    for p in obj.data.polygons: p.use_smooth = True
    sub = obj.modifiers.new("S", "SUBSURF"); sub.levels = 1; sub.render_levels = 2
def bandkurve(name, punkte, breite, zyklisch):
    """flaches Band: 2D-Kurve in der lokalen XY-Ebene, Breite über Extrude (lokal Z)."""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.extrude = breite / 2; cu.resolution_u = 24
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(punkte) - 1); sp.use_cyclic_u = zyklisch
    for bp, (x, y) in zip(sp.bezier_points, punkte):
        bp.co = (x, y, 0); bp.handle_left_type = bp.handle_right_type = "AUTO"
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob)
    ob.parent = schleife; ob.data.materials.append(BAND)
    so = ob.modifiers.new("D", "SOLIDIFY"); so.thickness = 0.007
    return ob
SCHLAUFE = [(0.0, 0.02), (0.13, 0.17), (0.33, 0.21), (0.40, 0.10), (0.27, 0.02), (0.08, 0.0)]
for sd in (-1, 1):                                       # zwei Schlaufen aus flachem Band
    ob = bandkurve("Schlaufe", [(sd * x, y) for x, y in SCHLAUFE], 0.15, True)
    ob.rotation_euler = (math.radians(90), math.radians(sd * -12), math.radians(sd * 8))
    ob.location = (0, 0, 0.03)
ENDE = [(0.0, 0.0), (0.12, -0.03), (0.26, -0.05), (0.36, -0.04)]
for sd in (-1, 1):                                       # zwei Enden, flach über das Dach
    ob = bandkurve("Ende", [(sd * x, y) for x, y in ENDE], 0.13, False)
    ob.rotation_euler = (0, 0, math.radians(90 + sd * 35)); ob.location = (0, 0, 0.012)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, segments=24, ring_count=12)
kn = bpy.context.object; kn.name = "Knoten"; kn.scale = (0.75, 1.15, 0.55); kn.location = (0, 0, 0.045); teil(kn)

# Bänder und Schleife einmal fest berechnen (sonst rechnet Blender den Shrinkwrap in jedem Bild neu)
bpy.ops.object.select_all(action="DESELECT")
fest = [band_q, band_l] + [o for o in schleife.children if o.type in ("CURVE", "MESH")]
for o in fest: o.select_set(True)
bpy.context.view_layer.objects.active = band_q
bpy.ops.object.convert(target="MESH")
bpy.data.objects.remove(huelle, do_unlink=True)

# ---------- Lichterkette an der Rückwand und Decke (warm, Birne für Birne an) ----------
birne_m = bpy.data.materials.new("Birne"); birne_m.use_nodes = True; bn = birne_m.node_tree; bn.nodes.clear()
b_out = bn.nodes.new("ShaderNodeOutputMaterial"); b_em = bn.nodes.new("ShaderNodeEmission")
b_em.inputs["Color"].default_value = (1.0, 0.62, 0.25, 1); b_em.inputs["Strength"].default_value = 0.0
bn.links.new(b_em.outputs[0], b_out.inputs["Surface"])
BIRNEN = []
def kette(p0, p1, n, durchhang, bogen=3):
    for b in range(bogen):
        a0 = p0.lerp(p1, b / bogen); a1 = p0.lerp(p1, (b + 1) / bogen)
        for i in range(n):
            u = (i + 0.5) / n; p = a0.lerp(a1, u); p.z -= durchhang * 4 * u * (1 - u)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.028, segments=10, ring_count=6, location=p)
            ob = bpy.context.object; ob.data.materials.append(birne_m); ob.visible_shadow = False
            m_ = birne_m.copy(); ob.data.materials[0] = m_
            BIRNEN.append((ob, m_))
kette(mathutils.Vector((-B + 0.15, T - 0.08, H - 0.35)), mathutils.Vector((B - 0.15, T - 0.08, H - 0.35)), 11, 0.45)
kette(mathutils.Vector((-B + 0.08, -2.5, H - 0.3)), mathutils.Vector((-B + 0.08, T - 0.1, H - 0.3)), 9, 0.35, 2)
kette(mathutils.Vector((B - 0.08, -2.5, H - 0.3)), mathutils.Vector((B - 0.08, T - 0.1, H - 0.3)), 9, 0.35, 2)
kette(mathutils.Vector((TOR_X - 1.9, TOR_Y + 0.08, 2.75)), mathutils.Vector((TOR_X + 1.9, TOR_Y + 0.08, 2.75)), 8, 0.25, 2)
random.seed(11); ORDNUNG = list(range(len(BIRNEN))); random.shuffle(ORDNUNG)
warm = []
for p in ((-1.8, T - 0.6, H - 0.6), (1.8, T - 0.6, H - 0.6), (-B + 0.5, 0.5, H - 0.6), (B - 0.5, 0.5, H - 0.6)):
    l = bpy.data.lights.new("Warm", "POINT"); l.color = (1.0, 0.6, 0.28); l.shadow_soft_size = 0.6; l.energy = 0
    o = bpy.data.objects.new("Warm", l); o.location = p; sc.collection.objects.link(o); warm.append(l)
# warmes Führungslicht auf die Schleife (Einstellung 1 und 2)
key_l = bpy.data.lights.new("Key", "SPOT"); key_l.spot_size = math.radians(30); key_l.spot_blend = 0.7
key_l.color = (1.0, 0.78, 0.55); key_l.energy = 0; key_l.shadow_soft_size = 0.4
key = bpy.data.objects.new("Key", key_l); key.location = DACH + mathutils.Vector((-1.2, -1.6, 1.4)); sc.collection.objects.link(key)
key.rotation_euler = (DACH - key.location).to_track_quat("-Z", "Y").to_euler()

# ---------- Schnee: Flocken draußen vor dem Tor und ein paar, die hereinwehen ----------
flocke_m = bpy.data.materials.new("Flocke"); flocke_m.use_nodes = True; fn_ = flocke_m.node_tree; fn_.nodes.clear()
f_out = fn_.nodes.new("ShaderNodeOutputMaterial"); f_em = fn_.nodes.new("ShaderNodeEmission")
f_em.inputs["Color"].default_value = (0.85, 0.9, 1.0, 1); f_em.inputs["Strength"].default_value = 1.6
fn_.links.new(f_em.outputs[0], f_out.inputs["Surface"])
bpy.ops.mesh.primitive_ico_sphere_add(radius=0.014, subdivisions=2); vorlage = bpy.context.object; vorlage.hide_render = True
rnd2 = random.Random(5); FLOCKEN = []
for i in range(420):
    draussen = i < 340
    ob = bpy.data.objects.new("Flocke", vorlage.data); sc.collection.objects.link(ob)
    if not ob.data.materials: ob.data.materials.append(flocke_m)
    ob.visible_shadow = False
    if draussen: x0, y0 = TOR_X + rnd2.uniform(-3.5, 3.5), TOR_Y - rnd2.uniform(0.3, 5.0)
    else: x0, y0 = TOR_X + rnd2.uniform(-1.6, 1.6), TOR_Y + rnd2.uniform(0.1, 0.9)
    FLOCKEN.append((ob, x0, y0, rnd2.uniform(0, 3.4), rnd2.uniform(0.35, 0.6), rnd2.uniform(0, 6.28), rnd2.uniform(0.6, 1.4)))
def schnee(t):
    for ob, x0, y0, z0, v, ph, g in FLOCKEN:
        z = (z0 - v * t) % 3.4
        ob.location = (x0 + 0.12 * math.sin(t * 0.9 + ph), y0 + 0.08 * math.cos(t * 0.7 + ph), z)
        ob.scale = (g, g, g)

# ---------- Kamera ----------
EIN2 = [  # (start, ende, ziel_start, ziel_ende, mm, blende, kurve)
    (WH(0.6, 4.0, 1.0), WH(0.5, 3.4, 1.05), WH(TOR_X, TOR_Y, 1.2), WH(TOR_X, TOR_Y, 1.2), 30, 4.0, inout),
    (None, None, None, None, 45, 2.2, inout),
    (W(1.9, -4.6, 0.25), W(2.5, -6.2, 0.5), W(0.0, -0.3, 0.05), W(0.0, -0.2, 0.15), 30, 4.0, ease),
]
def setze2(frame):
    t = (frame - 1) / FPS; k = shot(t)
    u = sat((t - SCHN[k]) / (SCHN[k + 1] - SCHN[k]))
    if k == 2: u = sat(u / 0.7)                       # Ende halten
    a, b, za, zb, mm, fs, kurve = EIN2[k]; u = kurve(u)
    if k == 1:                                        # Orbit um die Schleife
        w = math.radians(-60 + 50 * u); r = 2.5 - 0.3 * u
        rot = mathutils.Matrix.Rotation(TH, 3, "Z")
        off = rot @ mathutils.Vector((math.sin(w) * r, -math.cos(w) * r, 0))
        cam.location = DACH + off + mathutils.Vector((0, 0, 0.75 - 0.1 * u)); ziel.location = DACH + mathutils.Vector((0, 0, 0.32))
    else:
        cam.location = a.lerp(b, u); ziel.location = za.lerp(zb, u)
    cd.lens = mm; cd.dof.aperture_fstop = fs
    for o in REIFEN: o.hide_render = k == 2
    for o in LAMPE: o.hide_render = k == 2
    setze_tor(1.0)
    return t, k

def licht2(t, k):
    welt_bg.inputs["Strength"].default_value = 0.02
    spot.data.energy = glut.data.energy = 0; rim.data.energy = 0; streif_l.energy = 0
    for p_, l in leisten: p_.hide_render = True; l.energy = 0
    for l in sw_l: l.energy = 0
    SCHEINW.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
    aus_l.energy = 2500; dunst.hide_render = False
    # Lichterkette: Birne für Birne in Einstellung 0, danach alle an, leichtes Flackern
    n = len(BIRNEN)
    for j, idx in enumerate(ORDNUNG):
        t_an = 0.35 + 2.2 * j / n
        an = 0.0 if t < t_an else (1.0 + 0.08 * math.sin(t * 7 + idx))
        BIRNEN[idx][1].node_tree.nodes["Emission"].inputs["Strength"].default_value = 18 * an
    anteil = sat((t - 0.35) / 2.2)
    for l in warm: l.energy = 120 * anteil
    rim.data.energy = VOLL_R * (0.15 + 0.35 * anteil)
    if k >= 1:
        e = sat((t - SCHN[1]) / 0.6)
        key_l.energy = 260 * e
        glut.data.energy = VOLL_G * 0.6 * e; spot.data.energy = VOLL_S * 0.35 * e
        for j, (p_, l) in enumerate(leisten):        # zwei Leisten ganz schwach für Lackspiegelung
            if j in (1, 3): p_.hide_render = k == 2; l.energy = 25 * e; p_.data.materials[0].node_tree.nodes["Emission"].inputs["Strength"].default_value = 2.0
    if k == 2:
        SCHEINW.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.0
        for l in sw_l: l.energy = 120
        welt_bg.inputs["Strength"].default_value = 0.04
    schnee(t)

def bild2(frame, pfad):
    sc.frame_set(frame); t, k = setze2(frame); licht2(t, k)
    sc.render.filepath = pfad; bpy.ops.render.render(write_still=True)

sc.cycles.samples = int(arg2("--samples", "24"))
cy = sc.cycles                                         # schneller: weniger Lichtwege, Rauschen macht der Denoiser
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 6, 2, 3, 4
cy.caustics_reflective = cy.caustics_refractive = False; cy.adaptive_threshold = 0.04
if "--still" in MEIN2:
    k = int(arg2("--still"))
    t = float(arg2("--t")) if arg2("--t") else (SCHN[k] + SCHN[k + 1]) / 2
    bild2(int(round(t * FPS)) + 1, os.path.abspath(arg2("--out")))
    print("FERTIG still", k)
elif "--frames" in MEIN2:
    s_, e_ = [int(v) for v in arg2("--frames").split("-")]
    ordner = os.path.abspath(arg2("--out")); os.makedirs(ordner, exist_ok=True)
    for fr in range(s_, e_ + 1, int(arg2("--jedes", "1"))):     # --jedes 2: nur jedes 2. Bild, Rest per Zwischenbild
        datei = os.path.join(ordner, f"f_{fr:04d}.png")
        if os.path.exists(datei): continue
        bild2(fr, datei)
    print("FERTIG frames", s_, e_)
