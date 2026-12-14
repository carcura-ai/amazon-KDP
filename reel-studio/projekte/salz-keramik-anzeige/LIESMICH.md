# Salz-Keramik-Anzeige „Ey, du!“ (Fassung 3, 14.12.2026)

Meta-Anzeige 9:16, 35 s, Ziel Instant-Formular. Keramikversiegelung **ab 700 €** (alter Website-Preis, gilt auf der Website bis 04.01.2027; ab 05.01. ab 990 €).
In der Anzeige auf Wunsch von Alex: **„nur noch bis zum 31.12.“** → **Anzeige muss am 31.12.2026 um 23:59 enden.**

## Bauen
1. Stimme (ElevenLabs „Alexander“): `python3 ../../../tools/stimme.py` mit `sprechertext.txt` → `ausgabe/stimme.mp3` + `stimme.woerter.json`
2. Ton: `python3 salz_ton.py` → `ausgabe/salz_ton.wav` (−14 LUFS)
3. Prüfbilder mit Formular-Karte: `node salz_render.js standbilder <ordner> zonen 2.8 24.6 33.8`
4. Video: `node salz_render.js video <ordner> <ziel.mp4> ausgabe/salz_ton.wav`

Wortzeiten in `salz.html` (Objekt `T`) stammen aus `stimme.woerter.json`. Bei neuer Stimme anpassen.

## Änderungen Fassung 2 (Rückmeldung Alex)
- Datum wird nicht gesprochen (Aussprache „vierten Januar“ klang falsch): Stimme sagt „Anfang Januar“, im Bild steht 04.01.2027.
- Einstieg mit direkter Ansprache und Folge: „Ey, du! Warte kurz. Das kann dir Schlimmeres ersparen.“ Rostpunkt am Auto pulsiert schon im Hook.
- Neue Folge-Szene: „Rost poliert keiner mehr weg. Der muss zum Lackierer.“

## Änderungen Fassung 3 (Rückmeldung Alex)
- Datum gesprochen als „Nur noch bis zum einunddreißigsten Zwölften“ (Wunsch Alex; Transkription geprüft: „31.12.“).
- „Mit einer Keramikversiegelung …“.
- Geflüstert (ElevenLabs-Tag `[whispers]`, im Mix +6 dB): „Ach, und dein Auto glänzt, während andere dreckig sind. Weil das Waschen viel einfacher geht.“ Danach normal: „Also komm zu Carcura.“
- „Aber nur bei Carcura“ bewusst weggelassen: Alleinstellungsbehauptung, andere Betriebe bieten Keramik auch an (Irreführungsrisiko nach UWG).
- Bild: Flüster-Szene mit glänzendem Auto in der Mitte, dreckige Nachbarautos; Logo groß bei „Carcura“.

- Fix Ton: Stimme wurde im Mix wegen 44,1 vs. 48 kHz am Ende abgeschnitten (Datum fehlte); behoben, fertiges MP4 komplett transkribiert.

## Aussagen (geprüft)
- Salz schadet vor allem an Lackschäden (ADAC), deshalb „Rost am Steinschlag“, nie „Keramik verhindert Rost“.
- Keramik: „Wasser perlt ab, Salz und Dreck finden kaum Halt“.
- „inkl. Handwäsche, Kneten und Politur“ laut MARKE.md (1-stufige Politur).
- Im Bild steht „Animation, vereinfachte Darstellung“.

## Anzeigentext (Vorschlag)
Primärtext:
Streusalz bleibt im Winter wochenlang auf dem Lack. Im Frühling: stumpfe Stellen, Flecken, Rost am Steinschlag – und Rost poliert keiner mehr weg.
Keramikversiegelung bei Carcura in Walterschen: Wasser perlt ab, Salz und Dreck finden kaum Halt. Inklusive Handwäsche, Kneten und Politur.
Ab 700 € – nur noch bis zum 31.12.2026.
Sprecherstimme KI-generiert.

Überschrift: Keramik ab 700 € – nur bis 31.12.
Formular, erste Frage: „Was soll gemacht werden?“ → Keramikversiegelung / Handwäsche / Erst beraten lassen
