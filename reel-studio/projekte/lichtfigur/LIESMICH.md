# Reihe „Lichtfigur“ – weiße Figur auf Schwarz, Gold nur für Geld und Zähler (Test, Englisch)

Anlass: Nutzer will „so eine Art Video“ wie @cryothum (24.12.2026). Übernommen sind nur Techniken (Zähler ab Bild 1, ein Sinnbild je Satz, Kurzfazit, Ende führt zum Anfang), keine Szene, kein Text.
Eigenes Aussehen: Figur mit Beinen, goldene Krawatte, Gold als einzige Farbe, Untertitel.

| Datum | Entscheidung des Nutzers |
|---|---|
| 24.12.2026 | Rendern von Dunkle Akte 13 abgebrochen, dieses Video hat Vorrang (D13 ist fertig gebaut, nur nicht gerendert) |
| 24.12.2026 | Thema „Quiet people win deals“, Look Schwarz-Weiß + Gold, Stimme ruhig und tief, männlich (Steven, `VMCgCMbBs53ElBxVD4VB`) |

Technik: `film.js` zeichnet alles auf Canvas, abhängig nur von der Zeit; `render.mjs still <s…>` für Standbilder, `render.mjs vid <von> <bis> 60 <datei>` für Teile (4 parallel); `mix.py` erzeugt Musik und Ton.
Fakten: Die Studie zeigt bessere Ergebnisse für beide Seiten nach Pausen ab 3 s, nicht einen größeren Anteil für den Schweigenden. Nie „der Stille bekommt mehr“ behaupten. Quelle: pubmed.ncbi.nlm.nih.gov/33764081

## Stand 24.12.2026: feste Reihe

| Entscheidung | Wert |
|---|---|
| Stimme (neue Videos ab 13, Alex 28.12.2026: „Nimm 5, etwas langsamer“) | Jessa, ElevenLabs `yj30vwTGJxSHezdAGsv9`, speed 1.06, `kit/gen-jessa.py`, rund 150 Wörter/Min. (01–12: Harper `c1uwEpPUcC16tq1udqxk`; Marlowe verworfen) |
| Musik (neue Videos ab 13) | Musik A, `vorrat/ton/musik-a.mp3`, Generator `kit/musik-a.py` |
| Aufbau | Bauregeln in `VIRAL-REGELN.md` |
| Musik (Nutzer: „immer dieselbe, aber geile Musik“ wie beim Vorbild) | Track B2, langsamer Phonk, 92 BPM, Moll, viel Tiefbass; erzeugt mit `kit/musik.py`. Datei nicht im Repo |
| Länge | 45 bis 50 s |

- Vorbild gemessen: Moll, etwa 90 bis 100 BPM, starker Tiefbass, wenig Höhen, wechselnde Tracks. Seine Musik nie übernehmen.
- **Musikrechte:** ElevenLabs Music im Starter-Tarif nur für normale Beiträge, nicht für bezahlte Werbung, gesponserte Beiträge oder Kundenaufträge (elevenlabs.io/eleven-music-v1-terms, vor Werbung neu prüfen).
- Ablauf je Video: `take.txt` → `kit/gen.py` → `film.js` (Szenen) → `sheet.sh` → `sfx.json` + `kit/mix.py` → `vid.sh` → `chk.py`.
- Belege: 02 73/27 → 31/69 % (Anteil unter denen, die wählten); 03 Aussage der Forscher (34 → 39 $: ein Drittel mehr, 44 $ kein Unterschied); 04 Rad 10/65 → 25/45 %.

## Runde „Crazy Money“ (Nutzer am 24.12.2026: „genau solche Videos wollen wir haben, mach noch mehr mit Crazy Money Sachen“)

- Folgen 05 Penny, 06 81 Billionen, 07 Pengő. Stimme, Musik und Look sind damit bestätigt.
- Namensvorschlag für den eigenen Kanal: `countthezeros` (am 25.12.2026 kein Profil gefunden; vom Nutzer noch nicht bestätigt).
- Belege: 06 Verdopplung der US-Wirtschaft mit rund 29 Bio. $ gerechnet; Bank im Video nicht genannt. 07 Quellen nennen 11 bis 16 Stunden je Verdopplung, deshalb „less than a day“.
- Nächste Ideen (noch zu prüfen): Eiffelturm zweimal verkauft, 10.000 Bitcoin für zwei Pizzen, Tulpenzwiebeln.

## Referenz-Reels des Nutzers (25.12.2026) – nur Thema und Technik, eigene Texte und Bilder

| Reel | Likes | Thema | Eigene Folge (Vorschlag) |
|---|---|---|---|
| nulpnkt Df2W5mRtTIu | 23.761 | Klassenbester gegen Sitzenbleiber, Angst vor Fehlern | The A student works for the C student |
| mindmotion02 DgBAzyAxSq4 | 21.107 | Einer klettert weiter, alle folgen; ohne Sprache, 28 s | Never quit, wortlos |
| nulpnkt DfiXLtau5Po | 16.089 | Umfeld, Studie zu Lotto-Nachbarn in Kanada | Your neighbor wins the lottery. You go broke. |
| pureobsession.animated DgN4vAGRAUw | 10.851 | 2 Uhr nachts, ein Jahr später; ohne Sprache, 25 s | 2 a.m., wortlos |
| nulpnkt Df49i4bN198 | 3.039 | 500 € Rate gegen Aktien | The $500 car payment |
| wendepnkt DgXx7BqoN2D | 2.321 | Tesla als Dienstwagen | nur deutsch sinnvoll (deutsches Steuerrecht) |
| mr.monocle55 DgVrzVcNK1Y | 1.952 | Lagerboxen vermieten | Rich people buy empty boxes |
| mindmotion02 DhN5RXcNzFi | 103 | Neujahr, bezahlte Werbung | – |

Dgy7690N2OP und Df5LJlOtXKC waren gesperrt (HTTP 429), noch ansehen. Profilbild: `profilbild/pb.mjs` (3 Fassungen, Empfehlung goldene Null).

## Musik nach Referenz (Nutzer am 25.12.2026: „Musik aus den geschickten Videos nehmen“)

- Tonspuren fremder Reels werden nicht herausgeschnitten (Urheberrecht). Weg: eigener Track C1 (84 BPM, a-Moll, schwerer Subbass, Einsatz bei 11,4 s auf den Wendepunkt gelegt, `kit/musik-c1.py`) plus Fassung **ohne Musik** (`mix.py - ton_ohne.m4a`), auf die der Nutzer den Originaltitel in Instagram legt.
- Titel steht im Einbettungscode `/reel/<id>/embed/captioned/` unter `artist_name`/`song_name`: purc „two faced“ (Dg-jPSZxIsc, 8.938 Likes), Txmy „Solace“ (DgXU4W1ISQS), MC DA$ILVA, ARXF „FUNK ZAFIRA“ (DhN5RXcNzFi), kaathy „Everything in Its Right Place (Instrumental Slowed)“ (DgVrzVcNK1Y). Die übrigen Reels: nur „Original audio“.
- Belege 08: Stanley, 733 Antworten, Schnitt 2,9 (Umfrage, Überlebensverzerrung). 09: Kanada, +1.000 C$ = +2,4 %. 10: Experian Q2 2026 765 $; 240 Raten = 183.600 $, bei 7 % p. a. monatlich 398.509 $.
- Nachtrag: Alex hat sich für die Reihenmusik entschieden („Erstes Lied“). 08 bis 10 sind darauf umgestellt, C1 ist nur Reserve.

## 13 Same average (28.12.2026, Wunsch: „genau dieselbe Stimme und Musik“ wie Reel Df4uhUbNm4d, cryothum)
- Gemessen am Reel: 68 s, 186 Wörter/Min., Stimme weiblich, Tonhöhe Mitte rund 200 Hz; Musik c-/g-Moll, 74 bzw. 112 BPM, rund 76 % der Energie unter 120 Hz, ab etwa 33 s deutlich lauter.
- Dieselbe Stimme war unter 866 geprüften ElevenLabs-Stimmen nicht dabei (bester Wert 0,79 bei gleichem Modell, Harper 0,66; dasselbe Reel gegen sich selbst 0,97). Kein Klonen, Originalmusik nicht übernommen.
- Wahl des Nutzers: Stimme 1 Marlowe (`bw7U2BkuPkNT7YOsif4t`, speed 1.13) und Musik A (`kit/musik-a.py`, Titel M1; danach Bass −5 dB, Mitten +13 dB, bis „But watch the money“ leiser). Gilt für dieses Video; Stimme später durch Jessa ersetzt, Musik A bleibt Standard.
- Rechnung: 10.000 × 1,05^20 = 26.533 $; 10.000 × (1,5 × 0,6)^10 = 3.487 $.
- Mall-Studie zu Geldsorgen (13 IQ-Punkte) geprüft und verworfen: Ergebnis umstritten.

## 14 bis 16 (28.12.2026, Machart der Referenzkanäle, eigene Inhalte)
- 14 Dollar-Auktion: Martin Shubik, Journal of Conflict Resolution 1971 (dort mit 1-$-Schein, hier auf 100 $ übertragen). 15 Rätsel vom fehlenden Dollar: 25 + 2 + 3 = 30. 16 Taschenrechner: Tversky/Kahneman, Science 1981, Problem 10, 68 % gegen 29 % (im Original nachgelesen).
- Schnellere Szenenfolge (etwa alle 2 s), Schleife, Aufforderung zum Verschicken in der Beschreibung. Wirkung im Wochenlauf 03.01. mit 02, 09, 10 vergleichen.
- **Stimme gewählt (28.12.2026):** Nr. 5 Jessa aus 8 Proben, etwa 12 % langsamer als die Probe. 13 bis 16 neu vertont und Bilder angepasst. Musik für Videos über 59 s mit `kit/musik-lang.py` verlängern.
- Nach dem Reel über offene Schleifen: 13 („Which one?“, „How?“) und 16 („Then they changed one number.“, „Why?“, „And it gets expensive.“) ergänzt; 14 und 15 hatten die Kette schon. Regel in `VIRAL-REGELN.md`.

## Monatsvorrat Januar 2027 (Folgen 19–38, gebaut 30.12.2026)

- Kurze Bauform: `take.txt` → `kit/gen-jessa.py` → `film.js` mit den Bausteinen aus `kit/mehr.js` (`S('stichwort#n', t=>{…}, 'wort:geräusch')` je Szene, am Ende `END()`) → `kit/bogen.sh <ordner>` (Länge, `sfx.json`, Kontaktbogen `s.jpg`) → `kit/fertig.sh <ordner>` (rendern, mischen, `vorrat/`) → `kit/chk.py`, `kit/vorabcheck.py`.
- `bogen.sh` meldet `SZENE` (Szene kürzer als 0,25 s) und `STICHWORT` (Wort liegt außerhalb der Szene). Beide müssen leer sein. `#n` zählt das n-te Vorkommen des Worts im ganzen Text.
- Die letzten 0,6 s zeigen wieder Bild 1 (Schleife).
- Quellen stehen je Folge in `BESCHREIBUNG.md`. Im PDF nachgelesen: 19 (Science 1981), 23, 32, 36. Aus Zweitquellen: 20, 22 (Wikipedia). 24: Höhe der Verluste ist Legende, im Video „the story says“. 37: 72 % nur in drei Ländern gemessen, steht in der Beschreibung.
- Simulationen: `18-simulationen/` (18a–c) und `39-simulationen-2/` (39a–d).
