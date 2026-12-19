"""Färbt ein graues, untexturiertes Automodell (ein Material, keine UVs) nach Geometrie ein.
Gemessen am vom Nutzer gelieferten Modell (Länge entlang Y, Front bei -Y, Boden z=-0.53, Räder bei y=-0.88/+1.25, z=-0.205).
Klassen: Lack, Glas, Reifen, Felge, Carbon/Schwarz. Koordinaten im Modellraum (vor eigener Skalierung/Drehung)."""
import bpy, math

RAD_Y = (-0.884, 1.252)
RAD_Z = -0.205
R_REIFEN = 0.335
R_FELGE = 0.245

def _mat(name, farbe, rau, metall=0.0, coat=0.0, transm=0.0, flakes=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*farbe, 1); b.inputs["Roughness"].default_value = rau
    b.inputs["Metallic"].default_value = metall; b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.02; b.inputs["Transmission Weight"].default_value = transm
    if flakes:
        no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 3000
        bu = nt.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = 0.05
        nt.links.new(no.outputs["Fac"], bu.inputs["Height"]); nt.links.new(bu.outputs["Normal"], b.inputs["Normal"])
    return m

def klasse(c, n):
    x, y, z = c
    # Räder
    for ya in RAD_Y:
        d = math.hypot(y - ya, z - RAD_Z)
        if d < R_REIFEN + 0.01 and abs(x) > 0.60:
            return 3 if d < R_FELGE else 2
    # Heckflügel, Schweller/Splitter, Diffusor, Front-Lufteinlass
    if z > 0.30 and y > 1.35: return 4
    if z < -0.44: return 4
    if y > 1.75 and z < -0.18: return 4
    if y < -1.55 and z < -0.12 and n[1] < -0.4: return 4
    # Glas: Seitenfenster und Windschutzscheibe im Kabinenbereich
    if -0.80 < y < 0.70 and z > 0.12:
        if abs(n[0]) > 0.55 and 0.19 < z < 0.44 and abs(x) < 0.80: return 1   # Seitenscheiben (eingezogen, über der Gürtellinie)
        if n[1] < -0.25 and n[2] > 0.25 and y < -0.05: return 1      # Windschutzscheibe
    return 0

def faerbe(objekte, wurzel, lackfarbe=(0.50, 0.012, 0.015)):
    mats = [_mat("Lack", lackfarbe, 0.30, metall=0.5, coat=1.0, flakes=True),
            _mat("Glas", (0.005, 0.006, 0.007), 0.02, coat=1.0),
            _mat("Reifen", (0.016, 0.016, 0.016), 0.8),
            _mat("Felge", (0.09, 0.09, 0.10), 0.28, metall=1.0, coat=0.4),
            _mat("Carbon", (0.012, 0.012, 0.013), 0.35, coat=0.7)]
    inv = wurzel.matrix_world.inverted()
    zaehler = [0] * 5
    for o in objekte:
        me = o.data
        me.materials.clear()
        for m in mats: me.materials.append(m)
        mw = inv @ o.matrix_world
        rot = mw.to_3x3()
        for p in me.polygons:
            c = mw @ p.center
            n = (rot @ p.normal).normalized()
            k = klasse(c, n); p.material_index = k; zaehler[k] += 1
        for p in me.polygons: p.use_smooth = True
    return zaehler
