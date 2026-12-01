# Prüfbericht – UNLOOPD Folge 1 „The Spare Key“ (01.12.2026, Container-Fassung)

**Datei:** `UNLOOPD_F01_The_Spare_Key.mp4` – 27,58 s · 1080×1920 · 24 fps · H.264/AAC · 9,3 MB
**Projekt:** `projekt/UNLOOPD_F01_The_Spare_Key.blend` (Figuren, Set, Animation, Kameras, Schnittmarker) +
`projekt/ton/` (Dialog je Zeile, Rhubarb-Mundformen, Endmischung) + `projekt/plan.json` + `projekt/untertitel.ass`.
Neu erzeugen: `../produktion/produziere.ps1` (Windows) bzw. `produziere.sh` (Linux). Externe Kosten: 0 €.

## Geprüft
| Punkt | Ergebnis | Wie geprüft |
|---|---|---|
| Länge / Format | 27,58 s, 1080×1920 ✔ | ffprobe |
| Dialog verständlich | alle 6 Zeilen erkannt ✔ („there“ als „their“ – Homophon) | Whisper base.en auf der finalen MP4 |
| Lautheit | −15,5 LUFS integriert, True Peak −4,4 dBTP ✔ (Ziel −14…−16 / ≤ −1) | ffmpeg ebur128 |
| Lippen synchron | Glitch 0 Frames, Dad 1 Frame Versatz ✔; Gegenprobe +0,5 s wird als +12/+13 erkannt | `tools/lippen_check.py` am finalen .blend |
| Nur Sprecher bewegt Mund | Mundbewegung des Zuhörers = 0,0 ✔ | wie oben |
| Produktionstest Schlüssel (S2) | Dad geht in die Knie, legt Schlüssel mit rechter Hand neben Glitchs Schuh, Klirren beim Kontakt; Glitch verlagert Gewicht, schaut Schlüssel → Dad an ✔ | Kontaktbogen alle 0,5 s + Einzelbilder |
| Handlungsfolge | Becher ab → Schlüssel ab → Blicke → Kaffee-Übergabe (links) → Schlüssel zurückschieben (rechts) → Dad hebt auf → Schnaufen ✔ | Kontaktbogen |
| Anschluss Schlüsselschieben | Kopfkollision gefunden und behoben (Glitch rutscht seitlich, Dad tritt zurück) ✔ | Testrender + finale Einzelbilder 22,6 s / 23,4 s |
| Untertitel | VT323 mit dunkler Kontur, nach Sinneinheiten; in der Glitch-Nahaufnahme oben, damit der Shirt-Druck frei bleibt ✔ | Einzelbild 12,5 s |
| Shirt | weiß „UNLOOPD“, nur vorne ✔ · kein POV-Feld, keine Kapitelnummer ✔ | Kontaktbogen |

## Ungeprüft / bekannte Schwächen (konkrete Stelle)
1. **Echtes Hören am Handy-Lautsprecher** – nur maschinell geprüft. Prüfstelle: ganze Folge, besonders D2 bei 7,3 s und Pointe G3 bei 24,0 s.
2. **Auflösung:** im Container mit 720×1280 (Cycles, 12 Samples) gerendert und auf 1080×1920 hochskaliert. Leichtes Rauschen/Weichheit in Flächen möglich. Native Fassung: Laptop-Aufgabe in `../produktion/STAND.md`.
3. **Kleine Hand-Lücken (≤ 4 cm, IK-Warnliste in `projekt/plan.json`):** Dad rechte Hand Frame 25–29 (1,0–1,2 s, Becher halten), Dad linke Hand Frame 508–509, Glitch rechte Hand Frame 536–551 (22,3–23,0 s, Schlüssel schieben, ≤ 2,7 cm). Bei Bildbetrachtung nicht aufgefallen, nicht Bild für Bild geprüft.
4. **Dad-Nahaufnahme (S4, 14,8–20,0 s):** Mütze stößt in einzelnen Frames an den oberen Bildrand.
5. **Musik:** lokal komponiertes Lounge-Stück (`../bestand/UNLOOPD_Lounge_lokal.ogg`). Das vorhandene Stück `UNLOOPD_The_Spare_Key_Lounge.mp3` lag nicht im Repo; wird es nach `../bestand/` gelegt, nimmt die Pipeline es automatisch.
6. **True Peak −4,4 dBTP** – sicher, aber 3 dB Luft verschenkt. Bei Bedarf auf −1,5 anheben (zweistufiges loudnorm).
