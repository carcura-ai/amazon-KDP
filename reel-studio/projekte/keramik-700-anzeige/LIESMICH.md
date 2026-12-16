# Keramik-Anzeige „700 € – klingt viel?“ (16.12.2026)

Nachfolger von `salz-keramik-anzeige` (pausiert 16.12.: 10,76 €, 0 Leads, Ø 4–5 s Wiedergabe).
Hook: Preis zuerst, dann was ohne Schutz teurer wird. 9:16, 31,5 s, Stimme „Alexander“ (ElevenLabs, KI).

## Bauen
1. `sprechertext.txt` → ElevenLabs (`tools/stimme.py`, Tempo 1.15) → `ausgabe/stimme_roh.mp3` + Wortzeiten
2. `python3 straffen.py` → `ausgabe/stimme.wav` (Pausen gekürzt, ×1,10, 48 kHz) + `stimme.woerter.json`
2a. `python3 pause.py` → `ausgabe/stimme_final.wav` (+0,5 s Stille vor „Mit Keramik“) + `stimme_final.woerter.json`
3. Zeiten in `keramik.html` (Objekt `T`) aus `stimme_final.woerter.json` übernehmen
4. `python3 ton.py` → `ausgabe/ton.wav` (−14 LUFS)
5. `node render.js standbilder <ordner> zonen 0.1 15.3 27.5` (Prüfbilder mit Formular-Karte)
6. `node render.js video <ordner> ausgabe/Carcura-Keramik-700-v2.mp4 ausgabe/ton.wav`

## Belege für Aussagen
- Smart Repair je Stelle ca. 110–300 €, Neulackierung je Bauteil ca. 250–800 € (Recherche 16.12.2026) → „bis 300 € / bis 800 €“
- ADAC: Salz schadet vor allem bereits beschädigtem Lack → Rost nur am Steinschlag gezeigt; Keramik „perlt ab“, nie „verhindert Rost“
- Preis ab 700 € inkl. Handwäsche, Kneten, Politur (`brand/MARKE.md`), Anzeige bis 31.12.2026
- Wertverlust ohne Zahl (kein belastbarer Wert)

## Anzeigentext (Entwurf)
700 € für Keramik klingt viel – bis man sieht, was Ausbessern und Lackieren kosten.
Keramikversiegelung bei Carcura in Walterschen: ab 700 € inkl. Handwäsche, Kneten und Politur. Angebot bis 31.12.2026.
Kurz antippen, was gemacht werden soll – wir melden uns.
Hinweis: Die Stimme im Video ist KI-generiert.

## Fassung 2 (17.12.2026) nach Referenz DhBYLz3oBG6
- Bewegung: Auto rollt rein und nickt nach dem Bremsen nach; 700 €, Lupe und Logo schießen über und setzen sich; Preise holen vor dem Hochzählen aus und federn nach dem Einschlag.
- Licht: wandernder Lichtfokus (`fokus`), 300 € wird dunkler, sobald 800 € kommt.
- Kamera: Hook nah → aufziehen → aufs Auto zu; Lupe schiebt langsam hinein; Kosten neigen von 300 € zu 800 €; Keramik zieht auf; Angebot fährt ruhig an den Preis.
- Ton: Rollgeräusch + Bremsen, ~0,6 s Stille vor „Mit Keramik“, dann Einschlag.
