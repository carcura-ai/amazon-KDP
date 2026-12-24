# Carcura Weihnachtsgruß 2026 – Instagram-Story (9:16, 12,5 s)

Roter Porsche mit neon-gelber Geschenkschleife in der Garage, Lichterkette, Schnee vor dem offenen Tor.
Stimme: „Frohe Weihnachten! Danke für euer Vertrauen in diesem Jahr. Wir wünschen euch und euren Familien schöne Feiertage. Alex und Richy von Carcura.“

| Datei | Zweck |
|---|---|
| `../../../3d-studio/modelle/weihnachten_schleife.py` | Blender-Szene (baut auf `carporn_v2.py` auf), Regieblatt im Kopf der Datei |
| `text.py` | Textebene (Clash Display / Satoshi), Wörter auf dem gesprochenen Wort |
| `mix.sh` | Tonmischung: Stimme + „Jingle Bells Calm“ geduckt + Lichtschalter + 2 Whooshes |
| `bauen.sh` | Bilder → 30 fps → 1080×1920 → Text → Ton |
| `voice/` | `take1.txt`, `words.json` (Audio nicht im Repo) |

## Ablauf
1. Rendern: `blender -b --python weihnachten_schleife.py -- --assets <garage/assets> --car <porsche.glb> --res 720x1280 --samples 10 --frames 1-375 --jedes 2 --out frames/`
   (ca. 30 s pro Bild auf 4 Kernen; jedes 2. Bild, der Rest wird per Bewegungs-Interpolation ergänzt)
2. `mix.sh "<Jingle Bells Calm.mp3>" mix.wav`
3. `bauen.sh frames/ <fonts> mix.wav weihnachtsgruss.mp4`

## Lizenzen
- Musik: „Jingle Bells Calm“, Kevin MacLeod (incompetech.com), CC BY 4.0 – im Video am Ende genannt.
- 3D-Auto: „(FREE) Porsche 911 Carrera 4S“, lionsharp / Sketchfab, CC BY-SA 4.0 – im Video am Ende genannt.
- Garage: Poly Haven (CC0). Geräusche: freesound.org (CC0) und eigene Sammlung. Stimme: ElevenLabs (KI) → beim Posten „KI-Info“ einschalten.
