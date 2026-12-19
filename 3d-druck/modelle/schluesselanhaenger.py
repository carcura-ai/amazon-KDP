"""Carcura-Schlüsselanhänger (Probeteil für den 3D-Druck). Alle Maße in mm, oben als Parameter änderbar.
Aufruf: <venv>/bin/python 3d-druck/modelle/schluesselanhaenger.py → out/schluesselanhaenger.stl/.step"""
from pathlib import Path
from build123d import export_step, export_stl, Box, BuildPart, BuildSketch, Cylinder, Locations, Mode, Text, extrude, fillet, Axis

L, B, D = 55.0, 22.0, 3.2        # Länge, Breite, Dicke
R_ECKE = 4.0                     # Eckenradius
LOCH_D, LOCH_RAND = 5.0, 4.5     # Lochdurchmesser für Schlüsselring, Abstand Lochmitte → Rand
SCHRIFT_H, SCHRIFT_TIEFE = 7.5, 0.8
SCHRIFT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"   # fette Schrift (frei)

with BuildPart() as teil:
    Box(L, B, D)
    fillet(teil.edges().filter_by(Axis.Z), radius=R_ECKE)
    with Locations((-L / 2 + LOCH_RAND, 0, 0)):
        Cylinder(LOCH_D / 2, D, mode=Mode.SUBTRACT)
    with BuildSketch(teil.faces().sort_by(Axis.Z)[-1]) as s:
        with Locations((LOCH_RAND / 2 + 1.5, 0)):
            Text("CARCURA", font_size=SCHRIFT_H, font_path=SCHRIFT)
    extrude(amount=SCHRIFT_TIEFE)

aus = Path(__file__).resolve().parent.parent / "out"
aus.mkdir(exist_ok=True)
export_stl(teil.part, str(aus / "schluesselanhaenger.stl"))
export_step(teil.part, str(aus / "schluesselanhaenger.step"))
bb = teil.part.bounding_box()
print(f"Maße: {bb.size.X:.1f} × {bb.size.Y:.1f} × {bb.size.Z:.1f} mm, Volumen {teil.part.volume / 1000:.2f} cm³")
