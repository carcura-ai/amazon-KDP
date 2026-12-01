# UNLOOPD – Produktionsstand (für jede neue Claude-Code-Sitzung zuerst lesen)

Maßgeblich: `../UNLOOPD_Masterhandbuch_Claude_Code.md`. Neustart ab 01.12.2026.
**Externe Mediengenerierung: 0 €** (auch keine Gratisversuche, keine Modelltests, kein Rückfall auf Higgsfield).
Alte NPC-Folgen inkl. „Bedtime Is at Eight“ liegen im Archiv (`../bestand/FOLGE-03-WZ-MATERIAL.md`).

## Pipeline (alles lokal, freie Software)
| Schritt | Werkzeug | Datei |
|---|---|---|
| Dialog | Kokoro (lokal) | `daten/folge01_spare_key.json` → `tools/stimmen.py` |
| Lippen | Rhubarb Lip Sync 1.14 | `tools/lippen.py` (Mundformen A–H, X) |
| 3D, Schauspiel, Kameras | Blender per Python | `blender/unl.py` (Figuren, IK, Griffe), `blender/folge01.py` (Set, Zeitplan, Schnitte) |
| Ton | numpy + FFmpeg | `tools/ton.py` (getrennte Dialogspuren, Geräusche, Raumton, Musik geduckt, −14 LUFS) |
| Musik | eigenes Lounge-Stück | `tools/musik.py` → `../bestand/UNLOOPD_Lounge_lokal.ogg`; liegt `../bestand/UNLOOPD_The_Spare_Key_Lounge.mp3` vor, wird dieses genommen |
| Schnitt + Untertitel | FFmpeg, VT323 | `tools/schnitt.py` |
| Gesamt | | `produziere.ps1` (Windows) · `produziere.sh` (Linux) |

Feste Besetzung: Glitch = Kokoro `am_michael` (0,95) · Dad = Kokoro `am_onyx` (0,92).
Besetzungswechsel gegenüber Higgsfield-Knox dokumentiert: Knox-Bestand hat keine Zeilen dieser Folge, Dad hatte nie eine Stimme.
Shirt Folge 1: weiß „UNLOOPD“, Druck nur vorne (freigegebenes Motiv Look B).
Fremd-Skills aus dem Handbuch (EL4CTEO, Keyframe Coach) **nicht** installiert: eigene Pipeline genügt, Fremd-Skills nur nach `skill-security-auditor`.

## Stand Folge 1 „The Spare Key“
- [x] Dialog, Lippen, Szene, Schauspiel, Kameras, Ton, Musik, Untertitel – im Container erzeugt
- [x] Produktionstest Dad legt Schlüssel ab (S2) → in Film übernommen
- [x] Finale MP4 im Container gerendert (Cycles, 720×1280 → 1080×1920 hochskaliert) → `../folge-01-spare-key/` (+ Projekt, Prüfbericht, Upload-Texte)
- [ ] **Erste offene Aufgabe am Laptop:** `setup\windows_einrichten.ps1` ausführen, dann `produziere.ps1 -Engine EEVEE -Proz 100 -Samples 32`
      für die native 1080×1920-Fassung mit Grafikkarte. Danach Prüfbericht (`../folge-01-spare-key/PRUEFBERICHT.md`) für die neue Fassung ergänzen.
- [ ] Vorhandenes Lounge-Stück `UNLOOPD_The_Spare_Key_Lounge.mp3` aus Alexanders Bestand nach `../bestand/` legen (sonst bleibt das lokale Stück).

## Regeln, die aus dem Test gelernt sind
- Offene Heckklappe ≥ 120° öffnen, sonst steckt der Kopf der sitzenden Figur darin.
- Kopfdrehung nur über Blick-Empty (Damped Track), nie über lokale Kopfrotation – sonst kippt der Kopf, wenn sich der Rumpf bewegt.
- Reichweite prüft `backe_ik` (Warnliste in `out/f01/plan.json`); Reste < 6 cm korrigiert es selbst. Ablegen auf Kniehöhe: in die Knie gehen statt vorbeugen (Köpfe kollidieren sonst).
- Bei Übergaben/Schieben Kopfabstand prüfen: lieber Hüfte seitlich versetzen und Partner zurücktreten lassen als tief vorbeugen.
- Untertitel über Bildinhalt (Shirt-Druck) → Zeile in `untertitel_oben` (plan) eintragen.
- Kontrolle vor dem Vollrender: `--engine WORKBENCH --proz 30` (2 min) → Kontaktbogen alle 0,5 s.
