# 3D-Druck – millimetergenaue Bauteile (seit 19.12.2026)

Konstruktion per Code (parametrisch): jedes Maß steht oben im Modell-Skript und lässt sich ändern, das Teil wird neu berechnet.
Werkzeug: **build123d** (kostenlos, Open Source, CAD-Kern OpenCascade) – exakte Geometrie wie in Fusion/FreeCAD, kein Netz-Modellieren.

## Einrichtung (pro Cloud-Container einmal)
    python3 -m venv /tmp/cad && /tmp/cad/bin/pip install build123d
Vorschau-Bild braucht Blender (`/opt/blender-4.5.18-linux-x64/blender` oder Ubuntu-`blender`).

## Ablauf
1. Teil beschreiben (Zweck, Maße, Drucker, Material) → `modelle/<teil>.py`
2. `/tmp/cad/bin/python modelle/<teil>.py` → `out/<teil>.stl` (Slicer) + `out/<teil>.step` (CAD, für Änderungen in FreeCAD/Fusion)
3. `blender -b --python vorschau.py -- out/<teil>.stl out/<teil>_vorschau.png` → Sichtprüfung
4. Probedruck, nachmessen, Maße/Toleranzen im Skript anpassen (Passungen: +0,2–0,3 mm Spiel bei FDM)

`out/` ist nicht im Git (Druckdateien werden direkt verschickt).
