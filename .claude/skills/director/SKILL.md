---
name: director
description: Direct any animation or motion video Claude builds (HTML/CSS, GSAP, Three.js, canvas, Remotion, HyperFrames, Blender) like a film studio would. Use whenever the user asks Claude to animate something, make a motion graphic, explainer, reel, intro, logo reveal or any short animated video, even from a one-line idea.
---

# Director

> **Projekt-Vorrang (Carcura/amazon-KDP):** Sichere Zonen, Formular-Karte in Stories (wichtige Inhalte nur 14–60 % der Höhe),
> Lautheit −14 LUFS und alle Regeln aus `CLAUDE.md`, `reel-producer` und `motion-design` gehen vor. Dieser Skill ergänzt sie
> als Regie-Checkliste (Bewegung, Licht, Kamera, Ton) und gilt auch für Blender-Szenen und Nicht-Carcura-Ideen des Nutzers.

A one-line idea leaves Claude to guess a thousand choices, and it guesses safe every time. This skill makes those choices on purpose before any code is written: movement, light, camera and sound. Follow the four passes in order, write the direction sheet, then build.

## 0. Read the idea

From the user's line, decide and write down in one sentence each:

- **Subject**: the one thing the viewer should look at (a character, product, logo, number).
- **Feeling**: one word (calm, epic, playful, tense, premium).
- **Length and format**: default 8–15 s, 9:16 for reels, 16:9 otherwise, 30 fps.
- **Beats**: 3–6 moments, each 1–3 s, with one change per beat (enter, reveal, transform, climax, settle).

**Projektregel (Interview-Modus, CLAUDE.md, 21.12.2026):** First search the web for 3–6 references and show what can be
rebuilt or improved. Then interview the user in rounds (1–4 questions each, options with a recommendation) until subject,
feeling, beats, look, movement, camera and sound are clear, and show stills before the expensive render. Pick defaults
yourself only when the user says "keine Fragen" / "mach einfach".

## 1. Movement

Nothing real moves at one steady speed. For every animated element, choose these on purpose:

| Rule | What to do | Default |
| --- | --- | --- |
| Ease in and out | Never `linear` for motion. Entrances decelerate, exits accelerate. | enter `expo.out` / `cubic-bezier(.16,1,.3,1)`, exit `power2.in` |
| Anticipation | Before a big move, a small move the opposite way (squash, pull back, dip). | 15–25% of the main move, 0.15–0.3 s |
| Follow-through | Loose parts (hair, tails, tentacles, cloth, text letters) keep moving after the body stops and settle with overshoot. | drag each part 2–6 frames behind, 1–2 damped wobbles |
| Squash and stretch | Stretch along fast motion, squash on impact. Keep volume (sx × sy ≈ 1). | 0.8–1.25 range |
| Arcs | Living things move on curves, not straight lines. | path or offset y with a sine |
| Overlap and stagger | Never start everything together. | 0.02–0.06 s per item |
| Timing contrast | Fast actions against slow holds. A beat with no hold has no weight. | hold 0.4–1 s after every big move |
| Idle life | Nothing fully freezes: slow breathing, float or drift. | 1–3 % scale or 4–12 px |

## 2. Light

The eye goes to the brightest, highest-contrast spot. Direct it there.

- **One focal point per beat.** Brightest value and strongest colour on the subject only; everything else is at least 30 % darker or desaturated.
- **Light has a source.** Pick a direction (key light top-left, rim light behind) and keep it consistent. Add a soft pool of light behind the subject.
- **Depth in three layers.** Dark background with a gentle gradient or vignette, mid-ground details, bright foreground subject. Small floating particles sell depth.
- **Glow with restraint.** Glow the core of the subject, not the whole frame. Use additive blending for highlights, never on text.
- **Palette.** 1 dominant dark, 1 brand colour, 1 accent used only for what matters. Text is near-white on dark or near-black on light.
- **Light changes tell the story.** Dim to set up, flare on the reveal, settle after.

## 3. Camera

A locked camera feels like a slide. Move it with intent:

- **Push in** (scale 1 → 1.05–1.1) slowly during tension; **punch in** (1.07 → 1 over 0.6 s, `expo.out`) on a key word or hit.
- **Parallax**: background moves 20–40 % of the foreground speed.
- **Framing**: subject on the centre line or a third; keep text out of the top 250 px and bottom 400 px on 9:16 (Carcura-Anzeigen: stricter project rule 14–60 % height applies).
- **Cuts and transitions**: cut on action; use match cuts, wipes or whip pans that follow the motion direction. One transition style per video.
- **Small shake** (2–6 px, 0.2 s) only on impacts.

## 4. Sound

A move with no sound has no weight. Plan sound in the same pass as motion:

- **Hit list**: every entrance gets a whoosh, every landing a low thud, every reveal a riser into an impact, UI pops get clicks, counters get ticks.
- **Sync**: SFX land on the exact frame of the visual hit (± 1 frame).
- **Music bed** at −20 to −24 dB under voice; duck it under speech; cut it to silence for one beat before the climax for contrast.
- **Voice** (if any) drives the edit: cut visuals on the stressed word.
- Use licensed, generated or self-made sounds only.

## 5. Direction sheet (write before code)

Output this table, then build exactly what it says:

| Beat | Time | On screen | Movement | Light | Camera | Sound |
| --- | --- | --- | --- | --- | --- | --- |

## 6. Build rules

- Drive every animation from one master timeline (GSAP timeline or a time variable) so it can be scrubbed and rendered frame by frame. No `setInterval`, no `Math.random()` at render time: seed any randomness.
- Animate transforms and opacity, not `top`/`left`/`width`.
- Typography moves too: reveal text word by word or letter by letter with a mask, emphasise the key word with colour, weight or a second typeface, and let it react to the action (a word that "jumps" jumps).
- Keep one idea per beat; cut anything that does not serve the subject.

## 6b. Gelernt aus „Master Animated Shorts“ (Talha Clips, 21.12.2026) – gilt für jedes Video

Animierte Erklär-Shorts mit Figuren: Skill `master-animated-shorts` vollständig anwenden. Für alle anderen Videos (Reels, Carporn, Blender, Anzeigen) gilt daraus:

- **Echte Referenzen je Einstellung:** vor dem Bauen 2–4 echte Fotos/Videos pro Set und Hauptobjekt suchen, URL + nachzubauende Details im Regieblatt notieren, Standbilder damit vergleichen. Kein Objekt ohne Referenz gilt als fertig.
- **Eine sichtbare Lichtquelle pro Einstellung** (Lampe, Fenster, Scheinwerfer, Bildschirm); sie leuchtet, beleuchtet, zeichnet die Kante, wirft den Schatten und spiegelt sich im Boden. Schatten farbig (blau-violett), nie grau oder schwarz.
- **Kamera nie stehend,** alle 2–4 s eine neue Bildidee (harter Schnitt, schneller Schwenk ~0,5 s, Vordergrund-Wischer, Fahrt durch). Schärfentiefe bei jeder Einstellung, Vordergrund unscharf als Rahmen.
- **Bewegung: Halten – Ausholen – kurze schnelle Bewegung – Halten.** Kein Dauerwackeln, kein Überschwingen; Energie trägt die Kamera, nicht das Objekt.
- **Erstes Bild zeigt schon das Merkwürdige, in Bewegung,** ohne Aufblende aus Schwarz. Ende hart: letztes Wort/Bild ≤ 1,2 s vor Schluss, kein Abspann.
- **Jede gesprochene Behauptung ist im Bild, wenn sie fällt.** Erklärungen in der Welt (Schilder, Zettel, Querschnitt), keine Infografik-Einblendungen.
- **Prüfschleife:** nach jeder Korrekturrunde ein Standbild **jeder** Einstellung (Anfang, Mitte, Ende) ansehen: Objektiv nicht verdeckt, nichts abgeschnitten, nichts zu dunkel, nichts durchdringt sich, Kamera nicht im Objekt. Erst dann rendern.
- **Ton:** jedes physische Ereignis bekommt Ursache – Weg – Aufprall – Nachklang; pro Ort ein eigenes Grundgeräusch; −14 LUFS, Spitze < −1 dBTP; Spuren getrennt aufheben, damit man später einzelne Sätze schneiden kann.
- **Ehrlich berichten:** was recherchiert, was erfunden, was nicht geprüft (Ton gehört, Bewegung im Lauf).

## 7. Self-check before delivering

Score 1 point each; fix anything under 8:

1. Nothing moves linearly.
2. At least one anticipation and one follow-through.
3. One clear focal point in every beat.
4. Background, mid-ground and foreground read separately.
5. The camera moves at least twice on purpose.
6. Every hit has a sound (or a sound cue list if audio is out of scope).
7. There is at least one hold and one contrast moment.
8. Text is readable at phone size and inside safe zones.
9. The first frame already shows the subject.
10. The ending settles and holds at least 1 s.
