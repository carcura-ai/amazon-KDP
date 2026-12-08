"""Konzeptbild: Saug-Blas-Kopf mit Wechselspitzen (Carcura-Zubehör, Idee Dez 2026).

Einheit: 1 = 10 cm. Gerät liegt entlang +X (hinten Kupplung, vorn Spitze).
Gedruckt (anthrazit, Schichtlinien): Saughaube, Spitzen, Clips. Metall: Euro-Kupplung, Blasventil, Luftrohr.
Nur Konzept – keine echten Maße, Bild ist als Entwurf zu kennzeichnen.
"""
import math
import os
import random
import sys

import bpy
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import studio as st  # noqa: E402

A = st.args()
st.neue_szene(hintergrund=(0.006, 0.006, 0.007), frames=1)

AKZENT = st.hex_farbe("#E8F320")


# ---------- Materialien ----------

def druck_material(name, farbe, rauh=0.55):
    """Matter Kunststoff mit feinen Schichtlinien (FDM-Druck) als Bump."""
    m = st.material(name, base=farbe, roughness=rauh, specular=0.35)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 160.0
    wave.inputs["Distortion"].default_value = 0.4
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.002
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


DRUCK = druck_material("Druck_Anthrazit", (0.022, 0.023, 0.026))
DRUCK_AKZENT = druck_material("Druck_Akzent", AKZENT, rauh=0.45)
MESSING = st.material("Messing", base=(0.80, 0.55, 0.22), metallic=1.0, roughness=0.22)
ALU = st.material("Alu", base=(0.80, 0.81, 0.83), metallic=1.0, roughness=0.28)
GUMMI = st.material("Schlauch", base=(0.09, 0.10, 0.11), roughness=0.35)
_n = GUMMI.node_tree; _w = _n.nodes.new("ShaderNodeTexWave"); _w.bands_direction = "X"
_w.inputs["Scale"].default_value = 18.0; _b = _n.nodes.new("ShaderNodeBump"); _b.inputs["Strength"].default_value = 0.7
_tc = _n.nodes.new("ShaderNodeTexCoord"); _n.links.new(_tc.outputs["Object"], _w.inputs["Vector"])
_n.links.new(_w.outputs["Fac"], _b.inputs["Height"]); _n.links.new(_b.outputs["Normal"], _n.nodes["Principled BSDF"].inputs["Normal"])
BORSTE = st.material("Borste", base=(0.25, 0.25, 0.27), roughness=0.5)
BODEN = st.material("Boden", base=(0.035, 0.035, 0.038), roughness=0.7)


# ---------- Form-Bausteine ----------

def ring(w, h, n, x, zoff, k=48, y0=0.0):
    pts = []
    for i in range(k):
        t = 2 * math.pi * i / k
        c, s = math.cos(t), math.sin(t)
        y = w / 2 * math.copysign(abs(c) ** (2 / n), c)
        z = h / 2 * math.copysign(abs(s) ** (2 / n), s)
        pts.append((x, y + y0, z + zoff))
    return pts


def loft(name, stationen, dicke=0.022, mat=DRUCK, k=48):
    """stationen: [(x, breite, hoehe, superellipse-exponent, z-versatz)], Enden offen, Wand per Solidify."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ringe = [[bm.verts.new(p) for p in ring(w, h, n, x, z, k)] for x, w, h, n, z in stationen]
    for a, b in zip(ringe, ringe[1:]):
        for i in range(k):
            bm.faces.new((a[i], a[(i + 1) % k], b[(i + 1) % k], b[i]))
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    so = o.modifiers.new("Wand", "SOLIDIFY")
    so.thickness = dicke
    so.offset = -1
    sub = o.modifiers.new("Glatt", "SUBSURF")
    sub.levels = sub.render_levels = 2
    st.zuweisen(o, mat)
    st.glatt(o)
    return o


def rohr(name, punkte, r, mat):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(punkte) - 1)
    for bp, p in zip(sp.bezier_points, punkte):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(mat)
    return o


def zylinder(name, r, laenge, ort, mat, achse="X", v=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=laenge, vertices=v, location=ort)
    o = bpy.context.object
    o.name = name
    if achse == "X":
        o.rotation_euler = (0, math.radians(90), 0)
    bev = o.modifiers.new("Kante", "BEVEL")
    bev.width, bev.segments = min(r, laenge) * 0.12, 3
    st.zuweisen(o, mat)
    st.glatt(o)
    return o


def torus(name, R, r, ort, mat, rot=(0, math.radians(90), 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=ort,
                                     major_segments=64, minor_segments=12)
    o = bpy.context.object
    o.name = name
    o.rotation_euler = rot
    st.zuweisen(o, mat)
    st.glatt(o)
    return o


# ---------- Hauptgerät ----------
# Saughaube: hinten rund (Schlauchanschluss), vorn flach-oval (Spitzenaufnahme)
haube = loft("Saughaube", [
    (0.00, 0.40, 0.40, 2.0, 0.00),
    (0.40, 0.40, 0.40, 2.0, 0.00),
    (0.55, 0.46, 0.42, 2.2, 0.00),
    (0.85, 0.48, 0.36, 2.5, 0.00),
    (1.15, 0.50, 0.22, 2.9, -0.01),
    (1.42, 0.52, 0.17, 3.2, -0.015),
])
# Griffrippen am Schlauchanschluss
for i, x in enumerate((0.08, 0.18, 0.28)):
    torus(f"Rippe{i}", 0.205, 0.012, (x, 0, 0), DRUCK)
# Akzentring an der Spitzenaufnahme
akz = loft("Akzentring", [(1.36, 0.545, 0.195, 3.2, -0.015), (1.42, 0.545, 0.195, 3.2, -0.015)],
           dicke=0.02, mat=DRUCK_AKZENT)

# Montierte Spitze: flach für Sitzschienen, leicht nach unten gebogen
spitze = loft("Spitze_Flach", [
    (1.40, 0.56, 0.20, 3.2, -0.015),
    (1.55, 0.56, 0.20, 3.2, -0.015),
    (1.75, 0.50, 0.14, 3.4, -0.03),
    (2.20, 0.42, 0.07, 3.6, -0.06),
    (2.62, 0.38, 0.045, 3.8, -0.09),
])

# Schlauch (Sauger) nach hinten aus dem Bild
schlauch = rohr("Saugschlauch", [(0.10, 0, 0), (-0.5, 0.05, -0.02), (-1.3, 0.5, -0.06), (-2.4, 1.5, -0.06)], 0.155, GUMMI)


# Luftführung oben: Euro-Kupplung (Messing) -> Blasventil (Alu) -> Messingrohr in die Spitze
zylinder("Kupplung", 0.06, 0.26, (-0.62, 0, 0.33), MESSING)
for i, x in enumerate((-0.70, -0.64, -0.58)):
    torus(f"Kuppl_Rille{i}", 0.062, 0.008, (x, 0, 0.33), MESSING)
zylinder("Kuppl_Mutter", 0.075, 0.08, (-0.46, 0, 0.33), MESSING, v=6)
ventil = st.platte("Blasventil", 0.42, 0.18, 0.17, 0.25, radius=0.04)
ventil.location.x = -0.26
st.zuweisen(ventil, ALU)
hebel = rohr("Ventilhebel", [(-0.44, 0, 0.27), (-0.30, 0, 0.36), (0.02, 0, 0.47)], 0.022, ALU)
luft = rohr("Luftrohr", [(-0.05, 0, 0.335), (0.30, 0, 0.255), (0.85, 0, 0.215), (1.18, 0, 0.135), (1.55, 0, 0.02),
                         (2.45, 0, -0.07)], 0.024, MESSING)
zylinder("Durchfuehrung", 0.045, 0.06, (1.18, 0, 0.125), DRUCK_AKZENT, achse="Z")
# Gedruckte Clips halten das Luftrohr
for i, x in enumerate((0.30, 0.80)):
    z = 0.255 if i == 0 else 0.222
    c = torus(f"Clip{i}", 0.04, 0.014, (x, 0, z), DRUCK_AKZENT)
    zylinder(f"Clipfuss{i}", 0.03, 0.06, (x, 0, z - 0.05), DRUCK, achse="Z")

# ---------- Wechselspitzen (vorn auf dem Tisch) ----------
def ablegen(o, x, y, rot_z):
    o.location = (x, y, 0)
    o.rotation_euler = (0, 0, math.radians(rot_z))


tipps = []
# 1 Oval (Ecken, Fugen)
t1 = loft("Tipp_Oval", [(0, 0.56, 0.20, 3.2, 0), (0.15, 0.56, 0.20, 3.2, 0), (0.55, 0.34, 0.20, 2.2, 0),
                        (0.75, 0.28, 0.17, 2.0, 0)])
# 2 Lange Fugendüse
t2 = loft("Tipp_Fuge", [(0, 0.56, 0.20, 3.2, 0), (0.15, 0.56, 0.20, 3.2, 0), (0.45, 0.26, 0.10, 3.0, 0),
                        (1.35, 0.15, 0.05, 3.0, 0)])
# 3 Bürste (rund mit Borstenkranz)
t3 = loft("Tipp_Buerste", [(0, 0.56, 0.20, 3.2, 0), (0.15, 0.56, 0.20, 3.2, 0), (0.45, 0.40, 0.30, 2.0, 0),
                           (0.55, 0.40, 0.30, 2.0, 0)])
# 4 Lüftungsschlitz (sehr flach, breit)
t4 = loft("Tipp_Lueftung", [(0, 0.56, 0.20, 3.2, 0), (0.15, 0.56, 0.20, 3.2, 0), (0.45, 0.48, 0.07, 3.8, 0),
                            (0.80, 0.46, 0.035, 4.0, 0)])
for t in (t1, t2, t3, t4):
    ring_o = loft(t.name + "_Ring", [(0.0, 0.575, 0.215, 3.2, 0), (0.05, 0.575, 0.215, 3.2, 0)], dicke=0.02,
                  mat=DRUCK_AKZENT)
    ring_o.parent = t

# Borsten am Bürstentipp
random.seed(4)
for i in range(110):
    a = 2 * math.pi * i / 110
    for rr in (0.17, 0.14):
        y = math.cos(a) * rr * 0.98
        z = math.sin(a) * rr * 0.74
        bpy.ops.mesh.primitive_cylinder_add(radius=0.004, depth=0.24, vertices=5,
                                            location=(0.60 + random.uniform(-0.01, 0.01), y, z))
        b = bpy.context.object
        b.rotation_euler = (0, math.radians(90), 0)
        st.zuweisen(b, BORSTE)
        b.parent = t3

# Spitzen liegen flach auf dem Tisch (Oberkante Tisch z = -0.215)
TISCH = -0.215
for t, (x, y, rz) in zip((t1, t2, t3, t4), ((0.05, -1.15, 0), (-0.35, -2.05, 0), (1.25, -1.15, 0),
                                            (1.75, -2.00, 0))):
    t.location = (x, y, TISCH + 0.10)
    t.rotation_euler = (0, 0, math.radians(rz))

# Hauptgerät liegt auf: Haube unten bei z=-0.2 -> passt zu Tisch
# Boden (Hohlkehle)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, TISCH))
boden = bpy.context.object
st.zuweisen(boden, BODEN)

# ---------- Licht & Kamera ----------
st.flaechenlicht("Key", (-1.5, -3.5, 4.0), (0.8, -0.4, 0), 900, groesse=(3, 2))
st.flaechenlicht("Kante", (3.5, 3.0, 2.2), (0.8, 0, 0), 700, groesse=(1.2, 4), farbe=(0.85, 0.9, 1.0))
st.flaechenlicht("Fill", (4.5, -3.0, 1.0), (0.8, -0.5, 0), 150, groesse=(2, 2))
st.flaechenlicht("Akzent", (-2.0, 2.5, 1.0), (0.0, 0, 0.2), 25, groesse=(1, 1), farbe=AKZENT)

st.kamera((2.2, -6.2, 4.2), (0.95, -0.75, -0.15), brennweite=45)

st.rendern(A, aufloesung=1600, hoehe=1000, samples=96)
