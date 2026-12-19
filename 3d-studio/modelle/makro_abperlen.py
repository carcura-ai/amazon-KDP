"""Makro „Abperlen“: Kamera knapp über schwarzem Lack mit Keramik, Wasserperlen, Lichtstreifen wandert durch die
Spiegelung, dann rollen die Perlen nacheinander auf die Kamera zu ab und lassen spiegelnden Lack zurück. 9:16, 30 fps, 6 s.

Test für die neue Qualitätsstufe (19.12.2026): offizielles Blender 4.5 LTS mit OpenImageDenoise
(BLENDER=/opt/blender-4.5.18-linux-x64/blender), echtes Studio-HDRI (Poly Haven, CC0), Tiefenschärfe wie ein Makro-Objektiv.
Vereinfachte Darstellung, keine Herstellerangaben im Bild.
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import bpy  # noqa: E402
import studio as st  # noqa: E402
import studio_auto as sa  # noqa: E402

a = st.args()
FPS, FRAMES = 30, 180
s = st.neue_szene(hintergrund=(0, 0, 0), frames=FRAMES, fps=FPS)
random.seed(7)

NEIG = -math.tan(math.radians(7))  # Lack fällt von der Kamera weg ab → Perlen rollen ins Bild hinein weg, Spiegelung der Softbox am Horizont
WOELB = 0.35                       # Wölbung quer (Kotflügel-Kante), z = -WOELB * x²


def hoehe(x, y):
    return -WOELB * x * x + NEIG * y


# ---------- Lackfläche ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=240, size=1)
lack = bpy.context.object
lack.name = "Lack"
lack.scale = (1.2, 3.0, 1)
bpy.ops.object.transform_apply(scale=True)
lack.location.y = 1.2
bpy.ops.object.transform_apply(location=True)
for v in lack.data.vertices:
    v.co.z = hoehe(v.co.x, v.co.y)
bpy.ops.object.shade_smooth()

m = bpy.data.materials.new("Schwarzlack")
m.use_nodes = True
nt = m.node_tree
p = nt.nodes["Principled BSDF"]
p.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1)
p.inputs["Roughness"].default_value = 0.5
p.inputs["Specular IOR Level"].default_value = 0.1   # Schwarzlack: Glanz nur aus dem Klarlack, sonst grauer Schleier
p.inputs["Coat Weight"].default_value = 1.0
p.inputs["Coat Roughness"].default_value = 0.012
p.inputs["Coat IOR"].default_value = 1.5
# Orangenhaut: ganz feine Unebenheit nur in der Klarlackschicht – macht die Spiegelung „echt“ statt CGI-glatt
tc = nt.nodes.new("ShaderNodeTexCoord")
rau = nt.nodes.new("ShaderNodeTexNoise")
rau.inputs["Scale"].default_value = 900
rau.inputs["Detail"].default_value = 2
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.012
bump.inputs["Distance"].default_value = 0.0004
nt.links.new(tc.outputs["Object"], rau.inputs["Vector"])
nt.links.new(rau.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], p.inputs["Coat Normal"])
# Metallic-Flakes im Basislack: winzige Funken, nur im Lichtstreifen sichtbar
flake = nt.nodes.new("ShaderNodeTexVoronoi")
flake.inputs["Scale"].default_value = 2600
fb = nt.nodes.new("ShaderNodeBump")
fb.inputs["Strength"].default_value = 0.15
nt.links.new(tc.outputs["Object"], flake.inputs["Vector"])
nt.links.new(flake.outputs["Distance"], fb.inputs["Height"])
nt.links.new(fb.outputs["Normal"], p.inputs["Normal"])
lack.data.materials.append(m)

# ---------- Wasserperlen (Keramik: rund, hoher Kontaktwinkel) ----------
wasser = bpy.data.materials.new("Wasser")
wasser.use_nodes = True
wp = wasser.node_tree.nodes["Principled BSDF"]
wp.inputs["Transmission Weight"].default_value = 1.0
wp.inputs["IOR"].default_value = 1.333
wp.inputs["Roughness"].default_value = 0.0
wp.inputs["Base Color"].default_value = (1, 1, 1, 1)

perlen = []
for _ in range(220):
    x = random.uniform(-0.075, 0.075)
    y = random.uniform(0.0, 0.32)
    r = random.choice([random.uniform(0.002, 0.004)] * 3 + [random.uniform(0.005, 0.009)])
    if any((x - q[0]) ** 2 + (y - q[1]) ** 2 < (r + q[2] + 0.0015) ** 2 for q in perlen):
        continue
    perlen.append((x, y, r))

for i, (x, y, r) in enumerate(perlen):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=r)
    o = bpy.context.object
    o.scale.z = 0.86
    bpy.ops.object.shade_smooth()
    o.data.materials.append(wasser)
    z0 = hoehe(x, y) + r * 0.86 * 0.82          # Kugel leicht „eingesunken“ = Kontaktfläche
    o.location = (x, y, z0)
    # Abrollen: nur die größeren Perlen und ein Teil der kleinen, gestaffelt, beschleunigt (Schwerkraft)
    if r > 0.0045 or random.random() < 0.35:
        start = int(random.uniform(52, 128) + (0.55 - y) * 40)
        o.keyframe_insert("location", frame=start)
        weg = 0.0
        for f in range(start + 1, FRAMES + 1, 2):
            t = (f - start) / FPS
            weg = 0.5 * 0.9 * t * t
            ny = y + weg
            o.location = (x + 0.004 * math.sin(t * 3 + i), ny, hoehe(x, ny) + r * 0.86 * 0.82)
            o.keyframe_insert("location", frame=f)
            if weg > 1.0:
                break

# ---------- Licht ----------
sa.hdri_welt(staerke=0.08, drehung=40)
bpy.ops.mesh.primitive_plane_add(size=1)
streifen = bpy.context.object
streifen.name = "Lichtstreifen"
streifen.scale = (2.4, 0.045, 1)
streifen.rotation_euler.x = math.radians(180)        # leuchtet nach unten
em = bpy.data.materials.new("Streifen")
em.use_nodes = True
en = em.node_tree
en.nodes.remove(en.nodes["Principled BSDF"])
e = en.nodes.new("ShaderNodeEmission")
e.inputs["Strength"].default_value = 60
e.inputs["Color"].default_value = (1.0, 0.97, 0.88, 1)   # leicht warm
en.links.new(e.outputs["Emission"], en.nodes["Material Output"].inputs["Surface"])
streifen.data.materials.append(em)
streifen.visible_camera = False
for f, y in ((1, -0.35), (110, 1.4)):                # wandert einmal durch die Spiegelung
    streifen.location = (0, y, 0.55)
    streifen.keyframe_insert("location", frame=f)
# Softbox weit hinten, flach: spiegelt sich im streifenden Blick als weicher Verlauf am Horizont
hinten = st.flaechenlicht("Hinten", (0, 2.4, -0.12), (0, -0.2, 0), 18, groesse=(3.0, 0.05))

# ---------- Kamera: Makro, langsame Fahrt nach vorn, Schärfe zieht von nah nach fern ----------
kam = st.kamera((0, -0.68, 0.28), (0, 0.12, hoehe(0, 0.12)), brennweite=135)   # 20° von oben, Bildbreite ≈ 12 cm
kam.data.dof.use_dof = True
kam.data.dof.aperture_fstop = 14.0
fokus = bpy.data.objects.new("Fokus", None)
bpy.context.collection.objects.link(fokus)
kam.data.dof.focus_object = fokus
for f, ky, fy in ((1, -0.68, 0.07), (90, -0.65, 0.12), (FRAMES, -0.62, 0.2)):
    kam.location = (0, ky, 0.28 + NEIG * (ky + 0.68))
    kam.keyframe_insert("location", frame=f)
    fokus.location = (0, fy, hoehe(0, fy))
    fokus.keyframe_insert("location", frame=f)
for o in (kam, fokus, streifen):
    for fc in o.animation_data.action.fcurves:
        for k in fc.keyframe_points:
            k.interpolation = "BEZIER"
            k.easing = "EASE_IN_OUT"

# ---------- Rendern: 9:16, OpenImageDenoise ----------
s.view_settings.look = "AgX - Punchy"
st.rendern(a, aufloesung=720, samples=48, hoehe=1280, entrauschen=True)   # 720p: ~35 s je Bild auf 4 CPU-Kernen
