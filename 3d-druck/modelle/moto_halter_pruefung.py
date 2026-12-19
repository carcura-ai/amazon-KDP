"""Kollisionsprüfung Konzept A: Teile im Zusammenbau, Überschneidungsvolumen in mm³ (soll 0 sein, außer wo vermerkt)."""
from pathlib import Path
from build123d import import_step, Pos, Rot
D = Path(__file__).resolve().parent.parent / "out" / "moto_halter"
import importlib.util, sys
spec = importlib.util.spec_from_file_location("m", Path(__file__).with_name("moto_halter.py"))
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
puck, auf, rg = (import_step(str(D / f"{n}.step")) for n in ("puck", "aufnahme", "riegel"))
def puck_bei(hub):  # hub = wie weit der Puck noch über der Endlage steht (mm)
    return Pos(0, 0, m.AUF_H + m.PUCK_H + hub) * Rot(180, 0, 0) * puck
def schnitt(a, b):
    i = a & b
    return round(i.volume, 2) if i else 0.0
r_zu = Pos(0, 0, m.z_riegel) * rg
r_auf = Pos(-m.RIEGEL_HUB, 0, m.z_riegel) * rg
print("Riegel in Tasche (zu)        ", schnitt(auf, r_zu))
print("Riegel in Tasche (offen)     ", schnitt(auf, r_auf))
print("Puck in Aufnahme (Endlage)   ", schnitt(auf, puck_bei(0)))
print("Puck ↔ Riegel zu (Endlage)   ", schnitt(r_zu, puck_bei(0)), "← 0 = Hals frei")
for h in (1.0, 2.0, 3.0, 4.0):
    print(f"Puck {h} mm höher ↔ Riegel offen", schnitt(r_auf, puck_bei(h)), "  ↔ Riegel zu", schnitt(r_zu, puck_bei(h)))
