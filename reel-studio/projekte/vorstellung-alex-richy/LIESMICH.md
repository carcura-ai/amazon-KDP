# Vorstellungsvideo „Alex & Richy“ (17.12.2026)

9:16, ≈27,4 s, 30 fps. Stimme ElevenLabs (KI), Take k2 („Karkura“, „Ritschi“). Musik und Effekte selbst erzeugt (`ton.py`), −14,8 LUFS.
Bildquellen: eigene Fotos aus `carcura-assistent/website-bilder` (Freisteller mit rembg) + 3 Fotos von Alex (17.12.: M2 im Schaum = Handwäsche, Wohnmobil, Anhänger). Kennzeichen und fremde Logos/Schriftzüge auf dem Anhänger weichgezeichnet. Keine Fremd-Assets.

## Ablauf
0–2,8 s Einstieg C (reine Animation, Nutzer 18.12.): „Hundehaare? Kaffeefleck? Kratzer? Leasing?“ schlagen im gelben Kasten ein (Kamerastoß, Schwarzblitz) → Stille → „Kein Problem.“ → Kreis wird Rolltor, Tor fährt hoch · Team (2.5D) · M2 in der Halle mit Lichtstreifen ·
Leistungen als gelbe Schlagworte (Iris in Keramik, ein Reißschwenk zu Leasingrückgabe) · Chat „Wir finden einen Weg.“ · Logo + „Walterschen · 45 km Umkreis“.
Alles Wichtige zwischen 14 % und 60 % der Höhe; kein eigener CTA-Knopf (Formular-/Chat-Karte).

## Bauen
`node render.js video ausgabe/frames ausgabe/vorstellung_stumm.mp4` → `python3 ton.py` → mux (siehe Verlauf).

## Anzeigentext (Entwurf)
Das sind Alex und Richy von Carcura aus Walterschen.
Innenraum, Handwäsche, Politur, Keramik, Tierhaare, Leasingrückgabe – sogar Wohnmobile und Anhänger.
Schreib uns kurz, was dein Auto braucht. Wir finden einen Weg.
Hinweis: Die Stimme im Video ist KI-generiert.

## Ton im Einstieg: nur echte Aufnahmen (Freesound, CC0, keine Namensnennung nötig)
Nutzer 18.12.: „keine typischen KI-Sounds“. Datei `ausgabe/hook_C.wav` aus `hooks_ton.py`.
- Autotüren: mandymatz (freesound.org/people/mandymatz/sounds/424031), Sheyvan (…/Sheyvan/sounds/474048), Metalltür kyles (…/kyles/sounds/407301)
- Metallschlag: JeffPearson (…/JeffPearson/sounds/850040) · Hochdruckreiniger: richwise (…/richwise/sounds/580534) · Rolltor: nicola_ariutti (…/nicola_ariutti/sounds/335364)
Varianten A (Lichtzeichnung) und B (Wirbel) liegen in `hooks.html`, verworfen.
