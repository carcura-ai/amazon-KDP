"""Motorrad-Handyhalter „Klick“ – Konzept A, Entwurf 1 (19.12.2026). Alle Maße in mm, oben änderbar.

Prinzip (eigener Entwurf, Schnellwechsel-Prinzip mit Schieber):
  Aufsetzen: Handy mit Puck vorne draufdrücken. Der Kegelkopf zentriert sich im Trichter und schiebt den federnden
  Riegel zur Seite; hinter dem Kopf schnappt der Riegel in den Hals → „Klick“. Kein Drehen, kein Zielen.
  Lösen: Daumen drückt die Riegellasche 3 mm hinein → Handy abheben.
  Vibration: 4 TPU-Dämpfer entkoppeln Aufnahme und Lenkerschelle.

Teile (STL + STEP in out/moto_halter/):
  puck       klebt mit 3M VHB hinten auf jede feste Handyhülle (Kopf, Hals, Sockel, 4 Indexnasen = 90°-Raster)
  aufnahme   Trichter + Riegeltasche + 4 Dämpferstifte
  riegel     Schieber mit Schlüssellochöffnung und Daumenlasche (+ 1 Druckfeder Ø4 × 10 mm, Edelstahl, Zukaufteil)
  daempfer   4 × TPU 95A
  klemme_o / klemme_u   Lenkerschelle für LENKER_D, 2 × M5 × 30 + Mutter
Druck: PETG oder ASA (nicht PLA), Dämpfer TPU. Vor Verkauf: Patentrecherche, Dauertest am Motorrad.
"""
from pathlib import Path

from build123d import (Align, Axis, Box, BuildPart, BuildSketch, Circle, Cone, Cylinder, Locations, Mode,
                       PolarLocations, Rectangle, chamfer, export_step, export_stl, extrude, fillet, make_hull, Plane)

MIN = (Align.CENTER, Align.CENTER, Align.MIN)
MAX = (Align.CENTER, Align.CENTER, Align.MAX)

# ---------- Parameter ----------
SPIEL = 0.3
PUCK_D, PUCK_H = 42.0, 2.2              # Klebeplatte
SOCKEL_R, SOCKEL_H = 11.0, 3.0          # führt seitlich im Trichter (gegen Kippen)
HALS_R, HALS_H = 9.0, 2.2               # hier greift der Riegel
KOPF_R, KOPF_SPITZE_R, KOPF_H = 10.6, 8.2, 3.6   # flache Schulter unten, Einführkegel oben
AUF_D, AUF_H = 56.0, 15.0
RIEGEL_T = 1.8                          # Riegeldicke
RIEGEL_HUB = 3.2                        # Weg zum Lösen
RIEGEL_B = 28.0
LOCH_R = 9.6                            # Halteloch (greift 1,0 mm hinter die Kopfschulter)
FREI_R = KOPF_R + 0.5                   # Freigabeloch
DAEMPF_D, DAEMPF_H, PIN_D = 11.0, 6.0, 5.0
TEILKREIS = 34.0
LENKER_D = 22.2
KL_B = 26.0

AUS = Path(__file__).resolve().parent.parent / "out" / "moto_halter"
AUS.mkdir(parents=True, exist_ok=True)
vol = {}


def speichern(name, teil):
    export_stl(teil, str(AUS / f"{name}.stl"))
    export_step(teil, str(AUS / f"{name}.step"))
    bb = teil.bounding_box()
    vol[name] = teil.volume / 1000
    print(f"{name:9s} {bb.size.X:5.1f} × {bb.size.Y:5.1f} × {bb.size.Z:5.1f} mm   {vol[name]:5.2f} cm³")


# ---------- Puck (Z = 0: Klebefläche) ----------
with BuildPart() as puck:
    Cylinder(PUCK_D / 2, PUCK_H, align=MIN)
    chamfer(puck.edges().group_by(Axis.Z)[-1], 0.8)
    z = PUCK_H
    with Locations((0, 0, z)):
        Cylinder(SOCKEL_R, SOCKEL_H, align=MIN)
        with PolarLocations(SOCKEL_R + 2.0, 4):
            Box(2.8, 2.4, 1.4, align=MIN)
    z += SOCKEL_H
    with Locations((0, 0, z)):
        Cylinder(HALS_R, HALS_H, align=MIN)
    z += HALS_H
    with Locations((0, 0, z)):
        Cone(KOPF_R, KOPF_SPITZE_R, KOPF_H, align=MIN)
    fillet(puck.edges().group_by(Axis.Z)[-1], 0.6)
speichern("puck", puck.part)
STIFT_H = SOCKEL_H + HALS_H + KOPF_H           # Höhe über der Platte

# ---------- Aufnahme (Z = AUF_H: Auflage für den Puck) ----------
z_riegel = AUF_H - SOCKEL_H - HALS_H + (HALS_H - RIEGEL_T) / 2   # Unterkante Riegel, mittig im Hals
with BuildPart() as auf:
    Cylinder(AUF_D / 2, AUF_H, align=MIN)
    fillet(auf.edges().group_by(Axis.Z)[-1], 1.5)
    # Sockelführung
    with Locations((0, 0, AUF_H)):
        Cylinder(SOCKEL_R + SPIEL, SOCKEL_H + 0.01, align=MAX, mode=Mode.SUBTRACT)
        with PolarLocations(SOCKEL_R + 2.0, 4):
            Box(3.4, 3.0, 1.8, align=MAX, mode=Mode.SUBTRACT)
    # Raum für Hals und Kopf (Kopf + Spiel, darunter Luft)
    with Locations((0, 0, z_riegel - KOPF_H - 0.6)):
        Cylinder(KOPF_R + SPIEL + 0.3, KOPF_H + 0.6 + RIEGEL_T + 2, align=MIN, mode=Mode.SUBTRACT)
    # Riegeltasche: quer (X), zur +X-Seite offen, Höhe Riegel + 0,3
    with Locations((10.5, 0, z_riegel - 0.15)):          # von x = −23 (Federanschlag) bis außen
        Box(67, RIEGEL_B + 0.6, RIEGEL_T + 0.3, align=MIN, mode=Mode.SUBTRACT)
    # Einführschräge oben (Kegelsenkung)
    with Locations((0, 0, AUF_H)):
        Cone(SOCKEL_R + SPIEL + 1.2, SOCKEL_R + SPIEL, 1.2, align=MAX, mode=Mode.SUBTRACT)
    # Dämpferstifte unten
    with PolarLocations(TEILKREIS / 2, 4, start_angle=45):
        Cylinder(PIN_D / 2, DAEMPF_H + 1.0, align=MAX)
speichern("aufnahme", auf.part)

# ---------- Riegel (Z = 0 unten; X = 0 Achse in Halte-Stellung) ----------
with BuildPart() as riegel:
    with Locations((10, 0, 0)):                      # x = −16 … +36
        Box(52, RIEGEL_B, RIEGEL_T, align=MIN)
    # Schlüsselloch: Haltekreis um die Achse ∪ Freigabekreis um +HUB → Riegel greift nur auf der −X-Seite
    with BuildSketch() as sk:
        Circle(LOCH_R)
        with Locations((RIEGEL_HUB, 0)):
            Circle(FREI_R)
        with Locations((RIEGEL_HUB / 2, 0)):
            Rectangle(RIEGEL_HUB, 2 * LOCH_R)
    extrude(amount=RIEGEL_T, mode=Mode.SUBTRACT)
    # Daumenlasche (ragt rechts aus der Aufnahme)
    with Locations((AUF_D / 2 + 8, 0, 0)):
        Box(9, 18, RIEGEL_T + 4, align=MIN)
    # Federsitz hinten (Zapfen für Druckfeder Ø4)
    with Locations((-16, 0, RIEGEL_T / 2)):           # Federführung: Feder Ø4 × 8 mm zwischen x = −16 und Taschenende −23
        Cylinder(0.75, 3, rotation=(0, 90, 0), align=(Align.CENTER, Align.CENTER, Align.MAX))
speichern("riegel", riegel.part)

# ---------- Dämpfer ----------
with BuildPart() as d:
    Cylinder(DAEMPF_D / 2, DAEMPF_H, align=MIN)
    Cylinder(PIN_D / 2 - 0.15, DAEMPF_H, align=MIN, mode=Mode.SUBTRACT)
    with Locations((0, 0, DAEMPF_H / 2 - 1)):
        Cylinder(DAEMPF_D / 2 + 1, 2, align=MIN, mode=Mode.SUBTRACT)
        Cylinder(DAEMPF_D / 2 - 1.2, 2, align=MIN)
speichern("daempfer", d.part)

# ---------- Lenkerschelle oben (Z = 0: Oberseite Dämpferplatte) ----------
r_l = LENKER_D / 2
with BuildPart() as ko:
    Box(46, 46, 4, align=MAX)
    fillet(ko.edges().filter_by(Axis.Z), 6)
    with PolarLocations(TEILKREIS / 2, 4, start_angle=45):
        Cylinder(DAEMPF_D / 2 - 1.2 + 0.1, 4, align=MAX, mode=Mode.SUBTRACT)
    with Locations((0, 0, -4)):
        Box(KL_B, LENKER_D + 12, r_l, align=MAX)
    with Locations((0, 0, -4 - r_l)):
        Cylinder(r_l, KL_B + 2, rotation=(0, 90, 0), mode=Mode.SUBTRACT)
        with Locations((0, r_l + 3, 0), (0, -r_l - 3, 0)):
            Cylinder(2.75, 30, mode=Mode.SUBTRACT)
speichern("klemme_o", ko.part)

with BuildPart() as ku:
    Box(KL_B, LENKER_D + 12, r_l + 3.5, align=MAX)
    Cylinder(r_l, KL_B + 2, rotation=(0, 90, 0), mode=Mode.SUBTRACT)
    with Locations((0, r_l + 3, 0), (0, -r_l - 3, 0)):
        Cylinder(2.75, 40, mode=Mode.SUBTRACT)
        with Locations((0, 0, -(r_l + 3.5))):
            Cylinder(4.7, 4.5, align=MIN, mode=Mode.SUBTRACT)
speichern("klemme_u", ku.part)

g_petg = sum(v for k, v in vol.items() if k != "daempfer") * 1.27 * 0.8
g_tpu = vol["daempfer"] * 4 * 1.21
print(f"Material ≈ {g_petg:.0f} g PETG/ASA + {g_tpu:.0f} g TPU")
