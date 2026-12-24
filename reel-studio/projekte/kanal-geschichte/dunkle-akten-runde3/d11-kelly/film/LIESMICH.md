# Dunkle Akte – Film-Quellen
Gleiche Technik wie Akte 01/02 (siehe ../../../01-koepenick/film/LIESMICH.md): Remotion + three, Figuren als Karten in einer beleuchteten 3D-Welt.
Hier liegen nur die für diese Akte geänderten Dateien (cues, cast, chars, world, Scene). Restliche Module wie in Akte 01.
Zusätzlich in Video.tsx (nicht hier abgelegt): Reihen-Stempel „DUNKLE AKTE 0x“ klein im Hook (0–2,2 s, oben 300 px),
groß am Ende ab T.ende (+0,25 s; D01: T.nicht + 0,75 s), knallt von 1,7 auf 1, −5°, Rostrot #B8402C, Zeile „GELÖST“, „UNGELÖST“ bzw. „WAHR ODER ERFUNDEN?“ (D10/D11: ab T.frage).
words.json = voice/words.json. Ton: mix.py → public/mix.wav. Render: render_all.sh (3 Worker, fortsetzbar, Länge = letztes Wort + 1,6 s).
D11: statt des kleinen Stempels steht in 0–2 s groß „WAHR / ODER ERFUNDEN?“ (Haken in Video.tsx), Speed-Lines nur in Einstellung 13. guns.json = voice/guns.json nach src/ kopieren.
