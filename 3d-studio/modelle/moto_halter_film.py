"""Produktfilm Motorrad-Handyhalter „Klick“ (Konzept A). 9:16, 30 fps, 10 s. Teile = echte CAD-Daten aus
3d-druck/out/moto_halter/*.stl (vorher 3d-druck/modelle/moto_halter.py laufen lassen).

  1–50     Zusammenbau: Teile fliegen nacheinander an den Lenker (Explosionsansicht → Montage)
  60–118   Handy mit Puck kommt, Kegel zentriert, Riegel weicht aus und schnappt zurück („Klick“ bei ~112)
  130–195  Fahrt: Lenker vibriert stark, Handy dank TPU-Dämpfern deutlich ruhiger (überzeichnet)
  205–262  Daumen drückt die gelbe Lasche, Handy abheben, Riegel federt zurück
  262–300  Halten, Kamera schwenkt aus
Aufruf: BLENDER=/opt/blender-4.5.18-linux-x64/blender 3d-studio/render.sh moto_halter_film [--still N | --schritt 10]
"""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import bpy  # noqa: E402
from mathutils import Euler, Vector  # noqa: E402
import studio as st  # noqa: E402
import studio_auto as sa  # noqa: E402

a = st.args()
FPS, FRAMES = 30, 300
s = st.neue_szene(hintergrund=(0, 0, 0), frames=FRAMES, fps=FPS)
CAD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "3d-druck", "out", "moto_halter")
MM = 0.001

# Konstanten aus moto_halter.py (mm)
AUF_H, PUCK_H, Z_RIEGEL, HUB, R_L, DAEMPF_H, TEILKREIS = 15.0, 2.2, 10.0, 3.2, 11.1, 6.0, 34.0


def mat(name, farbe, rau=0.5, metall=0.0, coat=0.0, emiss=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*farbe, 1)
    p.inputs["Roughness"].default_value = rau
    p.inputs["Metallic"].default_value = metall
    p.inputs["Coat Weight"].default_value = coat
    if emiss:
        p.inputs["Emission Color"].default_value = (*farbe, 1)
        p.inputs["Emission Strength"].default_value = emiss
    return m


ASA = mat("ASA schwarz", (0.012, 0.012, 0.013), rau=0.55)
ASA_G = mat("ASA dunkelgrau", (0.03, 0.03, 0.032), rau=0.5)
GELB = mat("Lasche gelb", st.hex_farbe("#E8F320")[:3], rau=0.35)
TPU = mat("TPU", (0.02, 0.02, 0.02), rau=0.85)
ALU = mat("Lenker", (0.02, 0.02, 0.022), rau=0.25, metall=1.0)
RAHMEN = mat("Handyrahmen", (0.55, 0.56, 0.58), rau=0.22, metall=1.0)
GLAS = mat("Displayglas", (0.01, 0.015, 0.03), rau=0.03, coat=1.0, emiss=0.6)
HUELLE = mat("Hülle", (0.025, 0.025, 0.028), rau=0.6)

rig = bpy.data.objects.new("Rig", None)                      # alles hängt hier dran: Handy blickt schräg zur Kamera
bpy.context.collection.objects.link(rig)
rig.rotation_euler = (math.radians(62), 0, 0)


def leer(name, eltern=rig):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.parent = eltern
    return e


def stl(name, m, eltern, ort=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.wm.stl_import(filepath=os.path.join(CAD, f"{name}.stl"))
    o = bpy.context.selected_objects[0]
    o.name = name
    o.scale = (MM, MM, MM)
    o.data.materials.append(m)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    o.parent = eltern
    o.location = Vector(ort) * MM
    o.rotation_euler = rot
    return o


def key(o, f, loc=None, rot=None):
    if loc is not None:
        o.location = Vector(loc) * MM
        o.keyframe_insert("location", frame=f)
    if rot is not None:
        o.rotation_euler = rot
        o.keyframe_insert("rotation_euler", frame=f)


# ---------- Baugruppen ----------
lenker_g = leer("Lenker-Gruppe")                              # vibriert stark
halter_g = leer("Halter-Gruppe", lenker_g)                    # über die Dämpfer entkoppelt
handy_g = leer("Handy-Gruppe", halter_g)

bpy.ops.mesh.primitive_cylinder_add(radius=R_L * MM, depth=0.34, vertices=96, rotation=(0, math.radians(90), 0))
bar = bpy.context.object
bar.name = "Lenkerrohr"
bar.data.materials.append(ALU)
bpy.ops.object.shade_smooth()
bar.parent = lenker_g
bar.location = (0, 0, -(4 + 4 + R_L) * MM)

ku = stl("klemme_u", ASA, lenker_g)
ko = stl("klemme_o", ASA, lenker_g)
daempfer = [stl("daempfer", TPU, halter_g) for _ in range(4)]
auf = stl("aufnahme", ASA_G, halter_g)
riegel = stl("riegel", GELB, halter_g)
puck = stl("puck", ASA, handy_g, rot=(math.radians(180), 0, 0))

# Handy (75 × 160 × 8,5 mm) mit Hülle, Rückseite auf der Klebefläche des Pucks
bpy.ops.mesh.primitive_cube_add(size=1)
huelle = bpy.context.object
huelle.name = "Hülle"
huelle.scale = (0.0785, 0.1635, 0.0105)
huelle.data.materials.append(HUELLE)
bev = huelle.modifiers.new("Rund", "BEVEL")
bev.width, bev.segments = 0.0045, 6
huelle.parent = handy_g
bpy.ops.mesh.primitive_cube_add(size=1)
glas = bpy.context.object
glas.name = "Display"
glas.scale = (0.0735, 0.1585, 0.0015)
glas.data.materials.append(GLAS)
gb = glas.modifiers.new("Rund", "BEVEL")
gb.width, gb.segments = 0.004, 6
glas.parent = handy_g
for o in (huelle, glas):
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth()

# Endlagen (mm, im Rig)
L_KU, L_KO = (0, 0, -(4 + 4 + R_L)), (0, 0, -4)
L_D = [(TEILKREIS / 2 * math.cos(math.radians(45 + 90 * i)), TEILKREIS / 2 * math.sin(math.radians(45 + 90 * i)), -DAEMPF_H)
       for i in range(4)]
P_PUCK = AUF_H + PUCK_H                                       # Klebefläche des Pucks in Endlage
huelle.location = (0, 0, (P_PUCK + 5.25) * MM)
glas.location = (0, 0, (P_PUCK + 10.5) * MM)
puck.location = (0, 0, P_PUCK * MM)

# ---------- 1–50: Zusammenbau ----------
for o, end, von, f0 in ((ku, L_KU, (0, 0, -95), 4), (ko, L_KO, (0, 0, 70), 10), (auf, (0, 0, 0), (0, 0, 120), 22),
                        (riegel, (0, 0, Z_RIEGEL), (90, 0, Z_RIEGEL + 120), 30)):
    key(o, 1, loc=von)
    key(o, f0, loc=von)
    key(o, f0 + 16, loc=end)
for i, (dmp, end) in enumerate(zip(daempfer, L_D)):
    key(dmp, 1, loc=(end[0] * 2.4, end[1] * 2.4, 60))
    key(dmp, 14 + i * 2, loc=(end[0] * 2.4, end[1] * 2.4, 60))
    key(dmp, 30 + i * 2, loc=end)

# ---------- 60–118: Handy klickt ein ----------
KLICK = 112
for f, h in ((1, 170), (60, 170), (100, 14), (106, 4.0), (KLICK, 0), (116, -0.4), (120, 0)):
    key(handy_g, f, loc=(0, 0, h))
for f, x in ((1, 0), (104, 0), (108, -HUB), (KLICK - 1, -HUB), (KLICK + 1, 0)):   # Kopf schiebt den Riegel weg, er schnappt zurück
    key(riegel, f, loc=(x, 0, Z_RIEGEL)) if f > 50 else None

# ---------- 130–195: Vibration (Lenker stark, Handy ruhig) ----------
key(lenker_g, 128, loc=(0, 0, 0))
for f in range(130, 196):
    t = f / FPS
    amp = 1.6 * math.sin(math.pi * (f - 130) / 65)            # an- und abschwellen
    key(lenker_g, f, loc=(0, amp * math.sin(t * 61), amp * math.sin(t * 47 + 1)))
    key(halter_g, f, loc=(0, -amp * 0.86 * math.sin(t * 61 - 0.3), -amp * 0.86 * math.sin(t * 47 + 0.7)))
key(lenker_g, 197, loc=(0, 0, 0))
key(halter_g, 197, loc=(0, 0, 0))

# ---------- 205–262: Lösen ----------
for f, x in ((205, 0), (213, -HUB), (236, -HUB), (244, 0)):
    key(riegel, f, loc=(x, 0, Z_RIEGEL))
for f, h in ((216, 0), (222, 6), (250, 120), (FRAMES, 120)):
    key(handy_g, f, loc=(0, 0, h))

for o in bpy.data.objects:
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "BEZIER"
                k.easing = "EASE_IN_OUT"
for fc in riegel.animation_data.action.fcurves:                # Zurückschnappen hart
    for k in fc.keyframe_points:
        if int(k.co.x) in (KLICK + 1, 244):
            k.interpolation = "LINEAR"

# ---------- Licht ----------
sa.hdri_welt(staerke=0.25, drehung=120)
st.flaechenlicht("Key", (0.45, -0.35, 0.4), (0, 0, 0), 12, groesse=(0.4, 0.4))
st.flaechenlicht("Kante", (-0.35, 0.3, 0.25), (0, 0, 0), 9, groesse=(0.6, 0.08))
st.flaechenlicht("Gelb-Akzent", (0.3, 0.35, -0.12), (0, 0, 0), 0.8, groesse=(0.2, 0.2), farbe=(0.95, 0.97, 0.35))

# ---------- Kamera: schräg von vorn-seitlich, langsamer Schwenk ----------
ziel = Vector((0, -0.02, 0.03))
kam = st.kamera((0.3, -0.4, 0.12), ziel, brennweite=50)
for f, w, r, h in ((1, 58, 0.42, 0.12), (120, 66, 0.40, 0.10), (200, 72, 0.38, 0.09), (FRAMES, 84, 0.44, 0.12)):
    wr = math.radians(w)
    kam.location = (r * math.sin(wr), -r * math.cos(wr), h)
    st.richte_aus(kam, ziel)
    kam.keyframe_insert("location", frame=f)
    kam.keyframe_insert("rotation_euler", frame=f)
st.weich(kam)
kam.data.dof.use_dof = True
kam.data.dof.focus_distance = 0.42
kam.data.dof.aperture_fstop = 5.6

s.view_settings.look = "AgX - Medium High Contrast"
st.rendern(a, aufloesung=720, samples=32, hoehe=1280, entrauschen=True)
