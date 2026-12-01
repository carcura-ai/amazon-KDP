"""UNLOOPD Folge 1 „The Spare Key" – kompletter Szenenaufbau, Schauspiel, Kameras, Render.
Aufruf (aus produktion/):
  blender -b --factory-startup --python blender/folge01.py -- --ton out/ton --out out/f01 [--still F] [--proz 50] [--nur-blend]
Ergebnis: out/f01/UNLOOPD_F01_The_Spare_Key.blend, out/f01/frames/####.png, out/f01/plan.json (Ton-Ereignisse, Schnitte)."""
import bpy, sys, os, json, math, argparse
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import unl
from unl import sec, mat, box, ico, cyl, torus, empty, key, Figur, basis, halte, griff_matrix, backe_ik

ap = argparse.ArgumentParser()
ap.add_argument("--ton", default="out/ton"); ap.add_argument("--out", default="out/f01")
ap.add_argument("--still", type=int, nargs="*"); ap.add_argument("--proz", type=int, default=100)
ap.add_argument("--nur-blend", action="store_true"); ap.add_argument("--engine", default="EEVEE")
ap.add_argument("--samples", type=int, default=32); ap.add_argument("--frames", default=None)
A = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
os.makedirs(A.out, exist_ok=True)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
UP = Vector((0, 0, 1))

# =============================================================== Zeitplan (Sekunden)
ZEILEN = {z["id"]: z for z in json.load(open(os.path.join(A.ton, "zeilen.json"), encoding="utf-8"))}
START = {"D1": 1.15, "G1": 3.25, "D2": 7.25, "G2": 12.0, "D3": 17.5, "G3": 24.0}
SCHNAUF = 25.9
SCHNITTE = [0.0, 5.0, 9.6, 14.8, 20.0, 27.6]          # S1..S5, Ende
ENDE = SCHNITTE[-1]
for i, (k, t) in enumerate(sorted(START.items(), key=lambda x: x[1])):
    pass
ordnung = sorted(START, key=START.get)
for a_, b_ in zip(ordnung, ordnung[1:]):
    assert START[a_] + ZEILEN[a_]["dauer"] + 0.15 < START[b_], f"Zeilen ueberlappen: {a_}/{b_}"
sc.render.fps = unl.FPS; sc.frame_start = 1; sc.frame_end = sec(ENDE) - 1
F = sec
ton_ereignisse = []

# =============================================================== Set: Werkstatthof, Auto
asphalt = mat("asphalt", (0.16, 0.16, 0.165), 0.9)
m = asphalt.node_tree; n = m.nodes
tex = n.new("ShaderNodeTexNoise"); tex.inputs["Scale"].default_value = 6.0
ramp = n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = (0.11, 0.11, 0.115, 1)
ramp.color_ramp.elements[1].color = (0.22, 0.22, 0.225, 1)
m.links.new(tex.outputs["Fac"], ramp.inputs["Fac"]); m.links.new(ramp.outputs["Color"], n["Principled BSDF"].inputs["Base Color"])
box("boden", (40, 40, 0.02), (0, 0, -0.01), asphalt)
putz = mat("putz", (0.62, 0.60, 0.55), 0.9)
box("halle_wand", (14, 0.3, 4.2), (0, 6.8, 2.1), putz)
box("halle_wand_r", (0.3, 10, 4.2), (6.5, 2.0, 2.1), putz)
tor = mat("rolltor", (0.30, 0.33, 0.36), 0.6, 0.3)
for i in range(9):
    box(f"tor_{i}", (3.2, 0.06, 0.30), (-1.2, 6.62, 0.2 + i * 0.32), tor, bevel=0.01)
box("tor_rahmen", (3.5, 0.1, 0.12), (-1.2, 6.6, 3.1), mat("rahmen", (0.2, 0.2, 0.2), 0.5))
fenster = mat("fenster", (0.10, 0.14, 0.18), 0.1, 0.0)
box("fenster", (1.6, 0.05, 1.0), (2.6, 6.63, 2.0), fenster)
box("fenster_bank", (1.7, 0.12, 0.05), (2.6, 6.6, 1.47), putz)
reifen = mat("reifen", (0.03, 0.03, 0.03), 0.8)
for i in range(4):
    torus(f"reifenstapel{i}", 0.30, 0.11, (3.8, 5.6, 0.11 + i * 0.21), reifen, n1=14, n2=6)
cyl("fass", 0.29, 0.29, (5.3, 4.2, 0), (5.3, 4.2, 0.88), mat("fass_blau", (0.08, 0.20, 0.45), 0.5, 0.2), n=12)
box("palette", (1.2, 0.8, 0.14), (-3.4, 5.4, 0.07), mat("holz", (0.45, 0.33, 0.20), 0.85))
box("werkbank", (1.8, 0.6, 0.06), (-4.6, 3.0, 0.92), mat("holz", (0.45, 0.33, 0.20), 0.85))
for x in (-5.4, -3.8):
    box(f"werkbank_bein{x}", (0.06, 0.5, 0.9), (x, 3.0, 0.45), mat("rahmen", (0.2, 0.2, 0.2), 0.5))
zaun = mat("zaun", (0.35, 0.37, 0.36), 0.5, 0.6)
for i in range(13):
    cyl(f"zaunpfahl{i}", 0.025, 0.025, (-6.5, -6 + i, 0), (-6.5, -6 + i, 1.9), zaun, n=6)
box("zaun_oben", (0.04, 13, 0.04), (-6.5, 0, 1.85), zaun)
box("zaun_mitte", (0.03, 13, 0.03), (-6.5, 0, 0.95), zaun)

# Auto (Schraegheck, Heck zur Kamera bei y = 0, Front Richtung +y)
lack = mat("lack_auto", (0.22, 0.30, 0.33), 0.35, 0.25)
glas = mat("autoglas", (0.05, 0.07, 0.08), 0.05, 0.0)
innen = mat("innenraum", (0.10, 0.10, 0.11), 0.85)
plastik = mat("plastik", (0.06, 0.06, 0.065), 0.7)
CW = 0.86                                    # halbe Breite
box("auto_boden", (2 * CW - 0.1, 3.6, 0.10), (0, 1.85, 0.56), innen)
for sx in (-1, 1):
    box(f"auto_seite{sx}", (0.08, 3.9, 0.70), (sx * (CW - 0.04), 1.95, 0.60), lack, bevel=0.03)
    box(f"auto_schweller{sx}", (0.10, 3.4, 0.12), (sx * (CW - 0.03), 1.95, 0.25), plastik)
    box(f"auto_cpfosten{sx}", (0.08, 0.50, 0.56), (sx * (CW - 0.07), 0.60, 1.20), lack, bevel=0.02)
    box(f"auto_scheibe{sx}", (0.06, 1.70, 0.46), (sx * (CW - 0.09), 1.78, 1.20), glas)
    box(f"auto_rueckl{sx}", (0.07, 0.05, 0.42), (sx * (CW - 0.05), 0.05, 1.05), mat("ruecklicht", (0.55, 0.04, 0.03), 0.25, 0, 0.3))
    for y in (0.75, 3.15):
        torus(f"rad{sx}_{y}", 0.25, 0.09, (sx * (CW - 0.05), y, 0.31), reifen, rot=(0, math.radians(90), 0), n1=16, n2=6)
        cyl(f"felge{sx}_{y}", 0.17, 0.17, (sx * (CW - 0.09), y, 0.31), (sx * (CW + 0.0), y, 0.31), mat("felge", (0.55, 0.56, 0.58), 0.3, 0.8), n=10)
box("auto_dach", (2 * CW - 0.12, 2.30, 0.06), (0, 1.51, 1.47), lack, bevel=0.02)
box("auto_motorhaube", (2 * CW - 0.05, 1.1, 0.12), (0, 3.4, 0.94), lack, bevel=0.03)
box("auto_frontscheibe", (2 * CW - 0.2, 0.06, 0.60), (0, 2.75, 1.17), glas).rotation_euler = (math.radians(-35), 0, 0)
box("auto_heckschuerze", (2 * CW, 0.12, 0.40), (0, -0.01, 0.43), lack, bevel=0.03)
box("auto_stossfaenger", (2 * CW + 0.04, 0.16, 0.14), (0, -0.04, 0.30), plastik, bevel=0.02)
box("auto_ladekante", (2 * CW - 0.1, 0.10, 0.04), (0, 0.02, 0.62), mat("ladekante", (0.12, 0.12, 0.13), 0.6))
box("kennzeichen", (0.50, 0.01, 0.11), (0, -0.125, 0.34), mat("kennz", (0.85, 0.85, 0.82), 0.5))
for sx in (-1, 1):
    box(f"vordersitz{sx}", (0.50, 0.14, 0.62), (sx * 0.40, 2.10, 0.95), innen, bevel=0.04)
    box(f"kopfstuetze{sx}", (0.26, 0.10, 0.16), (sx * 0.40, 2.12, 1.35), innen, bevel=0.03)
# Heckklappe offen (Scharnier am Dachende)
klappe = empty("klappe_scharnier", (0, 0.36, 1.48)); klappe.rotation_mode = "XYZ"
klappe.rotation_euler = (math.radians(-124), 0, 0)
box("klappe_blech", (2 * CW - 0.1, 0.06, 0.95), (0, 0, -0.475), lack, klappe, bevel=0.02)
box("klappe_scheibe", (2 * CW - 0.35, 0.02, 0.45), (0, -0.035, -0.32), glas, klappe)
# Schlafplatz: Matratze, Kissen am Kopfende (Heck), gefaltete Decke, Weste
matratze = mat("matratze", (0.72, 0.72, 0.70), 0.9)
box("matratze", (2 * CW - 0.22, 1.95, 0.10), (0, 1.06, 0.67), matratze, bevel=0.03)
box("kissen", (0.42, 0.30, 0.10), (-0.52, 0.34, 0.76), mat("kissen", (0.80, 0.82, 0.86), 0.9), bevel=0.04)
for i in range(3):
    box(f"decke{i}", (0.62, 0.42, 0.045), (0.25, 1.75, 0.785 + i * 0.045),
        mat("decke", (0.22, 0.30, 0.42), 0.95), bevel=0.012); bpy.data.objects[f"decke{i}"].location.z -= 0.04
box("weste", (0.40, 0.34, 0.03), (-0.30, 1.20, 0.735), mat("weste_rot", (0.62, 0.08, 0.06), 0.85), bevel=0.01)
box("weste_streifen", (0.40, 0.04, 0.032), (-0.30, 1.12, 0.736), mat("reflex", (0.85, 0.85, 0.6), 0.4))
MATR = 0.72                                   # Oberkante Matratze

# =============================================================== Requisiten
pappe = mat("becher", (0.92, 0.91, 0.88), 0.6)
huelse = mat("huelse", (0.45, 0.30, 0.18), 0.8)
deckel = mat("deckel", (0.12, 0.12, 0.12), 0.5)
def becher(name):
    e = empty(name, (0, 0, 0), size=0.06)
    cyl(f"{name}_k", 0.034, 0.044, (0, 0, 0), (0, 0, 0.13), pappe, e, n=10)
    cyl(f"{name}_h", 0.040, 0.0435, (0, 0, 0.04), (0, 0, 0.095), huelse, e, n=10)
    cyl(f"{name}_d", 0.046, 0.044, (0, 0, 0.13), (0, 0, 0.145), deckel, e, n=10)
    return e
becher_dad, becher_glitch = becher("becher_dad"), becher("becher_glitch")
schluessel = empty("schluessel", (0, 0, 0), size=0.03)
metall = mat("schluessel", (0.80, 0.70, 0.35), 0.2, 1.0)
box("schl_bart", (0.055, 0.012, 0.004), (0.025, 0, 0.002), metall, schluessel)
cyl("schl_kopf", 0.016, 0.016, (-0.018, 0, 0), (-0.018, 0, 0.005), metall, schluessel, n=8)
torus("schl_ring", 0.018, 0.0025, (0, 0, 0), metall, rot=(math.radians(90), 0, 0), n1=12, n2=4)
ring = bpy.data.objects["schl_ring"]; ring.parent = schluessel; ring.location = (-0.045, 0, 0.004)
schuh_l = empty("schuh_links", (0.20, 0.36, MATR), size=0.05)
box("schuh_l_body", (0.11, 0.28, 0.10), (0, 0, 0.05), bpy.data.materials["arbeitsschuh"] if "arbeitsschuh" in bpy.data.materials else mat("arbeitsschuh", (0.05, 0.05, 0.055), 0.45), schuh_l, bevel=0.025)
schuh_l.rotation_mode = "XYZ"; schuh_l.rotation_euler = (0, 0, math.radians(-15))

# =============================================================== Figuren
glitch = Figur("glitch", "glitch")
dad = Figur("dad", "dad")
for fig in (glitch, dad):
    fig.root.rotation_mode = "XYZ"

def fuss_q(gier):   # Fuss flach, Spitze in Richtung gier (Grad, 0 = -Y)
    a = math.radians(gier); return (Vector((0, 0, -1)), Vector((math.cos(a), math.sin(a), 0)))

f0, fE = 1, sec(ENDE)
# --- Glitch sitzt auf der Matratzenkante, rechter Fuss (mit Schuh) ueber dem linken Knie
G_HIP = Vector((0.04, 0.07, 0.82))
glitch.setze(f0, pos=G_HIP, gier=0)
glitch.ziel("beinL", f0, (0.15, -0.30, 0.09), *fuss_q(5))
glitch.ziel("beinR", f0, (0.06, -0.29, 0.63), Vector((0, 0, -1)), Vector((0.25, 0.97, 0)))
glitch.glied["beinR"]["pol"].location = (-0.80, -0.30, 0.30)
glitch.glied["beinL"]["pol"].location = (0.12, -0.80, -0.30)

# --- Dad steht rechts von Glitch (Kameraseite links), schaut zu ihm
D_HIP = Vector((-0.64, -0.40, 0.96))
_d = (G_HIP + Vector((0, -0.05, 0)) - D_HIP); _d.z = 0; _d.normalize()
D_GIER = math.degrees(math.atan2(_d.x, -_d.y))
d_vor = _d.copy(); a = math.radians(D_GIER)
d_links = Vector((math.cos(a), math.sin(a), 0)); d_rechts = -d_links
dad.setze(f0, pos=D_HIP, gier=D_GIER)
for s, off in (("L", 0.11), ("R", -0.11)):
    dad.ziel(f"bein{s}", f0, D_HIP + d_links * off + Vector((0, 0, -0.87)), *fuss_q(D_GIER))
def dad_hoehe(f, dz):
    dad.setze(f, pos=D_HIP + Vector((0, 0, dz)))

def welt(fig, lokal, f=None):
    if f: sc.frame_set(f)
    return fig.root.matrix_world @ Vector(lokal)

def hand_becher(c, d, seite=1):
    """Hand-Ziel fuer Becher-Griff von der Seite. c = Griffpunkt am Becher, d = Richtung Hand->Becher."""
    d = Vector(d); d.z = 0; d.normalize(); fing = d.cross(UP).normalized() * seite
    return c - d * 0.059 - fing * 0.055, fing, d

def griff_aus_welt(prop, f, hand_pos, richtung, flaeche):
    sc.frame_set(f)
    H = Matrix.Translation(hand_pos) @ basis(richtung, flaeche).to_matrix().to_4x4()
    return prop.matrix_world.inverted() @ H

def prop_key(p, f, pos, gier=0.0):
    p.rotation_mode = "XYZ"; key(p, f, loc=pos, rot=(0, 0, math.radians(gier)))

def becher_halten(fig, seite, prop, fa, fb, d, fing_seite):
    sc.frame_set(fa)
    c = prop.matrix_world.translation + Vector((0, 0, 0.07))
    hp, fing, fl = hand_becher(c, d, fing_seite)
    g = griff_aus_welt(prop, fa, hp, fing, fl)
    halte(prop, fig.glied[seite]["ziel"], fa, fb, g)
    return g

# =============================================================== Requisiten-Pfade
EDGE = 0.64
schuh_l.location = (-0.38, 0.16, MATR); schuh_l.rotation_euler = (0, 0, math.radians(80))
BD_AB = Vector((-0.64, 0.03, EDGE))
SCHL_AB = Vector((-0.34, 0.02, EDGE + 0.002))
SCHL_GESCHOBEN = Vector((-0.50, -0.01, EDGE + 0.002))
UEBERGABE = Vector((-0.22, -0.40, 0.96))
sc.frame_set(f0)
# Dads Becher: rechte Hand -> Ladekante
prop_key(becher_dad, f0, welt(dad, (-0.25, -0.20, -0.04)), D_GIER)
prop_key(becher_dad, F(0.35), welt(dad, (-0.25, -0.22, -0.02)), D_GIER)
prop_key(becher_dad, F(0.95), BD_AB + Vector((0, -0.03, 0.05)), D_GIER - 20)
prop_key(becher_dad, F(1.15), BD_AB, D_GIER - 20)
ton_ereignisse.append({"typ": "becher_ab", "t": 1.15})
# Glitchs Becher: Dads linke Hand -> hinhalten (S4) -> Uebergabe (S5)
GB_HALT = welt(dad, (0.24, -0.22, -0.04))
prop_key(becher_glitch, f0, GB_HALT, 0)
prop_key(becher_glitch, F(16.4), GB_HALT, 0)
prop_key(becher_glitch, F(17.3), UEBERGABE + Vector((-0.04, 0.0, 0.04)), 0)
prop_key(becher_glitch, F(20.3), UEBERGABE + Vector((-0.04, 0.0, 0.04)), 0)
prop_key(becher_glitch, F(21.1), UEBERGABE, 0)
prop_key(becher_glitch, F(21.9), Vector((0.10, -0.38, 0.88)), 0)
prop_key(becher_glitch, F(ENDE), Vector((0.11, -0.38, 0.88)), 0)
# Schluessel: rechte Jackentasche -> neben den Schuh -> Glitch schiebt -> Dad nimmt
TASCHE = welt(dad, (-0.11, -0.17, 0.10))
prop_key(schluessel, f0, TASCHE, D_GIER)
prop_key(schluessel, F(5.75), TASCHE, D_GIER)
prop_key(schluessel, F(6.1), TASCHE + Vector((0, 0, 0.12)) + d_vor * 0.08, D_GIER + 30)
prop_key(schluessel, F(6.65), SCHL_AB + Vector((0, 0, 0.05)), 100)
prop_key(schluessel, F(6.85), SCHL_AB, 100)
ton_ereignisse.append({"typ": "schluessel_ab", "t": 6.85})
prop_key(schluessel, F(22.35), SCHL_AB, 100)
prop_key(schluessel, F(22.9), SCHL_GESCHOBEN, 95)
ton_ereignisse.append({"typ": "schluessel_schieben", "t": 22.35, "dauer": 0.55})
prop_key(schluessel, F(23.55), SCHL_GESCHOBEN, 95)
prop_key(schluessel, F(24.1), welt(dad, (-0.24, -0.20, 0.0), F(24.1)), D_GIER + 40)
prop_key(schluessel, F(ENDE), welt(dad, (-0.26, -0.12, -0.08), F(ENDE)), D_GIER + 60)
ton_ereignisse.append({"typ": "schluessel_auf", "t": 23.6})
unl.glatt([becher_dad, becher_glitch, schluessel])

# =============================================================== Schauspiel Dad
dl, dr = "armL", "armR"
RUH_R = (-0.25, -0.07, -0.03); RUH_L = (0.25, -0.07, -0.03)
dad.rumpf(f0, 4); dad.rumpf(F(0.4), 26, 0, 14); dad.rumpf(F(1.2), 36, 0, 24); dad.rumpf(F(2.0), 6)
dad_hoehe(f0, 0); dad_hoehe(F(0.4), -0.10); dad_hoehe(F(1.2), -0.24); dad_hoehe(F(2.0), 0)
dad.rumpf(F(5.2), 5); dad.rumpf(F(5.7), 8, 4, -6); dad.rumpf(F(6.5), 26, 0, 14); dad.rumpf(F(7.0), 26, 0, 14)
dad_hoehe(F(5.7), 0); dad_hoehe(F(6.5), -0.25); dad_hoehe(F(7.0), -0.25); dad_hoehe(F(7.8), 0)
dad.rumpf(F(7.8), 6); dad.rumpf(F(15.1), 6); dad.rumpf(F(15.4), 3); dad.rumpf(F(16.2), 8, 0, 6)
dad.rumpf(F(17.4), 16, 0, 8); dad.rumpf(F(20.4), 18, 0, 8); dad.rumpf(F(21.5), 6, 0, 2)
dad.rumpf(F(22.95), 7, 0, 2); dad.rumpf(F(23.35), 28, 0, 10); dad.rumpf(F(23.6), 30, 0, 10); dad.rumpf(F(24.3), 6); dad.rumpf(F(ENDE), 4)
dad_hoehe(F(21.5), 0); dad.setze(F(21.95), pos=D_HIP - d_vor * 0.09); dad.setze(F(22.75), pos=D_HIP - d_vor * 0.09)
dad.rumpf(F(21.95), 1, 0, 2); dad.rumpf(F(22.75), 1, 0, 2)   # Platz machen, waehrend Glitch den Schluessel schiebt
dad.setze(F(23.05), pos=D_HIP - d_vor * 0.09); dad_hoehe(F(23.35), -0.25); dad_hoehe(F(23.6), -0.26); dad_hoehe(F(24.3), 0); dad_hoehe(F(ENDE), 0)
# rechte Hand: Becher abstellen, ruhen, Schluessel aus Tasche, ablegen, spaeter aufnehmen
becher_halten(dad, dr, becher_dad, f0, F(1.15), d_vor + d_rechts * 0.4, -1)
for t in (1.8, 5.3):
    dad.ziel(dr, F(t), welt(dad, RUH_R, F(t)), Vector((0, 0, -1)), d_links)
GRIFF_KNIFF = Matrix.Translation(Vector((0.0, 0.0, 0.065))) @ basis(Vector((0.0, 0.0, -1.0)), Vector((1, 0, 0))).to_matrix().to_4x4()
halte(schluessel, dad.glied[dr]["ziel"], F(5.75), F(6.95), GRIFF_KNIFF)
dad.ziel(dr, F(7.5), welt(dad, (-0.20, -0.30, 0.02), F(7.5)), Vector((0.3, 0.2, -1)), d_links)
for t in (8.3, 22.8):
    dad.ziel(dr, F(t), welt(dad, RUH_R, F(t)), Vector((0, 0, -1)), d_links)
dad.ziel(dr, F(23.38), SCHL_GESCHOBEN + Vector((0, -0.04, 0.16)), Vector((0.1, 0.2, -1)), Vector((1, 0, 0)))
halte(schluessel, dad.glied[dr]["ziel"], F(23.55), F(ENDE), GRIFF_KNIFF)
# linke Hand: Glitchs Becher halten, hinhalten, Uebergabe, dann sinken lassen
becher_halten(dad, dl, becher_glitch, f0, F(21.15), d_vor - d_links * 0.5, 1)
for t in (22.1, ENDE):
    dad.ziel(dl, F(t), welt(dad, RUH_L, F(t)), Vector((0, 0, -1)), d_rechts)
# Blicke Dad
GL_KOPF = G_HIP + Vector((0, -0.10, 0.74))
for t, p in ((0.0, BD_AB), (1.3, GL_KOPF), (5.5, TASCHE), (6.3, SCHL_AB), (7.2, GL_KOPF),
             (15.6, GL_KOPF + Vector((0.1, -0.3, -0.45))), (16.5, GL_KOPF), (19.9, GL_KOPF), (20.9, UEBERGABE + Vector((0, 0, 0.1))), (21.8, SCHL_AB), (22.9, SCHL_GESCHOBEN),
             (24.0, GL_KOPF), (25.8, GL_KOPF + Vector((-0.1, -0.4, -0.35))), (26.7, GL_KOPF)):
    dad.schau(F(t), p, 0.9)
dad.braue(f0); dad.braue(F(15.3), 0.004, 4); dad.braue(F(15.9), 0.0, -3); dad.braue(F(17.4), 0.006, 6)
dad.braue(F(19.4), 0.0); dad.braue(F(25.9), 0.003, -4); dad.braue(F(26.6), 0.0)

# =============================================================== Schauspiel Glitch
gl, gr = "armL", "armR"
glitch.rumpf(f0, 26, 0, 0)
def schuh_pos(f):
    sc.frame_set(f); return glitch.glied["beinR"]["ziel"].matrix_world @ Vector((0, -0.08, 0.04))
SCHUH = Vector((0.06, -0.37, 0.67))
t = 0.0; i = 0
while t < 11.3:
    w = 0.012 if i % 2 else -0.012
    glitch.ziel(gl, F(t), SCHUH + Vector((0.08, 0.06 + w, 0.08)), Vector((-0.5, -0.4, -1)), Vector((-1, 0, 0)))
    glitch.ziel(gr, F(t), SCHUH + Vector((-0.08, 0.06 - w, 0.08)), Vector((0.5, -0.4, -1)), Vector((1, 0, 0)))
    t += 0.45; i += 1
DAD_KOPF = D_HIP + Vector((0, 0, 0.74))
glitch.schau(F(0.0), SCHUH, 0.85); glitch.schau(F(3.0), SCHUH, 0.85)
glitch.schau(F(3.4), DAD_KOPF, 0.55); glitch.schau(F(4.5), SCHUH, 0.85)
# S2: Gewicht vom einen aufs andere Knie
glitch.setze(F(7.5), pos=G_HIP, gier=0); glitch.rumpf(F(7.5), 26, 0, 0)
glitch.setze(F(8.1), pos=G_HIP + Vector((0.035, 0, 0.01)), gier=4, seit=-5); glitch.rumpf(F(8.1), 24, 4, 3)
glitch.setze(F(8.8), pos=G_HIP + Vector((0.015, 0, 0.0)), gier=1, seit=-1); glitch.rumpf(F(8.8), 26, 1, 1)
glitch.setze(F(ENDE), pos=G_HIP + Vector((0.015, 0, 0.0)), gier=1, seit=-1)
# S3: Blick zum Schluessel, dann zum Vater, Senkel loslassen
glitch.schau(F(9.8), SCHUH, 0.85); glitch.schau(F(10.3), SCHL_AB, 0.55); glitch.schau(F(10.9), SCHL_AB, 0.55)
glitch.schau(F(11.35), DAD_KOPF, 0.85, kipp=4)
glitch.rumpf(F(11.3), 26, 1, 1); glitch.rumpf(F(11.9), 10, 0, -10)
HAND_L_RUH = Vector((0.17, -0.20, 0.82)); HAND_R_RUH = Vector((-0.13, -0.19, 0.81))
glitch.ziel(gl, F(11.9), HAND_L_RUH, Vector((0, -1, -0.6)), Vector((0, 0, -1)))
glitch.ziel(gr, F(11.9), HAND_R_RUH, Vector((0.3, -0.3, -1)), Vector((0, 0, -1)))
glitch.ziel(gl, F(19.9), HAND_L_RUH, Vector((0, -1, -0.6)), Vector((0, 0, -1)))
glitch.ziel(gr, F(21.7), HAND_R_RUH, Vector((0.3, -0.3, -1)), Vector((0, 0, -1)))
glitch.schau(F(14.6), DAD_KOPF, 0.85, kipp=4)
glitch.schau(F(16.6), UEBERGABE, 0.7); glitch.schau(F(18.0), DAD_KOPF, 0.85, kipp=-3)
# S5: links Becher nehmen, rechts Schluessel zu Dad schieben
glitch.rumpf(F(20.2), 10, 0, -10); glitch.rumpf(F(21.0), 16, 4, -24)
sc.frame_set(F(21.1))
c = becher_glitch.matrix_world.translation + Vector((0, 0, 0.07))
hp, fing, fl = hand_becher(c, Vector((-0.3, -1, 0)), 1)
glitch.ziel(gl, F(20.45), hp + Vector((0.10, 0.06, -0.06)), fing, fl)
halte(becher_glitch, glitch.glied[gl]["ziel"], F(21.1), F(ENDE), griff_aus_welt(becher_glitch, F(21.1), hp, fing, fl))
glitch.schau(F(20.5), UEBERGABE, 0.85); glitch.schau(F(21.5), SCHL_AB, 0.85)
glitch.rumpf(F(21.9), 34, 4, -10); glitch.rumpf(F(22.9), 36, 4, -12);   # nicht in Dads Gesicht beugen
glitch.setze(F(21.5), pos=G_HIP + Vector((0.015, 0, 0))); glitch.setze(F(22.0), pos=G_HIP + Vector((-0.08, 0.02, 0))); glitch.setze(F(22.9), pos=G_HIP + Vector((-0.08, 0.02, 0))); glitch.setze(F(23.2), pos=G_HIP)
glitch.rumpf(F(23.2), 10, 0, -4); glitch.rumpf(F(23.6), 12, 0, -6)   # aufrichten, bevor Dad sich buckt
GRIFF_FLACH = Matrix.Translation(Vector((0.075, 0.0, 0.028))) @ basis(Vector((-1, 0, -0.08)), Vector((0, 0, -1))).to_matrix().to_4x4()
sc.frame_set(F(22.35))
H0 = schluessel.matrix_world @ GRIFF_FLACH
glitch.ziel(gr, F(22.05), H0.translation + Vector((0.04, -0.04, 0.10)), Vector((-1, 0, -0.3)), Vector((0, 0, -1)))
halte(schluessel, glitch.glied[gr]["ziel"], F(22.35), F(22.9), GRIFF_FLACH)
glitch.ziel(gr, F(23.5), HAND_R_RUH, Vector((0.3, -0.3, -1)), Vector((0, 0, -1)))
glitch.ziel(gr, F(ENDE), HAND_R_RUH + Vector((0, 0, -0.005)), Vector((0.3, -0.3, -1)), Vector((0, 0, -1)))
glitch.schau(F(23.0), SCHL_GESCHOBEN, 0.85); glitch.schau(F(23.8), DAD_KOPF, 0.8)
glitch.schau(F(25.5), DAD_KOPF, 0.8); glitch.schau(F(26.3), becher_glitch.matrix_world.translation + Vector((0, 0, 0.1)), 0.6)
glitch.rumpf(F(ENDE), 12, 0, -6)
glitch.lid(f0, 0.6); glitch.braue(f0)
glitch.braue(F(10.4), 0.004, 3); glitch.braue(F(11.4), 0.0, 0); glitch.braue(F(18.9), 0.006, -5); glitch.braue(F(19.8), 0.002, 0)
dad.lid(f0, 0.9)
for fig, mal in ((glitch, (2.2, 6.0, 9.2, 13.6, 16.3, 19.6, 22.0, 26.8)), (dad, (2.9, 4.7, 8.6, 11.9, 15.8, 19.2, 22.5, 26.3))):
    offen = 0.6 if fig is glitch else 0.9
    for t in mal:
        fig.lid(F(t), offen); fig.lid(F(t) + 2, 0.0); fig.lid(F(t) + 5, offen)

# =============================================================== Lippen (nur der jeweilige Sprecher)
for fig in (glitch, dad): fig.mund(f0, "X")
for zid, t0 in START.items():
    fig = glitch if zid.startswith("G") else dad
    cues = json.load(open(os.path.join(A.ton, f"{zid}.rhubarb.json")))["mouthCues"]
    for c in cues:
        fig.mund(F(t0 + c["start"]), c["value"])
    fig.mund(F(t0 + cues[-1]["end"]), "X")
dad.mund(F(15.35), "B"); dad.mund(F(15.75), "X")          # setzt an, schluckt es runter
ton_ereignisse.append({"typ": "schnaufen", "t": SCHNAUF})
dad.rumpf(F(SCHNAUF - 0.1), 4); dad.rumpf(F(SCHNAUF + 0.25), 6, 0, 2)

# =============================================================== IK backen
log = []
backe_ik([glitch, dad], f0, fE, log)
for fig in (glitch, dad):
    unl.glatt([fig.root, fig.spine, fig.blick] + fig.lider + fig.brauen)

# =============================================================== Licht, Welt, Kameras
welt_ = bpy.data.worlds.get("World") or bpy.data.worlds.new("World"); sc.world = welt_
welt_.use_nodes = True
bg = welt_.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.42, 0.52, 0.66, 1); bg.inputs["Strength"].default_value = 0.6
sonne = bpy.data.lights.new("sonne", "SUN"); sonne.energy = 6.0; sonne.color = (1.0, 0.80, 0.58); sonne.angle = math.radians(2.5)
so = bpy.data.objects.new("sonne", sonne); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(72), 0, math.radians(-55))       # flach von links vorn: Streifen auf der Heckkante
fuell = bpy.data.lights.new("fuell", "AREA"); fuell.energy = 120; fuell.size = 3.0; fuell.color = (0.75, 0.85, 1.0)
fo = bpy.data.objects.new("fuell", fuell); sc.collection.objects.link(fo)
fo.location = (-1.5, -3.2, 2.4); fo.rotation_euler = (math.radians(55), 0, math.radians(-25))

def kamera(name, pos, ziel, linse):
    cd = bpy.data.cameras.new(name); cd.lens = linse; cd.sensor_width = 36; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 36
    co = bpy.data.objects.new(name, cd); sc.collection.objects.link(co)
    co.location = pos
    d = (Vector(ziel) - Vector(pos)).normalized()
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return co
KAMS = [
    kamera("S1_total", (0.80, -1.80, 0.92), (-0.30, 0.0, 1.06), 21),          # Matratzenhoehe, beide + Schlafplatz
    kamera("S2_kante", (0.55, -1.15, 1.00), (-0.40, 0.05, 0.74), 22),         # gleiche Achse, enger: Schluessel + Schuh
    kamera("S3_glitch", (-0.30, -1.25, 1.28), (0.02, 0.0, 1.40), 34),        # halbnah Glitch (ueber Dads Seite)
    kamera("S4_dad", (0.24, -0.36, 1.50), (-0.66, -0.42, 1.52), 30),          # halbnah Dad (Gegenschuss)
    kamera("S5_zwei", (0.55, -1.75, 1.15), (-0.28, -0.08, 1.04), 21),         # beide, Becher + Schluessel
]
sc.timeline_markers.clear()
for t, k in zip(SCHNITTE, KAMS):
    mk = sc.timeline_markers.new(k.name, frame=F(t)); mk.camera = k
sc.camera = KAMS[0]

# =============================================================== Render
r = sc.render
r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = A.proz
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGB"
if A.engine.upper() == "WORKBENCH":
    r.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "STUDIO"; sc.display.shading.color_type = "MATERIAL"
    sc.display.shading.show_shadows = True
elif A.engine.upper() == "CYCLES":
    r.engine = "CYCLES"; cy = sc.cycles; cy.samples = A.samples; cy.use_denoising = True; cy.device = "CPU"
    cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2
    cy.transparent_max_bounces = 4; cy.caustics_reflective = False; cy.caustics_refractive = False
    cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.05
    try: cy.denoising_prefilter = "FAST"
    except Exception: pass
    r.use_persistent_data = True
else:
    ids = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    r.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in ids else "BLENDER_EEVEE"
    ee = sc.eevee; ee.taa_render_samples = A.samples
    for k, v in (("use_gtao", True), ("gtao_distance", 0.6), ("use_soft_shadows", True), ("shadow_cube_size", "1024"),
                 ("shadow_cascade_size", "2048"), ("use_shadows", True), ("use_raytracing", True)):
        if hasattr(ee, k):
            try: setattr(ee, k, v)
            except Exception: pass
for vt in ("AgX", "Filmic"):
    try: sc.view_settings.view_transform = vt; break
    except Exception: pass
try: sc.view_settings.look = "AgX - Medium High Contrast" if sc.view_settings.view_transform == "AgX" else "Medium High Contrast"
except Exception: pass

plan = {"fps": unl.FPS, "ende": ENDE, "schnitte": SCHNITTE, "start": START, "zeilen": ZEILEN,
        "ton": ton_ereignisse, "ik_warnungen": log[:40], "ik_warnungen_anzahl": len(log),
        "untertitel_oben": ["G2"]}   # S3-Nahaufnahme: unten laege der Text auf dem Shirt-Druck
json.dump(plan, open(os.path.join(A.out, "plan.json"), "w"), indent=1)
import re, collections
_agg = collections.defaultdict(list)
for w in log:
    m_ = re.match(r"Frame (\d+): (\w+) (\w+) nicht erreichbar \(([\d.]+) cm\)", w)
    _agg[(m_.group(2), m_.group(3))].append((int(m_.group(1)), float(m_.group(4))))
for k_, v_ in _agg.items():
    seg=[]; 
    for fr_, cm_ in v_:
        if seg and fr_ == seg[-1][1] + 1: seg[-1][1] = fr_; seg[-1][2] = max(seg[-1][2], cm_)
        else: seg.append([fr_, fr_, cm_])
    print("   ", k_, " ".join(f"{a_}-{b_}({c_:.0f})" for a_, b_, c_ in seg))
print("IK-Warnungen:", len(log))
for k_, v_ in _agg.items():
    print(f"  {k_}: {len(v_)} Frames, {v_[0][0]}-{v_[-1][0]}, max {max(x[1] for x in v_):.1f} cm")
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(A.out, "UNLOOPD_F01_The_Spare_Key.blend")))
if A.nur_blend: sys.exit(0)
fd = os.path.join(os.path.abspath(A.out), "frames"); os.makedirs(fd, exist_ok=True)
if A.still:
    for f in A.still:
        sc.frame_set(f); r.filepath = os.path.join(fd, f"still_{f:04d}.png"); bpy.ops.render.render(write_still=True)
else:
    if A.frames:
        a_, b_ = map(int, A.frames.split("-")); sc.frame_start, sc.frame_end = a_, b_
    r.filepath = os.path.join(fd, "")
    r.use_overwrite = False
    bpy.ops.render.render(animation=True)
