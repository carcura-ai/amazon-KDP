# Regie: Weihnachts-Gutschein (08.12.2026)

Richtung: **ausgewogen**. Weg: motion-design-Engine (2D-Canvas, `animation/index.html`, gerendert mit `scripts/render.mjs` über Chromium,
Projektkopie mit `--no-sandbox`). Remotion war nicht nötig: Die Anzeige besteht aus Fotos und Grafik, kein Rohvideo mit Sprache.
Selbst gewählt ohne Rückfrage (Nutzer will keine Zwischenfragen).

## Entscheidungen
- **Ein Objekt trägt den Film:** gelbes Band → Gutschein-Karte → Bildfenster → Preiskarte → Teamfoto → CTA-Button. Keine Überblendung zwischen Schüssen.
- **Musik:** „December Nights“ (cdk ft. Fourstones, ccMixter, CC BY 3.0). Gesang 0 % (Whisper-Messung), ruhiger Hip-Hop mit Winterstimmung, passt zu „hochwertig, kein Kitsch“
  und zur Carcura-Musik-DNA (Cloud/ruhig). Verglichen mit „nightWalk“ (airtone), das kaum Bass hat (3 %). Ausschnitt ab 29,45 s, damit der Einsatz der vollen Spur
  (gemessen bei 30,9 s) genau auf das Öffnen der Karte fällt. Alle Wechsel liegen auf Schlägen bzw. halben Schlägen (0,65 s).
- **Last-Minute** (Freigabe Alex 08.12.) auf der Endkarte als Info, nicht als zweiter Aufruf: „Auch last minute: als PDF per WhatsApp.“ Einziger CTA: „Jetzt Gutschein anfragen“.
- **Waschset** nur mit Frist, ohne Wert: „+ Waschset gratis bis 31.12.“ direkt unter der Keramik-Zeile. 145 € nicht als „beliebt“ markiert.
- **Weihnachtlich ohne Kitsch:** Geschenkband und flache Schleife in Markengelb auf der Karte, langsam fallende, unscharfe Lichtpunkte. Keine Clipart, kein Schnee-Overlay.
- Ton: drei selbst erzeugte Akzente (Shimmer auf Lichtstreif, Whoosh auf Wachsen der Karte, Whoosh auf Button-Morph, Shimmer am Ende) = 4 Sounds in 14,6 s, im Budget.
- Lautheit: Mischung −14,1 LUFS integriert, Spitze −3,6 dBFS. Fassung ohne Musik enthält nur die Akzent-Sounds (−24 LUFS, gleicher Pegel wie in der Mischung), damit später andere lizenzierte Musik daruntergelegt werden kann.

## Selbstkritik und Korrekturen (Kontaktbogen-Runden)
| Runde | Befund | Korrektur |
|---|---|---|
| 1 | Wortabstände zu eng („Nochkein Geschenk“), wirkte wie ein Satzfehler | Wortabstand +12 % der Schriftgröße |
| 1 | Gelbe Bänder blieben beim Wachsen der Karte über dem Foto stehen (4,3 s) – unruhig, „Overlay-Look“ | Bänder blenden in 0,2 s mit dem Wachsen aus |
| 1 | Labels „Politur.“ / „Keramik.“ auf hellen Fotos kaum lesbar (weiß auf weiß) | Kopfverlauf kräftiger und tiefer (bis y 50 %), Schatten unter Labels |
| 1 | Karte mit Logo/„Gutschein“ wurde beim Wachsen verzerrt sichtbar, „Schenk Glanz.“ überlagerte das Foto | Details verschwinden schon beim Ansetzen (3,93 s), Text geht vorher |
| 2 | Alle Wechsel neben dem Takt | Zeitblock auf das Beat-Raster der Musik gelegt |
| 2 | „Außen.“ fehlte bei 4,75 s (Label hing am falschen Zeitblock) | Labels und Verlauf unabhängig vom Bildblock gezeichnet |
| 2 | Leerer Moment bei 13,1 s (nur gelbe Pille) | Logo 0,2 s früher |
| 2 | „ab“ vor den Preisen zu klein (28 px) | 31 px |
| 3 | Teamfoto mit Doppelbild (Keramik schimmerte 0,4 s durch) | Flutung auf 0,28 s verkürzt |
| 3 | Team-Überschrift lag mit der Oberkante bei 14 % (über der sicheren Zone) | auf y 372 / 446 verschoben |

## KI-Merkmale, gegen anti-slop §7 geprüft
- Keine Milchglas-Karten, keine kursive Serife, kein Inter (Clash Display + Satoshi), kein Glitch, keine Emoji, kein Zoom auf jedem Schnitt.
- Easing nicht überall gleich: out-expo für Formverwandlungen, out-quint für Text, in-cubic für Abgänge, Sinus für Drift; Wortversatz mit ±15 % Zufall.
- Off-White #F3EEE6 statt Reinweiß, leichtes Korn und Vignette.

## Offene Schwächen (ehrlich)
- Fotos sind 720×1280 und werden auf 1080×1920 hochskaliert: bei Vollbild leicht weich (v. a. Spiegelung und Abperleffekt).
- Ich kann das Video nicht abspielen und die Musik nicht hören. Geprüft sind Standbilder, Beat-Raster und Lautheit, nicht der Fluss bei echter Wiedergabe.
  Bitte einmal am Handy mit Ton ansehen (besonders: wirkt der Musik-Einsatz bei 1,5 s, ist die Preis-Liste lang genug lesbar?).
- Preiskarte enthält 6 Zeilen in 2,6 s Standzeit: für eine Einblendung viel Text, aber als Liste lesbar.
- Fremde Marken sind auf echten Kundenfotos beiläufig sichtbar (Mercedes-Stern, AMG, Poliermaschine) – Dokumentation der eigenen Arbeit, nicht Werbeträger.
- In der Spiegelung des schwarzen Lacks ist eine Person (Fotograf) sehr klein und nicht erkennbar zu sehen.
- Der Feed-Ausschnitt 4:5 schneidet oben/unten je 285 px ab; Hook, Karte, Preise und Button liegen alle innerhalb.
- CC-BY-Nennung der Musik muss in den Anzeigentext oder den ersten Kommentar.
