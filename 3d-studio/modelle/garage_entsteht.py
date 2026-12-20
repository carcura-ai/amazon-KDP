"""Garage entsteht in 6 Schritten – Standbilder (Regie: director-Skill).
Aufruf: blender -b --factory-startup -noaudio --python garage_entsteht.py -- --assets <ordner> --step 1..6 --out bild.png [--res 720x1280] [--samples 64]
Assets: Poly Haven (CC0) über lib/polyhaven.py, Auto als .glb (Platzhalter: Khronos CarConcept, CC-BY 4.0, Eric Chadwick / DGG)."""
import bpy, sys, math, mathutils, os, random

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default

A = os.path.abspath(arg("--assets", "assets"))
STEP = int(arg("--step", "6"))
OUT = os.path.abspath(arg("--out", "garage.png"))
RES = [int(v) for v in arg("--res", "720x1280").split("x")]
SAMPLES = int(arg("--samples", "64"))
CAR = arg("--car", os.path.join(A, "CarConcept.glb"))
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# Raum (m): Boden y -4..4.5, Rückwand y=4.5, Seitenwände x=±3.6, Decke 3.2
B, T, H = 3.6, 4.5, 3.2

# ---------- Hilfen ----------
def mat_pbr(name, folder, scale=1.0, hell=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
    def tex(kind, cs="Non-Color"):
        p = os.path.join(A, folder, f"{folder}_{kind}.jpg")
        if not os.path.exists(p): return None
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(p)
        n.image.colorspace_settings.name = cs; nt.links.new(mp.outputs["Vector"], n.inputs["Vector"]); return n
    d = tex("Diffuse", "sRGB"); r = tex("Rough"); nm = tex("nor_gl")
    if d:
        mul = nt.nodes.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"
        mul.inputs["Factor"].default_value = 1.0; mul.inputs[7].default_value = (hell, hell, hell, 1)
        nt.links.new(d.outputs["Color"], mul.inputs[6]); nt.links.new(mul.outputs[2], bsdf.inputs["Base Color"])
    if r: nt.links.new(r.outputs["Color"], bsdf.inputs["Roughness"])
    if nm:
        nn = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(nm.outputs["Color"], nn.inputs["Color"])
        nt.links.new(nn.outputs["Normal"], bsdf.inputs["Normal"])
    return m

def mat_flat(name, rgb, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def plane(name, size, loc, rot, mat, uv_scale=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    if uv_scale:
        for l in o.data.uv_layers[0].data:
            l.uv = (l.uv[0] * size[0] / uv_scale, l.uv[1] * size[1] / uv_scale)
    o.data.materials.append(mat); return o

def importiere(pfad, loc=(0, 0, 0), rot_z=0.0, hoehe=None, skal=None):
    vorher = set(bpy.data.objects)
    if pfad.endswith((".glb", ".gltf")): bpy.ops.import_scene.gltf(filepath=pfad)
    neu = [o for o in bpy.data.objects if o not in vorher]
    leer = bpy.data.objects.new(os.path.basename(pfad), None); sc.collection.objects.link(leer)
    for o in neu:
        if o.parent is None: o.parent = leer
    bpy.context.view_layer.update()
    mn = mathutils.Vector((1e9,) * 3); mx = mathutils.Vector((-1e9,) * 3)
    for o in neu:
        if o.type == "MESH":
            for c in o.bound_box:
                w = o.matrix_world @ mathutils.Vector(c)
                mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
    s = skal or (hoehe / (mx.z - mn.z) if hoehe else 1.0)
    leer.scale = (s, s, s)
    leer.rotation_euler.z = rot_z
    mitte = (mn + mx) / 2
    off = mathutils.Matrix.Rotation(rot_z, 4, "Z") @ mathutils.Vector((-mitte.x * s, -mitte.y * s, 0))
    leer.location = (loc[0] + off.x, loc[1] + off.y, loc[2] - mn.z * s)
    bpy.context.view_layer.update()
    return leer, [o for o in neu if o.type == "MESH"]

def bbox_box(objs, farbe):
    """Schritt 1: Objekt durch farbigen Quader ersetzen."""
    mn = mathutils.Vector((1e9,) * 3); mx = mathutils.Vector((-1e9,) * 3)
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ mathutils.Vector(c)
            mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(mn + mx) / 2)
    b = bpy.context.object; b.scale = mx - mn
    b.data.materials.append(mat_flat("box", farbe, 0.5))
    for o in objs: o.hide_render = True
    return b

# ---------- Raum ----------
boden = mat_pbr("Boden", "concrete_floor_worn_001", 1, hell=0.5)
wand = mat_pbr("Wand", "concrete_block_wall", 1)
decke = mat_flat("Decke", (0.025, 0.025, 0.025), 0.9)
raum = [
    plane("Boden", (2 * B, 9.5), (0, 0.25, 0), (0, 0, 0), boden, 2.5),
    plane("Rueckwand", (2 * B, H), (0, T, H / 2), (math.radians(90), 0, 0), wand, 2.5),
    plane("WandL", (9.5, H), (-B, 0.25, H / 2), (math.radians(90), 0, math.radians(90)), wand, 2.5),
    plane("WandR", (9.5, H), (B, 0.25, H / 2), (math.radians(90), 0, math.radians(-90)), wand, 2.5),
    plane("Decke", (2 * B, 9.5), (0, 0.25, H), (math.radians(180), 0, 0), decke),
]
# Sockelstreifen (dunkel gestrichen, 1 m) an der Rückwand – ein Hauch Farbe
sockel = plane("Sockel", (2 * B, 1.0), (0, T - 0.01, 0.5), (math.radians(90), 0, 0), mat_flat("Sockel", (0.03, 0.06, 0.09), 0.55))

# ---------- Vorderwand, Garagentor, Außenbereich (--tor) ----------
TOR = "--tor" in argv
TOR_Y, TOR_X, TOR_B, TOR_H = -4.5, 0.2, 3.0, 2.3
tor_teile = []
if TOR:
    aussen = mat_pbr("Putz", "painted_plaster_wall", 1, hell=0.45)
    def klotz(name, x0, x1, y0, y1, z0, z1, mat):
        bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        o = bpy.context.object; o.name = name; o.scale = (x1 - x0, y1 - y0, z1 - z0)
        bpy.ops.object.transform_apply(scale=True)
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.cube_project(cube_size=2.5); bpy.ops.object.mode_set(mode="OBJECT")
        o.data.materials.append(mat); return o
    l, r = TOR_X - TOR_B / 2, TOR_X + TOR_B / 2
    klotz("WandVL", -5.5, l, TOR_Y - 0.25, TOR_Y, 0, 3.6, aussen)
    klotz("WandVR", r, 5.5, TOR_Y - 0.25, TOR_Y, 0, 3.6, aussen)
    klotz("Sturz", l, r, TOR_Y - 0.25, TOR_Y, TOR_H, 3.6, aussen)
    klotz("Dachkante", -5.7, 5.7, TOR_Y - 0.45, TOR_Y + 0.05, 3.6, 3.85, mat_flat("Blech", (0.02, 0.02, 0.022), 0.4, 0.8))
    # Torlamellen (Sektionaltor, Metall mit Sicken)
    blech = bpy.data.materials.new("Torblech"); blech.use_nodes = True
    nt = blech.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (0.32, 0.33, 0.34, 1); bs.inputs["Metallic"].default_value = 0.7; bs.inputs["Roughness"].default_value = 0.45
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z"; wv.inputs["Scale"].default_value = 9
    tcw = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tcw.outputs["Object"], wv.inputs["Vector"])
    bu = nt.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = 0.35
    nt.links.new(wv.outputs["Fac"], bu.inputs["Height"]); nt.links.new(bu.outputs["Normal"], bs.inputs["Normal"])
    n_lam = 5
    for i in range(n_lam):
        h = TOR_H / n_lam
        bpy.ops.mesh.primitive_cube_add(size=1, location=(TOR_X, TOR_Y - 0.12, h * (i + 0.5)))
        o = bpy.context.object; o.name = f"Tor{i}"; o.scale = (TOR_B + 0.1, 0.05, h - 0.012)
        o.data.materials.append(blech); tor_teile.append((o, h * (i + 0.5)))
    # Außen: nasser Asphalt, Nacht
    asph = mat_pbr("Asphalt", "asphalt_02", 1, hell=0.55)
    asph.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.6     # nass glänzend
    plane("Asphalt", (16, 12), (0, TOR_Y - 6.2, -0.005), (0, 0, 0), asph, 3.0)
    # Wandleuchte außen neben dem Tor (kühl, schwach)
    # schwaches, kühles Mondlicht von vorn oben, damit Fassade und Tor lesbar sind
    mo = bpy.data.lights.new("Mond", "SUN"); mo.energy = 0.6; mo.color = (0.6, 0.7, 1.0); mo.angle = math.radians(3)
    moo = bpy.data.objects.new("Mond", mo); moo.rotation_euler = (math.radians(55), 0, math.radians(200)); sc.collection.objects.link(moo)
    lw = bpy.data.lights.new("Wandlampe", "POINT"); lw.energy = 80; lw.color = (0.75, 0.85, 1.0); lw.shadow_soft_size = 0.05
    ow = bpy.data.objects.new("Wandlampe", lw); ow.location = (r + 0.6, TOR_Y - 0.45, 2.6); sc.collection.objects.link(ow)

def setze_tor(auf):
    """auf 0 = zu, 1 = ganz offen (Lamellen fahren in den Sturz)."""
    for o, z0 in tor_teile:
        o.location.z = z0 + auf * (TOR_H + 0.1)
        o.hide_render = auf >= 0.999

# ---------- Hauptobjekte ----------
FAERBEN = "--faerben" in argv
CAR_SKAL = float(arg("--car-skal")) if arg("--car-skal") else (1.17 if FAERBEN else None)
CAR_ROT = float(arg("--car-rot", "0"))      # Zusatzdrehung, falls die Front des Modells nicht bei -Y liegt
car, car_m = importiere(CAR, loc=(0.15, 0.6, 0), rot_z=math.radians(-32 + CAR_ROT), skal=CAR_SKAL)
if "--satin" in argv:   # KI-Modell (Tripo): Normalmap/Rauheitskarte verrauscht → Satin-Lack, glatte Schattierung
    for o in car_m:
        for p_ in o.data.polygons: p_.use_smooth = True
    for mat in {m for o in car_m for m in o.data.materials if m and m.use_nodes}:
        nt = mat.node_tree; bs = nt.nodes.get("Principled BSDF")
        for l in list(nt.links):
            if l.to_node == bs and l.to_socket.name in ("Normal", "Roughness"): nt.links.remove(l)
        bs.inputs["Roughness"].default_value = 0.38
        bs.inputs["Coat Weight"].default_value = 0.25; bs.inputs["Coat Roughness"].default_value = 0.12
if FAERBEN and STEP >= 3:  # graues Nutzermodell nach Geometrie einfärben (lib/auto_faerben.py)
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
    import auto_faerben
    auto_faerben.faerbe(car_m, car)
for o in car_m:  # Logos/Kennzeichen des Platzhalters ausblenden
    if any(k in o.name for k in ("Emblem", "License")): o.hide_render = True
p = os.path.join
regalL, regalL_m = importiere(p(A, "steel_frame_shelves_01/steel_frame_shelves_01.gltf"), loc=(-2.4, T - 0.3, 0), hoehe=2.1)
regalR, regalR_m = importiere(p(A, "steel_frame_shelves_01/steel_frame_shelves_01.gltf"), loc=(2.4, T - 0.3, 0), hoehe=2.1)
wagen, wagen_m = importiere(p(A, "tool_cart/tool_cart.gltf"), loc=(-2.9, 1.2, 0), rot_z=math.radians(90))
truhe, truhe_m = importiere(p(A, "metal_tool_chest/metal_tool_chest.gltf"), loc=(3.25, 2.0, 0), rot_z=math.radians(-90))
lampe, lampe_m = importiere(p(A, "hanging_industrial_lamp/hanging_industrial_lamp.gltf"), loc=(0.3, -0.9, H - 1.36))
haupt = [(car_m, (0.85, 0.12, 0.1)), (regalL_m, (0.2, 0.65, 0.3)), (regalR_m, (0.95, 0.75, 0.1)),
         (wagen_m, (0.15, 0.35, 0.85)), (truhe_m, (0.95, 0.45, 0.1)), (lampe_m, (0.35, 0.35, 0.38))]

# ---------- Krempel (ab Schritt 4) ----------
def regal_fuellung():
    """Kisten, Dosen, Kanister auf die Regalböden (Höhen aus dem Regalmodell geschätzt)."""
    teile = ["cardboard_box_01", "oil_tin", "metal_jerrycan", "lubricant_spray", "oil_tin", "cardboard_box_01"]
    out = []
    for xr in (-2.4, 2.4):
        for z in (0.03, 0.5, 1.0, 1.5):
            x = xr - 0.4
            while x < xr + 0.4:
                f = random.choice(teile)
                out.append((f, (x, T - 0.32 + random.uniform(-0.04, 0.04), z), random.uniform(-0.4, 0.4)))
                x += {"cardboard_box_01": 0.42, "metal_jerrycan": 0.36}.get(f, 0.14) + random.uniform(0.0, 0.12)
    return out

krempel = []
if STEP >= 4:
    for i, (x, y, rz) in enumerate([(-0.55, -2.25, 0.3), (-0.45, -2.15, 0.9)]):
        r, m = importiere(p(A, "old_tyre/old_tyre.gltf"), loc=(x, y, 0), rot_z=rz)
        r.rotation_euler.x = math.radians(90); r.location.z = 0.08 + i * 0.165; krempel += m
    for f, loc, rz in [("metal_jerrycan", (3.1, 3.0, 0), 1.2), ("Barrel_02", (3.0, 3.75, 0), 0),
                       ("cardboard_box_01", (-2.2, T - 0.35, 1.06), 0.1), ("cardboard_box_01", (2.6, T - 0.35, 0.03), -0.2),
                       ("oil_tin", (-2.95, 0.95, 0.96), 0.4), ("lubricant_spray", (-2.85, 1.45, 0.96), 0),
                       ("oil_tin", (2.2, T - 0.35, 1.48), 0)] + regal_fuellung():
        _, m = importiere(p(A, f"{f}/{f}.gltf"), loc=loc, rot_z=rz); krempel += m
    # Ölflecken: dunkle, glänzende Flecken mit Rauschen
    fleck = bpy.data.materials.new("Oel"); fleck.use_nodes = True; fleck.blend_method = "BLEND"
    nt = fleck.node_tree; bs = nt.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (0.01, 0.01, 0.008, 1); bs.inputs["Roughness"].default_value = 0.15
    tc = nt.nodes.new("ShaderNodeTexCoord"); gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 6
    mix = nt.nodes.new("ShaderNodeMath"); mix.operation = "MULTIPLY"
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.08; ramp.color_ramp.elements[1].position = 0.22
    nt.links.new(tc.outputs["Object"], gr.inputs["Vector"]); nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
    nt.links.new(gr.outputs["Fac"], mix.inputs[0]); nt.links.new(no.outputs["Fac"], mix.inputs[1])
    nt.links.new(mix.outputs[0], ramp.inputs["Fac"])
    mo = nt.nodes["Material Output"]; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); ms = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(ramp.outputs["Color"], ms.inputs["Fac"]); nt.links.new(tr.outputs[0], ms.inputs[1])
    nt.links.new(bs.outputs[0], ms.inputs[2]); nt.links.new(ms.outputs[0], mo.inputs["Surface"])
    for (x, y, s) in [(0.9, -1.6, 1.0), (-0.3, -2.9, 0.8), (1.4, 2.6, 0.6), (-2.6, 1.6, 0.5), (0.4, -0.6, 0.9)]:
        f = plane("Fleck", (s, s * 0.8), (x, y, 0.003), (0, 0, random.random() * 3), fleck); krempel.append(f)
    # Ein orangefarbenes Kabel quer über den Boden
    cu = bpy.data.curves.new("Kabel", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.012; cu.bevel_resolution = 4
    sp = cu.splines.new("BEZIER"); pts = [(-3.55, 1.6, 0.9), (-3.3, 1.0, 0.01), (-2.4, -1.2, 0.01), (-1.6, -2.9, 0.01), (-0.2, -3.3, 0.01), (1.2, -2.4, 0.01), (1.6, -1.2, 0.01)]
    sp.bezier_points.add(len(pts) - 1)
    for bp, co in zip(sp.bezier_points, pts):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = "AUTO"
    ko = bpy.data.objects.new("Kabel", cu); sc.collection.objects.link(ko)
    cu.materials.append(mat_flat("KabelOrange", (0.95, 0.32, 0.02), 0.45)); krempel.append(ko)

# ---------- Schrittabhängiges Aussehen ----------
if STEP == 1:
    for objs, farbe in haupt: bbox_box(objs, farbe)
    weiss = mat_flat("RaumHell", (0.45, 0.5, 0.48), 0.8)
    for o in raum + [sockel]: o.data.materials[0] = weiss
if STEP == 2:
    ton = mat_flat("Ton", (0.75, 0.75, 0.75), 0.7)
    for o in bpy.data.objects:
        if o.type in ("MESH", "CURVE"):
            o.data.materials.clear(); o.data.materials.append(ton)

# ---------- Licht ----------
w = bpy.data.worlds.new("Welt"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
hdri_pfad = os.path.join(A, "abandoned_garage.hdr")
if STEP >= 3 and os.path.exists(hdri_pfad):
    env = w.node_tree.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(hdri_pfad)
    w.node_tree.links.new(env.outputs["Color"], bg.inputs["Color"])
def licht(typ, loc, energie, farbe=(1, 1, 1), groesse=1.0, rot=(0, 0, 0), spot=None):
    l = bpy.data.lights.new(typ, typ); l.energy = energie; l.color = farbe
    if typ == "AREA": l.size = groesse
    if typ == "SPOT": l.spot_size = math.radians(spot or 70); l.spot_blend = 0.6; l.shadow_soft_size = 0.15
    if typ == "POINT": l.shadow_soft_size = groesse
    o = bpy.data.objects.new(typ, l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o

if STEP <= 4:
    bg.inputs["Strength"].default_value = 0.35 if STEP <= 2 else 0.6
    licht("AREA", (0, -1.5, H - 0.05), 260 if STEP <= 2 else 600, groesse=4.0)       # Deckenfläche, flach und gleichmäßig
    licht("AREA", (0, 0.5, H - 0.05), 150 if STEP <= 2 else 350, groesse=4.0)
else:
    bg.inputs["Strength"].default_value = 0.06                                        # Licht aus …
    warm = (1.0, 0.78, 0.55)
    licht("SPOT", (0.3, -0.9, H - 1.42), 2600, warm, rot=(math.radians(12), 0, 0), spot=125)  # … eine Lampe, leicht zum Auto geneigt
    licht("POINT", (0.3, -0.9, H - 1.28), 25, warm, groesse=0.06)                      # Glühen im Schirm
    licht("AREA", (0, T - 0.6, 2.7), 120, (0.55, 0.7, 1.0), groesse=3.0, rot=(math.radians(-60), 0, 0))  # kühles Kantenlicht von hinten

# ---------- Kamera ----------
cam_d = bpy.data.cameras.new("Kamera"); cam = bpy.data.objects.new("Kamera", cam_d); sc.collection.objects.link(cam); sc.camera = cam
if STEP < 6:
    cam.location = (0.8, -4.9, 1.45); cam_d.lens = 22; ziel = (0.05, 1.2, 0.95)
else:  # langsame Fahrt nach vorn: näher, tiefer, Schärfentiefe auf dem Auto
    cam.location = (0.7, -3.7, 0.95); cam_d.lens = 24; ziel = (0.05, 1.0, 0.85)
    cam_d.dof.use_dof = True; cam_d.dof.focus_distance = 3.9; cam_d.dof.aperture_fstop = 2.8
cam_d.sensor_width = 36
richt = mathutils.Vector(ziel) - cam.location
cam.rotation_euler = richt.to_track_quat("-Z", "Y").to_euler()

# ---------- Render ----------
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.transmission_bounces = 6
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.filepath = OUT
if "--kein-render" not in argv:
    bpy.ops.render.render(write_still=True)
    print("FERTIG", OUT)
