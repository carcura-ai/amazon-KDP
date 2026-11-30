# UNLOOPD – Produktionsablauf (ab Folge 2, Stand 30.11.2026)

Problem Folge 2 v1: jeder Clip erfand Raum, Figuren, Shirt neu; Totalen verfälschen Glitch.

1. **Master-Keyframe** pro Folge (nano_banana_pro, 2 Credits, Look B + Figurenblatt als Referenz): Raum, alle Figuren, Sitzordnung, Shirt.
   → QC-Agent prüft gegen FIGUR-GLITCH.md, erst dann Video.
2. **Max. 2 Clips à 15 s** (Seedance-Grenze 4–15 s; 67,5 Credits/15 s). Clip 1 startet vom Master-Keyframe (Rolle start_image),
   Clip 2 vom letzten Bild von Clip 1 (hochladen) → gleicher Raum, gleiche Figuren.
3. Keine Totalen mit Glitch klein im Bild; nah/halbnah. Keine Ortswechsel innerhalb einer Folge.
4. **QC-Agent** (Kontaktbogen) vor dem Schnitt: Raum, Figuren, Shirt, Gesicht Glitch, Text im Bild. Fehler → nur betroffenen Clip neu.
5. Ton: demucs-Trennung, feste Stimmen (FIGUR-GLITCH.md), jede TTS-Zeile per Whisper prüfen und Fremdsilben abschneiden.

## Credit-Schutz (ab 30.11.2026, nach Fehlern in Folge 2)
- **Glitch-Nahaufnahmen nie innerhalb eines 15-s-Clips** erzeugen (Seedance verfälscht Gesicht/Haare). Stattdessen eigenes geprüftes
  Nahbild + kurze Inserts (4 s, ~18 Credits).
- In **jeden** Clip-Prompt: „static camera unless stated, no zoom out“, „shirt print '…' clearly readable the whole time“,
  Hand/Seite einer Requisite nach dem geprüften Bild (nicht nach Wunsch) angeben.
- Vor jeder Generierung Prompt gegen Startbild abgleichen: Was im Bild steht, darf der Prompt nicht anders beschreiben.
- QC prüft Einzelbilder in voller Größe an den kritischen Stellen, nicht nur Kontaktbogen-Miniaturen.
- Nachbesserung immer nur die fehlerhafte Einstellung (kurz), nie ganze 15-s-Clips.

## Dauerprompt „wenige Fehlgenerierungen“ (Nutzer, 30.11.2026) – vor jeder Produktion anwenden
1. **Witz zuerst:** 3 Sätze (Regel · wer bricht sie · sichtbare Konsequenz) + Schnittliste, 1 Zeile/Einstellung (Dauer, Handlung,
   Reaktion, Material). Wiederholungen nur mit neuer Information. Pointen-Besitzer markieren, Zeit zum Lesen. Entscheidung vor HUD.
2. **Material-Triage pro Einstellung:** *Vorhanden* (Datei + Zeitbereich) · *Im Schnitt lösbar* · *Neu erforderlich* (Handlung, Dauer,
   Grund). Erst Arbeitsfassung mit Platzhaltern schneiden, dann über Generierung entscheiden.
3. **Früh prüfen:** bestätigte Raumansicht + feste Referenzen; Startbild im 9:16-Ausschnitt prüfen (Gesicht, Kleidung, Platz,
   Blickrichtung, Hände/Gegenstand). Nie fehlerhafte Frames als Referenz.
4. **Spielbare Prompts:** Referenz, Kamera, Haupthandlung, sichtbare Reaktion, Endzustand; Bewegung über Clipgrenzen (Richtung,
   Tempo, Hand). Kürzeste geeignete Länge.
5. **Kosten:** Preis vorab summieren (neue Folge ~140 Credits; Revision nur fehlende Einstellungen). Ein Take, prüfen, dann Folgeclip.
   Kein blinder Retry – Fehlerursache benennen und gezielt ändern. Ohne freigegebenen Creditrahmen: erst alle Schnittkorrekturen,
   dann EINE gesammelte Entscheidungsvorlage (Jobs, Zweck, Kosten). Kurz berichten: Änderungen, Entscheidung, Credits.
6. **Abnahme:** Kontaktbögen + Übergänge in Bewegung; einmal stumm (Regel/Bruch/Reaktion), einmal mit Ton; Ungeprüftes benennen.

## Einblendungen (Nutzer, 30.11.2026)
**Keine POV-Texte, keine POV-Box, keine Ersatzüberschrift** – in keiner Folge. Erlaubt bleiben nur Spiel-HUD (Tag, Quest, Party) und Dialoguntertitel.
**Lippensynchron:** TTS-Zeilen wortweise an den Sprecheinsatz der Original-Seedance-Stimme (demucs-Vocals, Pegelhüllkurve) legen; Mund vor/bei erstem Laut prüfen.
