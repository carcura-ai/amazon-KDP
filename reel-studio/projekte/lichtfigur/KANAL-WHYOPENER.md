# The Whyopener (ab 01.01.2027, vorher countthezeros)
- Name: **The Whyopener**, Benutzername `thewhyopener` (Instagram + YouTube; am 01.01.2027 per Seitenabruf kein Konto gefunden, endgültig erst bei Eingabe). Verworfen: Little Whys (Kanal mit ~3,2 Mio. Abos), Weird On Purpose (Instagram-Konto mit gleichem Thema).
- Profilbild: `profilbild/whyopener-profilbild.jpg`, Quelle `profilbild/whyopener/film.js`.
- Look: echte 3D-Szenen (three.js), Querschnitte, je Folge eigene Farbwelt und eigene Gegenstände. Text nur 14–60 % der Höhe.
- Stimme: Steven (`kit/gen-steven.py`). Musik: selbst erzeugt, rechtefrei (`kit/musik-wop.py`, Varianten 0–3).
- Ablauf: `take.txt` → `gen-steven.py` → `schnitt.py` (kürzen) → `film.js` → `why.mjs sheet` → `why.mjs vid 4` → `why-mix.py` → `why-check.sh`. Rendern dauert rund 6 Min. je 50 s. Braucht `npm i three@0.180` (Pfad über `THREE=`) und `pip install scipy faster-whisper`.
- Posten: nur Buffer, Instagram 6b3802d7ff36e1dda277b275, YouTube 6b37ff36ff36e1dda2778597. Seit dem bezahlten Tarif nimmt YouTube automatische Posts an.

| Folge | Instagram | YouTube |
|---|---|---|
| 41-plane-window | online 01.01. 22:16, instagram.com/reel/Dhqvq8rhkux | online 01.01. 22:15, youtube.com/shorts/Hy7kpqbvwj4 |
| 42-pen-cap | online 01.01. 23:01 | online 01.01. 23:00 |
| 43-escalator-brush (neu: Andrew + Figur) | geplant 02.01. 20:00 | geplant 02.01. 20:00 |
| 44-tape-hook (neu: Andrew) | geplant 03.01. 20:00 | geplant 03.01. 20:00 |
| 45-padlock-hole | geplant 04.01. 20:00 | geplant 04.01. 20:00 |
| 46-golf-dimples | geplant 05.01. 20:00 | geplant 05.01. 20:00 |
| 47-manhole-round | vorgesehen 06.01. 20:00 | vorgesehen 06.01. 20:00 |
| 48-keyboard-bumps | vorgesehen 07.01. 20:00 | vorgesehen 07.01. 20:00 |

Stand 01.01.2027: Umbenennung auf beiden Konten von Alex erledigt und öffentlich geprüft (YouTube-Kanal-ID UC0EpgfzQAVrWPZhTMiAagTw). Buffer zeigt noch den alten Namen, Verbindung steht, gleiche Kanal-IDs.

Prüfung 01.01. 22:30: 41 auf beiden Kanälen veröffentlicht, 42 für 23:00 fehlerfrei geplant. Auffällig: Buffer meldet beim veröffentlichten YouTube-Video `isAiGenerated: false`, geplant war `true`. Hinweis auf KI-Stimme steht in der Beschreibung; Schalter in YouTube Studio prüfen.

## Stil ab Folge 44 (Alex, 01.01.2027, nach Reel DhTMSVVSvGR)
- Feste Figur „Why“ (Fragezeichen mit Glubschaugen, `kit/why-figur.js`): schaut immer auf das, was wichtig ist, staunt, hüpft auf das Stichwort.
- Große Untertitel, 1–3 Wörter, aktuelles Wort gelb (das Wort `GROSS` im Kommentar von `film.js` schaltet sie ein).
- Schnitt etwa alle 1,5–2 s. Kein Köder-Aufruf („Kommentiere …“).
- Vergleich: 41–43 (alter Stil) gegen ab 44, frühestens nach 48 Std. und mit mindestens drei Folgen je Stil.
- Earshot (github.com/Leonxlnx/earshot, Soundeffekte): noch nicht geprüft und nicht installiert.
- **Stil von Alex freigegeben am 01.01.2027 („Stil passt so“):** gilt für alle neuen Folgen, Muster ist 44-tape-hook.
- Geplante Aufgabe „Whyopener: Videos bauen und prüfen“: mittwochs und samstags 13:17 Uhr, je bis zu 2 Shorts.
- **Ton ab Folge 45 (Alex, 02.01.2027):** vor dem Mischen Skill `team-audio` anwenden, `TON.md` je Folge. Geräusche bevorzugt mit Earshot (Basispaket, `pip install` aus dem geprüften Commit 613c867 in eigene Umgebung, kein Gemini-Schlüssel, nicht als Plugin).
- **Feste Stimme ab Folge 45 (Alex, 02.01.2027: „Stimme eins, aber mit mehr Emotionen, mehr Betonung, mehr Wirkung“):** Andrew `gUABw7pXQjhjt0kNFBTF`, Modell `eleven_v4`, `kit/gen-andrew.py`. Regie in take.txt: [intrigued], [urgent], [laughs softly], [astonished] …, Betonung in GROSSBUCHSTABEN, Kunstpausen mit „...“. Je Satz höchstens eine Anweisung.
- **Stärke: Stufe B (Alex, 02.01.2027: „Nimm b“)**, stability .3 im ganzen Video, je Satz höchstens eine Regieanweisung, kein Flüstern und kein Keuchen wie in C. Steven nicht mehr verwenden.
- 02.01.2027: 43 und 44 auf Wunsch von Alex neu vertont (Andrew, `TON.md`, Earshot). Alte Fassungen: `vorrat/*-steven.mp4`, Texte in `alt/`. Mischer hält jeden Satz mindestens 8 dB über Musik und Geräuschen.
