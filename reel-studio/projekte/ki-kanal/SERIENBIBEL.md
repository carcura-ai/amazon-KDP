# UNLOOPD – Serienbibel (vor jeder Folge lesen · Stand 30.11.2026)

Gilt zusammen mit FIGUR-GLITCH.md (Look, Stimmen), PRODUKTION.md (Ablauf), DRAMATURGIE.md.
Status-Begriffe: **gepostet** · **fertig** (freigegeben, Datei geliefert) · **geplant**.

## Figuren (bestätigt)
| Figur | Merkmale (Referenz) | Stimme (seed_audio) | Weiß / Haltung |
|---|---|---|---|
| Glitch | Look B `52c15689…`, Blatt `c3bdadaa…`; breit, dunkle Locken, Kette, Brille | Knox `195e386a…` | weiß alles; lässig, trocken |
| Chef | grauer Billiganzug, schwitzt, zeigt auf Uhr | Desmond `563f728c…` | weiß: Glitch hat Meeting abgelehnt (F1) |
| Büro-Kollegen (2) | beige Hemden, sprechen im Chor | Benji `e6f9b893…` (3-fach) | Skript-Sätze, kein Gedächtnis |
| Mutter | kurzes braunes Haar, beige Bluse | Helena `3c2b83c0…` | NPC; erlebt F2 mit |
| Tante | grauer Bob, grauer Cardigan | Petra `0c63637d…` | NPC; prahlt mit Sohn (70 h) |
| Onkel | braunes Haar, beiges Hemd | Emmett `3c7d32be…` | NPC; „kein Urlaub seit 6 Jahren“ |
| Oma | weißer Dutt, **roter** Cardigan, einzige farbige Figur; Glitch-Umriss seit F2 | Mabel `fa64fba4…` (echt, verschmitzt) | **erwacht (F2)**; will mit Glitch los |
Regel: NPCs klingen flach, Erwachte und Glitch klingen echt.

## Orte (bestätigt)
- **Büro** (F1): grau-beige Großraum, Wanduhr, Glitchs Stuhl blau. Ausgang zum Dach (Sonnenuntergang).
- **Elternhaus** (F2): grau-beiger Essraum, Hängelampe, Rechtecktisch. Sitzordnung: Glitch vorne Mitte (Kamera-Ende),
  Mutter + Tante Fensterseite links, Onkel rechts, Oma am Kopfende hinten. Master `4f2b5523…` (folge-02/master.png).

## Was passiert ist (fertige Fassungen)
1. **F1 Monday.exe (gepostet):** Montag 9:01, Glitch (weißes UNLOOPD-Shirt) lehnt Pflicht-Meeting per DECLINE ab, NPCs frieren ein,
   er geht aufs Dach. Chef bleibt allein: „Mandatory… meeting…“. Offen: Chef will Glitch zurück im Skript.
2. **F2 Family Dinner (fertig):** Abend, Glitch (schwarzes QUEST-DECLINED-Shirt) beim Familienessen, „Whatever I want.“ – „Exactly.“
   Oma erwacht, „Take me with you.“ – „Pack light, grandma.“ **Endzustand:** Familie erstarrt am Tisch, Glitch hat die
   Sonnenbrille **über die Augen** geschoben, Oma sitzt am Kopfende, erwacht. Abweichung vom Skript: Ort blieb Esszimmer.

## Offene Fragen (Serienfaden)
- Wer hält die Schleife am Laufen? → **The Admin** (noch nicht gezeigt, erst angedeutet ab F3).
- Bemerkt das System, dass Leute aufwachen? (F3: Mutter meldet es.)

## Kapitel 1 „Logged Out“ (intern, je ~30 s)
| F | Titel | Status |
|---|---|---|
| 1 | Monday.exe | gepostet |
| 2 | Family Dinner | fertig |
| 3 | Bedtime Is at Eight (Oma verlässt das Haus, Mutter ruft „jemanden“ an) | geplant |
| 4 | Red Light (Oma fährt, Ampel bleibt ewig rot – NPC-Schleife; sie fährt einfach) | geplant |
| 5 | Saturday Call (Chef ruft an, Oma geht ran) | geplant |
| 6 | The Admin (Bildschirme im Büro: „I see you, Glitch.“ – Kapitelende, Gegner sichtbar) | geplant |

## Wiederkehrende Produktionsfehler (erkennen & vermeiden)
- Seedance erfindet pro Clip Raum/Figuren/Shirt neu → Master-Keyframe + Anschlussbild (PRODUKTION.md).
- Totalen verfälschen Glitchs Gesicht → nur nah/halbnah.
- Seedance-Stimmen wechseln → immer feste TTS-Stimmen drüberlegen.
- TTS halluziniert Silben am Anfang/Ende (F1 Z.6, F2 Z.1/2) → jede Zeile per Whisper prüfen und kürzen.
- Untertitel/Einblendungen über Glitchs Gesicht → Untertitel MarginV 560, Stempel oben (y≈430).
- Soul ID (Higgsfield-Gesichtstraining) noch nicht eingerichtet – braucht die Trainingsoberfläche in Higgsfield; erwägen,
  wenn Glitchs Gesicht trotz Referenz abweicht.
