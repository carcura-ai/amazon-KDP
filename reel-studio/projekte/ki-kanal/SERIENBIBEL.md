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
| Onkel | Halbglatze, Schnurrbart, grüne Pullunderweste über weißem Hemd | Emmett `3c7d32be…` | NPC; „kein Urlaub seit 6 Jahren“ |
| Oma | weißer Dutt, **runde Brille**, roter Cardigan über cremefarbener Bluse; Glitch-Umriss seit F2 (Ref. folge-02v3/master.png) | Mabel `fa64fba4…` (NPC: flach im Chor; erwacht: natürlich) | **erwacht (F2)**: „I'm retired.“ |
Regel: NPCs klingen flach, Erwachte und Glitch klingen echt.

## Orte (bestätigt)
- **Büro** (F1): grau-beige Großraum, Wanduhr, Glitchs Stuhl blau. Ausgang zum Dach (Sonnenuntergang).
- **Elternhaus** (F2): grau-beiger Essraum, Hängelampe, Rechtecktisch. Sitzordnung: Glitch vorne Mitte (Kamera-Ende),
  Mutter + Tante Fensterseite links, Onkel rechts, Oma am Kopfende hinten. Master `4f2b5523…` (folge-02/master.png).

## Was passiert ist (fertige Fassungen)
1. **F1 Monday.exe (gepostet):** Montag 9:01, Glitch (weißes UNLOOPD-Shirt) lehnt Pflicht-Meeting per DECLINE ab, NPCs frieren ein,
   er geht aufs Dach. Chef bleibt allein: „Mandatory… meeting…“. Offen: Chef will Glitch zurück im Skript.
2. **F2 Family Dinner (Fassung 4 ausgeliefert, Freigabe offen):** Oma hält nach Glitchs Antwort die Gabel an und schaut zu ihm; Familienritual „How was work?“ – alle „Productive.“ (auch die Oma,
   obwohl in Rente). Glitch: „Didn't go.“ Beim Neustart bleibt Omas Antwort aus, Onkel sagt ihr Wort allein. Oma legt Gabel ab:
   „I'm retired.“ (bunter Umriss = erwacht), Glitch ist erstmals überrascht und schiebt ihr seine Pommes zu, sie isst mit den Fingern
   und antwortet der Mutter „Didn't go.“ **Endzustand:** Oma hat Glitchs Pommes-Schachtel (gefangen), letzter Blick und Nicken zu Glitch; Familie erstarrt,
   Glitch Brille auf den Augen. **Wer weiß was:** Mutter, Tante, Onkel haben Omas Erwachen gesehen. Ältere Fassungen (Pack light) ungültig.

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

## Hinweis Folge 3
FOLGE-03.md (Koffer/„pack light“/„I left the piano“) beruht auf der verworfenen F2-Fassung → vor Weiterarbeit an F2 v3 anpassen
(Oma kennt nun „Didn't go“ statt „pack light“; Mutter hat das Erwachen gesehen). Clips F3 (09a765a4, 923a95f3) ggf. unbrauchbar.

## Einblendungen (Nutzer, 30.11.2026)
**Keine POV-Texte, keine POV-Box, keine Ersatzüberschrift** – in keiner Folge. Erlaubt bleiben nur Spiel-HUD (Tag, Quest, Party) und Dialoguntertitel.
**Lippensynchron:** TTS-Zeilen wortweise an den Sprecheinsatz der Original-Seedance-Stimme (demucs-Vocals, Pegelhüllkurve) legen; Mund vor/bei erstem Laut prüfen.

## F3 Bedtime Is at Eight (fertig, 30.11.2026)
Mutter schickt Oma um 8 ins Bett, legt sich auf „House rule – whole house“ fest; um 8 liegt SIE angezogen im Bett. Oma (erwacht) bleibt
am Tisch mit Glitchs Pommes. **Wer weiß was:** Mutter weiß jetzt, dass Glitch sie ausgetrickst hat; Oma und Glitch sind Verbündete.
Endzustand: Mutter im Bett, Finger gesunken, Blick zur Tür; Oma + Glitch im Esszimmer (Abend, ~8:00). Glitch-Shirt schwarz QUEST DECLINED.
