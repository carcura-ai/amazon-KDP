# Vier Simulationen (30.12.2026)

`bash bau.sh <milliarde|rennen|letzter|gebiet> <arbeitsordner>` baut ein fertiges Video (1080×1920, 60 B/s, Ziel −14 LUFS). `sim4.cpp` nutzt die Zeichenfunktionen aus `../18-simulationen/sim3.cpp`, `ton4.py` die Klänge aus `ton3.py`. Ton komplett selbst erzeugt, keine Credits.

| Art | Datei im Vorrat | Inhalt | Startwert |
|---|---|---|---|
| milliarde | 39a_one_dollar | 1 $ verdoppelt sich je Aufprall, 30 Aufpralle = 1.073.741.824 $ | 6 |
| rennen | 39b_pick_a_color | Sechs Farben fallen durch Stifte, Rampen, Drehkreuze | 7 |
| letzter | 39c_last_color | Zehn Farben, Ring mit wandernder Lücke, wer bleibt | 8 |
| gebiet | 39d_who_takes_most | Vier Farben erobern 30 s lang Felder | 8 |

Neue Folge ohne neuen Code: anderer Startwert (`./sim4 <art> info <n>` zeigt Länge und Sieger), im Array `SEED` eintragen. Der Startwert wird nur nach der Länge gewählt.
