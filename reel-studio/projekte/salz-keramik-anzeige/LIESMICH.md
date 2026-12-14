# Salz-Keramik-Anzeige „Die Ausrede“ (14.12.2026)

Meta-Anzeige 9:16, 26,5 s, Ziel Instant-Formular. Keramikversiegelung **ab 700 €** (alter Website-Preis, gilt bis 04.01.2027; ab 05.01. ab 990 €).
**Anzeige muss am 04.01.2027 um 23:59 enden.**

## Bauen
1. Stimme (ElevenLabs „Alexander“): `python3 ../../../tools/stimme.py` mit `sprechertext.txt` → `ausgabe/stimme.mp3` + `stimme.woerter.json`
2. Ton: `python3 salz_ton.py` → `ausgabe/salz_ton.wav` (−14 LUFS)
3. Prüfbilder mit Formular-Karte: `node salz_render.js standbilder <ordner> zonen 1.8 11.9 24.5`
4. Video: `node salz_render.js video <ordner> <ziel.mp4> ausgabe/salz_ton.wav`

Wortzeiten in `salz.html` (Objekt `T`) stammen aus `stimme.woerter.json`. Bei neuer Stimme anpassen.

## Aussagen (geprüft)
- Salz schadet vor allem an Lackschäden (ADAC), deshalb „Rost am Steinschlag“, nie „Keramik verhindert Rost“.
- Keramik: „Wasser perlt ab, Salz und Dreck finden kaum Halt“.
- „inkl. Handwäsche, Kneten und Politur“ laut MARKE.md (1-stufige Politur).
- Im Bild steht „Animation, vereinfachte Darstellung“.

## Anzeigentext (Vorschlag)
Primärtext:
„Lohnt sich im Winter doch eh nicht.“ Genau deshalb sitzt das Salz monatelang auf dem Lack, bis man im Frühling die stumpfen Stellen sieht.
Keramikversiegelung bei Carcura in Walterschen: Wasser perlt ab, Salz und Dreck finden kaum Halt. Inklusive Handwäsche, Kneten und Politur.
Ab 700 € – dieser Preis gilt nur noch bis 04.01.2027.
Sprecherstimme KI-generiert.

Überschrift: Keramik ab 700 € – nur bis 04.01.
Formular, erste Frage: „Was soll gemacht werden?“ → Keramikversiegelung / Handwäsche / Erst beraten lassen
