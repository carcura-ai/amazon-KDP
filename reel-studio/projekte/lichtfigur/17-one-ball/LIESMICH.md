# Partikel-Simulation (Technik-Vorbild: Reel DhQUtEmBW9D, @twistcubed)

Nur die Mechanik ist übernommen; Code, Farben, Zähler, Ton und Schleife sind eigen. Noch nicht im `postplan.json`.

1. `g++ -O3 -march=native -ffast-math -w sim.cpp -o sim`, `./sim info > ev.json` (Zeitpunkte und Anzahl der Kugeln)
2. `python3 ton.py ev.json t.wav` (numpy, scipy) → `volume=5dB`, dann Limiter 0.74
3. `python3 zaehler.py ev.json z.ass`
4. `./sim raw f0 f1` gibt rohe Bilder (1080×1920, 60 B/s) aus; 4 Teile parallel (0, 1100, 1700, 2180, 2610) → ffmpeg, zusammenfügen, `ass=z.ass`

Neue Fassung: `C` (Farben), `target()` (Anzahl), `P` (Takt), `PH0` (Startwinkel), `sd` (Zufall).
