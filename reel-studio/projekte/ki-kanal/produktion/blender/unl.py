"""UNLOOPD – Blender-Bibliothek (Blender 4.x, nur Python, keine externen Modelle).
Figuren aus starren Low-Poly-Segmenten (PS2-Anmutung) an einer Empty-Hierarchie.
Arme/Beine: eigene analytische 2-Gelenk-IK, pro Frame gebacken -> Hand/Fuss sitzt exakt am Ziel.
Requisiten in der Hand: Requisite fuehrt, Hand folgt (Griff-Versatz) -> kein Rutschen beim Greifen."""
import bpy, bmesh, math
from mathutils import Vector, Matrix, Quaternion, Euler

FPS = 24
def sec(t): return int(round(t * FPS)) + 1          # Sekunde -> Frame (Frame 1 = 0 s)

# ---------------------------------------------------------------- Grundbausteine
def mat(name, rgb, rough=0.6, metal=0.0, emit=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m

def _obj(name, me, m, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    for p in me.polygons: p.use_smooth = False
    o.location = loc
    if parent: o.parent = parent
    return o

def box(name, size, loc=(0, 0, 0), m=None, parent=None, bevel=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bevel, segments=1, affect="EDGES")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return _obj(name, me, m, parent, loc)

def ico(name, r, loc=(0, 0, 0), m=None, parent=None, sub=1, scale=(1, 1, 1), zcut=None, stirn=None):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    if zcut is not None:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < zcut or (stirn and v.co.y < -0.04 and v.co.z < stirn)], context="VERTS")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return _obj(name, me, m, parent, loc)

def cyl(name, r1, r2, p0, p1, m=None, parent=None, n=8, local_to=None):
    """Kegelstumpf von p0 nach p1 (Koordinaten im Raum des Parents)."""
    p0, p1 = Vector(p0), Vector(p1)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=r2, depth=(p1 - p0).length)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = _obj(name, me, m, parent)
    d = (p1 - p0).normalized()
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    o.location = (p0 + p1) / 2
    return o

def torus(name, R, r, loc, m=None, parent=None, rot=(0, 0, 0), n1=16, n2=6):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=n1, minor_segments=n2,
                                     location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    if m: o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = False
    if parent:
        mw = o.matrix_world.copy(); o.parent = parent; o.matrix_world = parent.matrix_world @ mw
    return o

def empty(name, loc=(0, 0, 0), parent=None, size=0.05):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = size
    bpy.context.collection.objects.link(e)
    e.location = loc
    if parent: e.parent = parent
    e.rotation_mode = "QUATERNION"
    return e

def text_mesh(name, txt, size, loc, m, parent, font=None, extrude=0.002):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = txt; cu.size = size
    cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = extrude
    if font: cu.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    o.parent = parent; o.location = loc; o.rotation_euler = (math.radians(90), 0, 0)
    return o

def key(o, f, loc=None, rot=None, scale=None, interp=None):
    if loc is not None: o.location = loc; o.keyframe_insert("location", frame=f)
    if rot is not None:
        if o.rotation_mode == "QUATERNION": o.rotation_quaternion = rot; o.keyframe_insert("rotation_quaternion", frame=f)
        else: o.rotation_euler = rot; o.keyframe_insert("rotation_euler", frame=f)
    if scale is not None: o.scale = scale; o.keyframe_insert("scale", frame=f)
    if interp and o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                if int(kp.co.x) == f: kp.interpolation = interp

def basis(zdir, xdir):
    """Quaternion, das lokale -Z auf zdir und lokale +X (moeglichst) auf xdir legt."""
    z = -Vector(zdir).normalized()
    x = Vector(xdir); x = (x - z * x.dot(z)).normalized()
    y = z.cross(x)
    return Matrix((x, y, z)).transposed().to_quaternion()

# ---------------------------------------------------------------- Figur
SKIN = {"glitch": (0.62, 0.42, 0.30), "dad": (0.70, 0.52, 0.40)}

class Figur:
    """Steht in Ruhe bei (0,0,0), Blick nach -Y. Linke Seite = +X."""
    def __init__(self, name, art):
        self.name, self.art = name, art
        g = art == "glitch"
        s = 1.0
        skin = mat(f"{name}_haut", SKIN[art], 0.55)
        self.m_skin = skin
        if g:
            top = mat("shirt_weiss", (0.88, 0.88, 0.86), 0.8)
            hose = mat("cargo_schwarz", (0.035, 0.035, 0.04), 0.75)
            haar = mat("glitch_haar", (0.035, 0.024, 0.018), 0.5)
            arm_top, schuh = top, mat("arbeitsschuh", (0.05, 0.05, 0.055), 0.45)
        else:
            top = mat("jacke_dad", (0.36, 0.26, 0.16), 0.85)
            hose = mat("jeans_dad", (0.16, 0.22, 0.34), 0.8)
            haar = mat("dad_haar", (0.42, 0.40, 0.38), 0.7)
            arm_top, schuh = top, mat("dad_schuh", (0.22, 0.14, 0.08), 0.6)
        dunkel = mat("mund_innen", (0.09, 0.025, 0.025), 0.6)
        weiss = mat("augen_weiss", (0.9, 0.9, 0.88), 0.4)
        pupil = mat("pupille", (0.03, 0.02, 0.015), 0.2)
        brau = haar
        W = 0.25 if g else 0.22          # halbe Schulterbreite (Glitch breiter)
        self.W = W
        hz, cz, nz = 0.96, 1.30, 1.49     # Huefte, Brust, Halsansatz
        self.root = empty(f"{name}_root", (0, 0, hz))
        self.spine = empty(f"{name}_spine", (0, 0, 0), self.root)
        self.chest = empty(f"{name}_chest", (0, 0, cz - hz), self.spine)
        self.neck = empty(f"{name}_neck", (0, 0, nz - cz), self.chest)
        self.head = empty(f"{name}_head", (0, 0, 0.035), self.neck); self.head.scale = (1.13, 1.13, 1.13)
        # Rumpf
        if g:   # weites Oversize-Shirt, breiter Bau
            box(f"{name}_rumpf", (0.47, 0.29, 0.50), (0, 0, -0.08), top, self.chest, bevel=0.04)
        else:   # Arbeitsjacke, leichter Bauch
            box(f"{name}_rumpf", (0.43, 0.30, 0.53), (0, 0, -0.095), top, self.chest, bevel=0.045)
            box(f"{name}_tasche", (0.10, 0.02, 0.09), (-0.11, -0.155, -0.24), mat("jacke_naht", (0.26, 0.18, 0.11), 0.9), self.chest)
            box(f"{name}_tasche_l", (0.10, 0.02, 0.09), (0.11, -0.155, -0.24), mat("jacke_naht", (0.26, 0.18, 0.11), 0.9), self.chest)
            box(f"{name}_kragen", (0.30, 0.20, 0.05), (0, 0, 0.17), mat("jacke_naht", (0.26, 0.18, 0.11), 0.9), self.chest, bevel=0.015)
        for sx in (-1, 1):
            ico(f"{name}_schulter{sx}", 0.075 if g else 0.068, (sx * (W - 0.05), 0, 0.10), arm_top, self.chest, sub=2)
        cyl(f"{name}_hals", 0.055 if g else 0.05, 0.05, (0, 0, -0.03), (0, 0, 0.10), skin, self.neck, n=6)
        cyl(f"{name}_becken", 0.19 if g else 0.18, 0.205 if g else 0.19, (0, 0, -0.12), (0, 0, 0.06), hose, self.root, n=8).scale = (1, 0.7, 1)
        if g:
            # Shirt-Aufdruck nur vorne (freigegebenes Motiv: UNLOOPD mittig auf der Brust, dunkel)
            self.print = text_mesh(f"{name}_print", "UNLOOPD", 0.062, (0, -0.147, 0.02),
                                   mat("print_dunkel", (0.04, 0.045, 0.06), 0.7), self.chest,
                                   font=_font_bold(), extrude=0.0015)
            kette = torus(f"{name}_kette", 0.078, 0.0055, (0, 0, 0), mat("silber", (0.85, 0.85, 0.88), 0.18, 1.0),
                          None, rot=(math.radians(-8), 0, 0), n1=20, n2=5)
            kette.parent = self.chest; kette.location = (0, -0.05, 0.176)
        # Kopf
        h = self.head
        kopf_r = 0.118 if g else 0.115
        ico(f"{name}_kopf", kopf_r, (0, 0, 0.10), skin, h, sub=2, scale=(0.88, 0.95, 1.12))
        box(f"{name}_kiefer", (0.15, 0.13, 0.07), (0, -0.015, 0.025), skin, h, bevel=0.025)
        for sx in (-1, 1):
            ico(f"{name}_ohr{sx}", 0.025, (sx * 0.103, 0.01, 0.10), skin, h, sub=1, scale=(0.5, 0.8, 1.2))
        cyl(f"{name}_nase", 0.018, 0.006, (0, -0.095, 0.085), (0, -0.128, 0.07), skin, h, n=5)
        self.augen, self.lider, self.brauen = [], [], []
        for sx in (-1, 1):
            ex = sx * 0.040
            ico(f"{name}_auge{sx}", 0.017, (ex, -0.106, 0.112), weiss, h, sub=1, scale=(1.15, 0.55, 0.85))
            self.augen.append(ico(f"{name}_pupille{sx}", 0.0085, (ex, -0.1145, 0.112), pupil, h, sub=1, scale=(1, 0.4, 1)))
            lid = box(f"{name}_lid{sx}", (0.042, 0.014, 0.030), (ex, -0.1125, 0.143), skin, h)
            self.lider.append(lid)
            br = box(f"{name}_braue{sx}", (0.040, 0.012, 0.0085 if g else 0.011), (ex, -0.119, 0.150), brau, h)
            br.rotation_euler = (0, sx * math.radians(-6), 0)
            self.brauen.append(br)
        # Mund: dunkle Oeffnung, Form per Skalierung (Rhubarb-Mundformen)
        self.mund_obj = ico(f"{name}_mund", 0.024, (0, -0.105, 0.042), dunkel, h, sub=1, scale=(1, 0.35, 0.18))
        self.mund_basis = Vector(self.mund_obj.scale)
        box(f"{name}_lippe", (0.046, 0.010, 0.006), (0, -0.108, 0.053), mat(f"{name}_lippe", tuple(c * 0.78 for c in SKIN[art]), 0.5), h)
        if g:
            ico(f"{name}_haarkappe", 0.128, (0, 0.006, 0.112), haar, h, sub=2, scale=(0.92, 1.0, 1.08), zcut=0.0, stirn=0.06)
            import random; rnd = random.Random(7)
            n = 0
            for i in range(400):
                th = rnd.uniform(0, 2 * math.pi); ph = rnd.uniform(0.0, 1.55 if math.sin(th) > -0.2 else 1.2)
                v = Vector((math.sin(ph) * math.cos(th) * 0.92, math.sin(ph) * math.sin(th), math.cos(ph) * 1.08))
                if v.y < -0.45 and v.z < 0.75: continue            # Stirn/Gesicht frei
                if abs(v.x) > 0.75 and v.z < 0.45: continue          # Ohren frei
                ico(f"{name}_locke{n}", rnd.uniform(0.030, 0.046), Vector((0, 0.004, 0.12)) + v * 0.132, haar, h, sub=2)
                n += 1
                if n >= 75: break
            # Sonnenbrille oben im Haar (Look B)
            glas = mat("brille_glas", (0.02, 0.02, 0.025), 0.08, 0.3)
            rahmen = mat("brille_rahmen", (0.01, 0.01, 0.01), 0.3)
            bri = empty(f"{name}_brille", (0, -0.075, 0.232), h)
            bri.rotation_mode = "XYZ"; bri.rotation_euler = (math.radians(-35), 0, 0)
            for sx in (-1, 1):
                ico(f"{name}_glas{sx}", 0.026, (sx * 0.038, 0, 0), glas, bri, sub=1, scale=(1.2, 0.25, 0.85))
            box(f"{name}_steg", (0.03, 0.006, 0.006), (0, -0.003, 0.012), rahmen, bri)
        else:
            ico(f"{name}_haarkappe", 0.124, (0, 0.012, 0.118), haar, h, sub=2, scale=(0.92, 1.0, 1.02), zcut=0.0, stirn=0.055)
            box(f"{name}_stoppeln", (0.13, 0.07, 0.05), (0, -0.05, 0.02), mat("stoppeln", (0.48, 0.38, 0.32), 0.9), h, bevel=0.02)
        # Glieder: Schulter-/Huefpunkte, IK-Ziele, Pole
        self.glied = {}
        a1, a2 = (0.31, 0.29) if g else (0.31, 0.29)
        l1, l2 = 0.44, 0.43
        for seite, sx in (("L", 1), ("R", -1)):
            sh = empty(f"{name}_sh{seite}", (sx * W, 0, 0.15), self.chest)
            hp = empty(f"{name}_hp{seite}", (sx * 0.10, 0, -0.02), self.root)
            for kind, start, a, b, r1, r2, mt, mb, n_pole in (
                ("arm", sh, a1, a2, 0.068 if g else 0.06, 0.05, arm_top, skin, (sx * 0.25, 0.45, -0.25)),
                ("bein", hp, l1, l2, 0.095 if g else 0.085, 0.07, hose, hose, (sx * 0.05, -0.6, 0.0))):
                k = f"{kind}{seite}"
                up = empty(f"{name}_{k}_oben", (0, 0, 0)); lo = empty(f"{name}_{k}_unten", (0, 0, 0))
                if kind == "arm" and g:     # kurzer Aermel weiss, darunter Haut
                    cyl(f"{name}_{k}_aermel", 0.085, 0.078, (0, 0, 0.02), (0, 0, -a * 0.55), top, up)
                    cyl(f"{name}_{k}_oa", 0.062, 0.055, (0, 0, 0), (0, 0, -a), skin, up)
                elif kind == "arm":
                    cyl(f"{name}_{k}_oa", 0.07, 0.062, (0, 0, 0.02), (0, 0, -a), top, up)
                else:
                    cyl(f"{name}_{k}_oa", r1, r1 * 0.85, (0, 0, 0.03), (0, 0, -a), mt, up)
                    if g: box(f"{name}_{k}_cargo", (0.03, 0.10, 0.12), (sx * 0.085, 0, -a * 0.55), mt, up, bevel=0.01)
                if kind == "arm":
                    cyl(f"{name}_{k}_ua", 0.05 if g else 0.055, 0.04, (0, 0, 0.01), (0, 0, -b),
                        skin if g else top, lo)
                    if not g: cyl(f"{name}_{k}_haut", 0.042, 0.038, (0, 0, -b + 0.04), (0, 0, -b), skin, lo)
                else:
                    cyl(f"{name}_{k}_ua", r1 * 0.82, r2, (0, 0, 0.02), (0, 0, -b), mb, lo)
                ico(f"{name}_{k}_gelenk", (0.055 if kind == "arm" else r1 * 0.84) if g or kind == "bein" else 0.06,
                    (0, 0, 0), (skin if (g and kind == "arm") else (top if kind == "arm" else mb)), lo, sub=1)
                ziel = empty(f"{name}_{k}_ziel", (0, 0, 0), size=0.04)
                pole = empty(f"{name}_{k}_pol", n_pole, self.root if kind == "bein" else self.chest)
                pole.location = Vector(n_pole) + (Vector((sx * W, 0, 0.15)) if kind == "arm" else Vector((sx * 0.1, 0, -0.5)))
                self.glied[k] = dict(start=start, oben=up, unten=lo, ziel=ziel, pol=pole, a=a, b=b,
                                     knick=-1 if kind == "arm" else 1)
            # Hand am Arm-Ziel: Finger nach -Z, Handflaeche +X
            hz_ = self.glied[f"arm{seite}"]["ziel"]
            box(f"{name}_hand{seite}", (0.03, 0.085, 0.09), (0, 0, -0.055), skin, hz_, bevel=0.012)
            box(f"{name}_daumen{seite}", (0.022, 0.02, 0.05), (0.018, -0.045, -0.04), skin, hz_, bevel=0.006)
            # Fuss am Bein-Ziel (Knoechel), Sohle unten
            fz = self.glied[f"bein{seite}"]["ziel"]
            if g and seite == "L":   # linker Fuss: Socke (Schuh steht auf der Ladekante)
                box(f"{name}_fuss{seite}", (0.095, 0.24, 0.08), (0, -0.07, -0.05), mat("socke", (0.85, 0.85, 0.83), 0.9), fz, bevel=0.02)
            else:
                box(f"{name}_fuss{seite}", (0.11, 0.28, 0.10), (0, -0.08, -0.045), schuh, fz, bevel=0.025)
        self.blink_zu = 0.0

    # ---------------------------------------------------- Ruhepose / Platzierung
    def setze(self, f, pos=None, gier=None, neigung=None, seit=None):
        """Wurzel (Huefte) in Welt platzieren. gier = Blickrichtung in Grad (0 = -Y)."""
        r = self.root; r.rotation_mode = "XYZ"
        if pos is not None: r.location = pos; r.keyframe_insert("location", frame=f)
        if gier is not None or seit is not None:
            e = Euler((0, math.radians(seit or 0), math.radians(gier or 0)), "XYZ")
            r.rotation_euler = e; r.keyframe_insert("rotation_euler", frame=f)

    def rumpf(self, f, vor=0.0, seit=0.0, dreh=0.0):
        s = self.spine; s.rotation_mode = "XYZ"
        s.rotation_euler = (math.radians(vor), math.radians(seit), math.radians(dreh))
        s.keyframe_insert("rotation_euler", frame=f)

    def kopf(self, f, nick=0.0, dreh=0.0, kipp=0.0):
        h = self.head; h.rotation_mode = "XYZ"
        h.rotation_euler = (math.radians(nick), math.radians(kipp), math.radians(dreh))
        h.keyframe_insert("rotation_euler", frame=f)

    def schau(self, f, punkt, anteil=1.0, kipp=0.0):
        """Kopf auf Weltpunkt richten (Damped Track auf ein Blick-Empty in Weltkoordinaten)."""
        if not hasattr(self, "blick"):
            self.blick = empty(f"{self.name}_blick", (0, -1, 1.6), size=0.03)
            c = self.head.constraints.new("DAMPED_TRACK"); c.target = self.blick; c.track_axis = "TRACK_NEGATIVE_Y"
            self.blick_c = c
        self.blick.location = punkt; self.blick.keyframe_insert("location", frame=f)
        self.blick_c.influence = anteil; self.blick_c.keyframe_insert("influence", frame=f)

    def ziel(self, glied, f, pos, richtung=None, flaeche=None, interp=None):
        z = self.glied[glied]["ziel"]
        z.location = pos; z.keyframe_insert("location", frame=f)
        if richtung is not None:
            z.rotation_quaternion = basis(richtung, flaeche); z.keyframe_insert("rotation_quaternion", frame=f)

    def mund(self, f, form):
        b = self.mund_basis
        sx, sz = MUNDFORM[form]
        key(self.mund_obj, f, scale=(b.x * sx, b.y, b.z * sz), interp="CONSTANT")

    def lid(self, f, offen):
        """offen 1 = weit, 0.6 = Glitch-typisch schwer, 0 = zu."""
        for l in self.lider:
            l.location.z = 0.143 - (1 - offen) * 0.031
            l.keyframe_insert("location", frame=f)

    def braue(self, f, hoch=0.0, schraeg=0.0):
        for i, br in enumerate(self.brauen):
            sx = -1 if i == 0 else 1
            br.location.z = 0.150 + hoch
            br.rotation_euler = (0, sx * math.radians(-6 + schraeg), 0)
            br.keyframe_insert("location", frame=f); br.keyframe_insert("rotation_euler", frame=f)

# Rhubarb-Mundformen -> (Breite, Oeffnung) relativ zur Grundform
MUNDFORM = {"X": (0.85, 0.35), "A": (0.85, 0.18), "B": (0.95, 1.3), "C": (1.0, 2.4), "D": (1.05, 3.6),
            "E": (0.8, 2.6), "F": (0.55, 1.8), "G": (0.9, 1.0), "H": (0.95, 2.0)}

def _font_bold():
    import os
    for p in ("C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(p): return p
    return None

# ---------------------------------------------------------------- IK backen
def loese(S, T, P, a, b):
    """Zwei-Gelenk-IK. Liefert (Knick, Endpunkt, erreichbar)."""
    d = T - S; L = d.length
    ok = L <= a + b - 1e-4
    L = max(abs(a - b) + 1e-4, min(L, a + b - 1e-4))
    u = d.normalized()
    along = (a * a - b * b + L * L) / (2 * L)
    hgt = math.sqrt(max(a * a - along * along, 0))
    pv = (P - S); pv = pv - u * pv.dot(u)
    if pv.length < 1e-6: pv = Vector((0, 1, 0))
    v = pv.normalized()
    E = S + u * along + v * hgt
    return E, S + u * L, ok, v

def backe_ik(figuren, f0, f1, log):
    sc = bpy.context.scene
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        for fig in figuren:
            for k, gl in fig.glied.items():
                S = gl["start"].matrix_world.translation.copy()
                T = gl["ziel"].matrix_world.translation.copy()
                P = gl["pol"].matrix_world.translation.copy()
                E, W, ok, v = loese(S, T, P, gl["a"], gl["b"])
                if not ok and (T - W).length > 0.01:
                    log.append(f"Frame {f}: {fig.name} {k} nicht erreichbar ({(T - W).length * 100:.1f} cm)")
                    if (T - W).length < 0.06:          # kleiner Rest: Hand bleibt am Unterarm
                        z = gl["ziel"]; z.location = W; z.keyframe_insert("location", frame=f)
                q1 = basis(E - S, v.cross(E - S) * gl["knick"])
                q2 = basis(W - E, v.cross(W - E) * gl["knick"])
                for o, loc, q in ((gl["oben"], S, q1), (gl["unten"], E, q2)):
                    o.location = loc; o.rotation_quaternion = q
                    o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f)

def halte(prop, hand_ziel, f0, f1, griff):
    """Requisite fuehrt (ihre Keys), Hand folgt waehrend f0..f1 mit festem Griff-Versatz (Matrix in Requisiten-Raum).
    Erzeugt pro Frame Keys fuer das Hand-Ziel."""
    sc = bpy.context.scene
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        M = prop.matrix_world @ griff
        hand_ziel.location = M.translation
        hand_ziel.rotation_quaternion = M.to_quaternion()
        hand_ziel.keyframe_insert("location", frame=f); hand_ziel.keyframe_insert("rotation_quaternion", frame=f)

def griff_matrix(pos, richtung, flaeche):
    return Matrix.Translation(Vector(pos)) @ basis(richtung, flaeche).to_matrix().to_4x4()

def glatt(objs, typ="BEZIER"):
    for o in objs:
        if o.animation_data and o.animation_data.action:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    if kp.interpolation != "CONSTANT": kp.interpolation = typ
