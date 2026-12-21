# Lernprotokoll: 31 Referenz-Reels (Runde 1, 20.10.2026)

Ausgewertet: 28 Videos (Bild, Ton, Transkript, Schnitttempo, Lautheit) + 3 nur ueber Beschreibung (Einbettung gesperrt).
Fremde Videos liegen nur lokal in `referenzen/runde1/raw/` und werden nicht verwendet oder veroeffentlicht.

## Was jedes Reel zeigt – und was wir uebernehmen

| # | Account · Aufrufe | Gezeigt / gesagt | Uebernommen |
|---|---|---|---|
| 1 | jayantcreates.ai · 145 Tsd. | 7 Schritte „Video mit Claude schneiden“, Editorial-Typo, Kommentar-CTA „EDIT“ (11 Tsd. Kommentare) | Kommentar-Stichwort-CTA; genau unser Arbeitsweg |
| 2 | via.masi · 204 Tsd. | Sound-Schichtung Riser → Gear → Marker → Klick → Papier → Pop, Text „wait for last!“ | gestaffelte Sounds, Neugier-Text |
| 4 | xzecreative · 3 Tsd. | Motion-Design per Claude-Prompt (nur Beschreibung) | – |
| 5 | kienobifilms · 328 Tsd. | Musik nach Wirkung: Spannung, episch (Zeitlupe/Weite), motivierend, **Transformation**, chaotisch, nostalgisch | Musik-Stimmungen in `asset.py musik` |
| 6 | zweiachterblende_ · 19 Tsd. | J-Cut / L-Cut erklaert (Ton vor/nach dem Bild) | Voiceover-Segmente laufen ueber Bildwechsel |
| 7 | qfroost · 117 Tsd. (18,7 % Likes) | Kino-Perspektiven: Treppe, Vogelperspektive, Klon-Effekt, Rahmen durch Architektur | Drehplanung: Perspektiven-Baukasten |
| 9 | ai.withphil · 73 Tsd. | 30 s komplett von Claude gebaut, „jedes Wort auf dem Beat“ (nur Beschreibung) | Schnitt auf Beat (`"schnitt": "beat"`) |
| 10 | render.au.vision · 49 Tsd. | Immobilie: Kino-Balken, Textur-Details, Lifestyle, Frage „Would you live here?“ | Kino-Balken (`letterbox`), Frage-Hook |
| 11 | buyrabass_ · 30 Tsd. | Chat-Blase „Sorry, we found another videographer“ → Auto-Kinoshots, „Send this to your client“ | Chat-Overlay, Teilen-CTA |
| 12 | lemonadsstudio · 3 Tsd. | 65-s-Werbesprecher fuer Ad-Flatrate | Gegenbeispiel: lange Werbung ohne Hook = kaum Reichweite |
| 13 | lukdonttrip · 24 Tsd. (19,5 %) | „Day 32/50“, Motivations-Text auf Schwarz, Kino-Balken | Serienformat mit Zaehler |
| 14 | fonzicaars · 50 Tsd. (**25 %**) | Fiat 124: Kamera 90° gedreht, Gegenlicht, Dunst, langsame Fahrten | gekippte Perspektiven, Gegenlicht |
| 15 | harrisonniap · 75 Tsd. | Sound-Namen zu Aktionen (Klick, Shutter, Riser, Impact), Silhouetten-Uebergang | jeder Sound an eine sichtbare Aktion |
| 16 | fabian.glck · 16 Tsd. | Tier-Liste Schnittprogramme (Claude Code: „fuer Schnitt ueberhypt, Motion gut“) | Tier-Liste als Diskussionsformat |
| 17 | _k.elsie · 114 Tsd. | Maklerin + B-Roll, Nutzen der Lage, „comment Mooresville“ | Dienstleister-Format + Kommentar-CTA (passt 1:1 auf Carcura) |
| 18 | slateacademy_ · 87 Tsd. | 3D-Handy-Mockup, 3D-Kinetik-Typo | spaeter: 3D-Handy mit Carcura-Profil |
| 19 | aaun.ceo · 154 Tsd. | Sounds fuer Immobilien: Tippen, UI, Riser, Fingerschnipsen, Woosh | Sound-Zuordnung fuer Dienstleistungs-Reels |
| 20 | clicksanket · 399 Tsd. | Supra im Feld, Schnitt-Timeline sichtbar, 10 s | kurze Auto-Kinoreels 10–12 s |
| 21 | motionloved · 181 Tsd. | Laptop auf Spiegelflaeche, Motion-Clips | Spiegelflaechen = Premium |
| 22 | kreatively.ke · 222 Tsd. | UI-Kundenweg: Suche → Buchen → „Project Completed ✓“ | Kundenweg als Chat/Buchung zeigen |
| 23 | kimitdom · 14 Tsd. | KI-Video-API (nur Beschreibung) | – |
| 25 | topb0y · 120 Tsd. | „Make your life look like a TV show“, Titelkarte „a recap of AUGUST“ | Serien-Intro „Carcura – Folge X“ |
| 26 | kienobifilms · 332 Tsd. | „Use this transition with this sound“: Zug-Woosh, Glitch zu Riss | Uebergang + passender Sound als Paar |
| 27 | motionthekx · 109 Tsd. | Minimal-Typo, animierter „Folgen“-Button | Folgen-CTA als Animation (geplant) |
| 28 | justdodani · 57 Tsd. | „Car Sandwich“ in DaVinci: Speed-Ramps, Auto zwischen Ebenen, Keyframes auf dem Beat | Speed-Ramp (`"ramp": true`), Text hinter Auto |
| 29 | jacky.editz1 · 142 Tsd. (22,4 %) | Reise-Intro: Kino-Balken, **Text hinter Gebaeude**, schnell | `textbehind` |
| 30 | cal1star · **618 Tsd.** | Collage „moving postcards from SWITZERLAND“, Kommentar-CTA | `collage` |
| 31 | maxcreates.mp4 · 165 Tsd. | Songs nach Vibe: motivierend, Storytelling, hoffnungsvoll, happy, dramatisch | Musik-Stimmungen |

## Die 10 wichtigsten Regeln daraus

1. **Musik immer.** Ohne Sprache traegt Musik das Video; mit Sprache leise darunter (Ducking). Musik nach Wirkung waehlen.
2. **Kurz gewinnt:** visuelle Reels 10–15 s (meiste Aufrufe), Erklaer-/Sprecher-Reels 30–45 s.
3. **Hook = ungewoehnliches Bild + kurzer Text** (Text hinter Objekt, gekippte Kamera, Frage, Chat-Blase).
4. **Schnitt auf den Beat**, Zeitlupe/Speed-Ramp fuer den Hoehepunkt.
5. **Jeder Sound gehoert zu einer Aktion**; Uebergang und Sound als Paar.
6. **Kommentar-Stichwort-CTA** erzeugt um ein Vielfaches mehr Kommentare (Reichweite) und ist gleichzeitig ein Lead.
7. **Serienformate** (Tag X/50, Folge X, Rueckblick) holen Zuschauer zurueck.
8. **Kino-Look:** Kino-Balken, Gegenlicht, Details/Texturen, Spiegelungen.
9. **Lautheit −14 LUFS** – alle 28 Referenzen liegen zwischen −14 und −15,5.
10. **Dienstleister-Muster (Makler):** Person + B-Roll + Nutzen + Kommentar-CTA – direkt auf Carcura uebertragbar.

## Runde 2 (20.10.2026): rabinn.fx – „5 websites pro editors use“ (159 Tsd. Aufrufe)

| Werkzeug im Reel | Erkannt | Umgesetzt |
|---|---|---|
| 500.000 echte Soundeffekte, kostenlos | Freesound | `asset.py sound` (nur CC0), 12 Sounds geladen |
| Kostenlose 3D-Modelle | Modell-Viewer (Name nicht lesbar) | offen (Three.js kann GLB laden) |
| ASCII/Dither-Retro im Browser | nicht lesbar | – (passt nicht zum Carcura-Stil) |
| Echtes Filmkorn Super 8/16 mm | Free Film Grain Overlays | `look.grain` (animiertes Korn) |
| 100 Schriften mit Kombinationen | Fontshare (Satoshi, Clash Display, Cabinet Grotesk …) | `asset.py schrift`, `brand.fontHead/fontBody` |
Format selbst: weisser Editorial-Look, rote Akzente, Kommentar-CTA „TOOLS“.

Nutzer-Playlist „526“ ausgewertet → Musik-DNA (Strassenrap, Phonk, Cloud-Rap) in `sounddesign.md`.

## Runde 3 (20.10.2026): miftahul_islam_efaz – „Skill = Regisseur“ (75 Tsd. Aufrufe, 15 Tsd. Kommentare)

Gesagt: Kein magischer Prompt – ein Regisseur. Seine Regie steckt in einer Skill-Datei (Drehbuch, Storyboard, Animation,
Untertitel, Voiceover, Sounddesign, Endmischung). Sechs Versionen pro Video mit Notizen wie „Uebergang fixen, Whoosh leiser,
Ende einen Beat laenger“. Skill = 75 %, Idee/Geschmack/Notizen des Nutzers = 25 %.
Gezeigt: kinetische Typografie synchron zur Stimme (Serif-kursiv-Akzente + fette Grotesk, rote Schluesselwoerter),
Pixel/Glitch-Uebergaenge, Maskottchen-Figuren, Zaehler, Kommentar-CTA als UI-Karte, Serie „1/3“.
Umgesetzt: Regie-Modus mit 7 Stationen + Regie-Durchgang (SKILL.md), `references/regie-regeln.md` (alle Nutzer-Notizen als Regeln),
Untertitel-Stil `kinetik` (Instrument Serif, OFL), Uebergang `glitch` mit Sound, `ende_halten`. Offen: Maskottchen fuer Carcura.

## Runde 4 (21.10.2026): claudetipsandtricks – „Claude can't generate video. It can still edit yours.“ (Karussell, 6 Folien)

Gezeigt: Schnitt als Code (eine Zeile ändern = ein Shot), HTML-Szenen + Playwright-Bildschleife, Remotion/HyperFrames für Motion
Graphics, Voiceover per TTS über MCP mit Wort-Zeitstempeln, Grobschnitt aus dem Transkript, Selbstkontrolle des Renders,
ffmpeg für H.264 + Ton; Grenzen: echte Aufnahmen für Gesichter/Tiere.
Abgleich: Remotion, ffmpeg, Transkript-Schnitt (Whisper, Füllwörter raus), Wort-Anker, Render-Selbstkontrolle (Kontaktbogen,
Lautheit, Stille) sind bei uns umgesetzt. Offen: KI-Stimme (TTS mit Wort-Zeitstempeln) – nur für Erklär-/Varianten-Videos,
für Vertrauen bleibt die echte Stimme von Alex/Richy erste Wahl.

## Runde 5 (21.10.2026): riverisbuilding – „OpenFilm“ (32,6 Tsd. Aufrufe, 3,1 Tsd. Likes, **484 Kommentare**)

Gesagt/gezeigt: Open-Source-Videoagent (MIT, github.com/openfilm/openfilm, aktiv gepflegt): Agent schreibt den Film als
`film.html` (Szenen = Webseiten mit `frame(t)`), „Studio“ im Browser zum Selbst-Nachbessern (Text/Farbe/Position/Schnitt per Klick),
Export als MP4 und als Timeline fuer DaVinci Resolve/Premiere/Final Cut; KI-Stimme/Musik nur mit eigenen API-Schluesseln.
Einschaetzung: gleiche Idee wie unsere Remotion-Pipeline; echter Mehrwert = **Selbst-Nachbessern + DaVinci-Export** –
lohnt sich erst, wenn Claude lokal auf dem Laptop des Nutzers laeuft (Studio braucht einen Browser auf dem Rechner).
Uebernommen fuers Format: Kommentar-CTA „Was soll ich als Naechstes machen? Top-Kommentar setze ich um“ (1,5 % Kommentarquote)
→ fuer Carcura: „Welches Auto sollen wir als Naechstes zeigen? Top-Kommentar drehen wir“ (ohne Gewinn = kein Gewinnspielrecht noetig);
witziger Folgen-CTA („Early-Investor-Zertifikat“), Notizzettel-Moodboard als Uebergang.

## Runde 6 (01.11.2026): yourlastcall.tv – interaktive Horror-Serie (6 Reels, 378 Tsd. Aufrufe, 4.546 Follower in ~1 Woche)

Gezeigt/gesagt: „Du“-Erzaehlung im Praesens (Flug 717, alle schlafen, 3:12), zwei Regeln, jede Folge endet mit Wahl A/B,
„Comment one word. Most votes decide Part N.“; Ergebnis-Karte am Anfang („51 % / 49 %, by four votes“); Dauer-HUD mit
Weltzustand; Ein-Wort-Untertitel mit roter Betonung; flache 2D-Animation, nur 0–7 harte Schnitte, Bewegung in der Animation;
77–112 s, 114–144 Woerter/Minute, −14,1 LUFS, taeglich 11–13 Uhr UTC.
Befund: Kommentare steigen von 116 auf 347 je Folge, waehrend die Aufrufe juenger Folgen kleiner sind → Abstimmung baut Community.
Uebernommen (Mechanik): Kommentar-Abstimmung mit ehrlicher Ergebnis-Karte, Hook „You chose X.“, sichtbarer Zustand im HUD,
Laenge > 60 s fuer TikTok Rewards. Projekt: `projekte/horror-serie/` (ANALYSE.md, KONZEPT.md).
Fuer Carcura: „Welche Leistung zeigen wir morgen? Top-Kommentar entscheidet“ + Ergebnis-Karte im naechsten Reel.

## Runde 7 (05.11.2026): ai.nxtlvl – „Stop paying for these apps“ (52 s, **2.142 Kommentare** bei 7.947 Followern)

Gezeigt/gesagt: 9 Bezahl-Apps → kostenlose GitHub-Alternative je Karte (Name, Repo, Sterne, Funktions-Pills, „FREE“-Stempel),
Fortschrittsbalken „3/9“ oben links ueber das ganze Video, kleines Maskottchen, ein Wort pro Satz kursiv hervorgehoben,
Kommentar-CTA „REPO“ → DM mit allen Links (Lead-Magnet).
Uebernommen: **Zaehler „n/9“ als Halte-Mechanik bei Listen-Reels** (Zuschauer wartet auf 9/9); Karten-Layout mit
durchgestrichenem Bezahl-Original. Fuer Carcura: „5 Fehler bei der Autowaesche“ mit Zaehler 1/5 … 5/5 + Kommentar-Stichwort.
Vorsicht: „kostenlos“ stimmt nur teilweise (eigene API-Schluessel, Server, Wartung) – so nicht ungeprueft uebernehmen.

## Runde 8 (05.11.2026): memo.baut.ki – „3D mit Claude Code + Blender“ (65 s, 8,2 Tsd. Aufrufe, 217 Kommentare)

Gezeigt/gesagt: Claude als „Regisseur“ verteilt Form, Material, Licht, Kamera; drei Produkte aus drei Woertern
(Bremsscheibe mit Sattel, Getriebe, Kugellager in Explosionsansicht), „0 gekaufte Modelle“, „fuer deine Webseite“;
Pixel-Maskottchen, Serien-Zaehler „Tag 15/30“, Kommentar-CTA „3D“ fuer ein Skill-Paket.
Umgesetzt: eigener Skill `blender-3d` + `3d-studio/` (Explosionsansicht Lackschichten fuer /keramikversiegelung/).
Fuers Format: Serien-Zaehler „Tag x/30“ + Halbzeit-Moment als Community-Anker.

## 06.12.2026 · Instagram DgKzoOGo7C6 (Webdesign-Agentur, „97 quiet exits“)
- 86 s, eine durchgehende Animation ohne Schnitt, 140 Wörter/min, −14,4 LUFS.
- Hook mit Zahl und Bild: „100 Leute landen auf der Website. 3 kaufen. 97 gehen.“ Danach 4 nummerierte „Lecks“ mit je Problem → Zahl → Lösung.
- Gerüst übertragbar auf Carcura: „100 Autos kommen rein – 4 Stellen, an denen Lack kaputtgeht“ (nummerierte Lecks, je eine Zahl, Lösung).
- CTA als Kennwort per DM („WORK“) → Kommentar-/DM-Auslöser, passt zu Chat-Anzeigen.

## 14.12.2026 – Dg5wgPJgUSZ (Tool-Erklärreel „Claude lernt jedes YouTube-Video“)
- 42,6 s, 231 Wörter/Min., nur 5 harte Schnitte; Tempo kommt aus der Grafik, nicht aus Schnitten.
- Aufbau: oben Illustration (Pixel-Maskottchen, Papier-Hintergrund), unten Sprecher; Erklär-Teile als Vollbild-Grafik, Sprecher kehrt für Beispiel und CTA zurück.
- Untertitel: 2–3 Wörter, Versalien, Wort-Highlight. Titelkarte „Claude lernt offiziell jedes YouTube-Video 🤯“ in den ersten 4 s.
- CTA: Kommentar-Stichwort („LERNEN“) → automatische DM. Übertragbar auf Carcura: „Schreib PREIS“ → Preisliste per DM (nur mit eingerichteter Auto-Antwort).

## 14.12.2026 – Dg5gpBPT869 („7 free GitHub repos that turn Claude into a motion designer“, the.aiplugin)
- 56 s, Listen-Reel mit Zähler-Punkten oben (●●●○○○○) und großer Nummer „01–07“, je Karte Name + Repo + eine Kennzahl (99, 124, 244), Schluss „save this“ mit allen Icons.
- Genannt: Lemo-Opuscar (99 Filmstile), video-shotcraft (124–150 Einstellungs-Rezepte), Blender MCP, Manim, pixelfx, librosa (Beat-Erkennung), React Three Rapier (Physik).
- Sicherheitsprüfung: lemo-opuscar und video-shotcraft = FAIL (Uploader, Token aus Umgebung, Kindprozesse) → **nicht installiert, nichts ausgeführt**, nur Texte gelesen.
- Übernommen in die Salz-Keramik-Anzeige als **Fassung B** (`salz.html?f=B`, `FASSUNG=B node salz_render.js …`, `FASSUNG=B python3 salz_ton.py`), noch nicht gerendert:
  1. Eigene kleine Physik (Idee Rapier, ohne Bibliothek): Regentropfen fallen, landen, rollen an der Karosserie ab, tropfen auf den Boden; Salz prallt ab und rutscht von der Keramik.
  2. Töne genau auf den Aufprall (Regel S2/S4 aus video-shotcraft): Zeiten kommen aus `ausgabe/treffer.json`, zwei Klangvarianten im Wechsel, Wiederholungen leiser.
  3. Filmlook (Idee Lemo-Opuscar): weiches Nachleuchten heller Stellen + Filmkorn mit 12 Bildern/s.
- librosa (Beat-Raster per Least-Squares-Fit statt tempo-Wert) nur nötig, wenn fremde Musik genutzt wird; eigene Musik kennt ihre Beats schon.
- Gestaltungsregeln aus video-shotcraft → `reel-producer/references/regie-regeln.md` („Aus video-shotcraft gelernt“).

## 21.12.2026 – DhIxDTipAzn (prompting.atlas, Three.js-Dschungel) und DhLyGbPMac2 (thebotfather.ai, Sculta)

**DhIxDTipAzn – „16 Grafik-Begriffe in einem Three.js-Dschungel“ (55 s)**
- Kernaussage: Ein Begriff allein („mehr Realismus“) bringt wenig. Jede Technik braucht eine **Aufgabe und einen Ort**.
  Beispiele: Poisson-Disk-Streuung → Farne am Ufer; Texture Splatting → Moos in Kalkstein; Edge Wear → abgestoßene Planken.
- Runde 1, Begriffe ohne Ort: Displacement, prozedurale Textur, Alpha-Maske, fraktale Bäume, weiche Schatten,
  planare Spiegelung, Flow-Map, Partikel, Ambient Occlusion, volumetrisches Licht. Ergebnis: „sieht immer noch nach Spiel aus“.
- Runde 2, Begriff + Ort: Poisson-Disk, Splatting, Turbulenz-Textur, Edge Wear, Subsurface Scattering, Global Illumination.
- Format: Hook „Ich wollte X, bekam Origami“. Danach ein Begriff pro 2–3 s, jeweils mit sichtbarem Vorher/Nachher im selben Bild.
  Am Ende Lehrsatz und „Kommentiere WORT“.
- Übernommen in die Regie: Jede Welt-Verfeinerung wird als **Technik → Ort** geplant
  (z. B. für Köpenick: AO in Fensterlaibungen und Rinnsteinen, Splatting = Schmutz/Laub zwischen Pflaster, Edge Wear an Kanten von Treppe und Tresor,
  volumetrisches Licht aus Laterne und Kassenfenster, Poisson-Disk = Herbstlaub auf dem Gehweg, nasse Spiegelung nur in der Nachtszene).

**DhLyGbPMac2 – „Sculta“ (68 s)**
- Werkzeug: Sculta (wrong-nebula/sculta, GPL-3.0, Rust), ein CAD-Kern ohne Bildschirm für KI-Agenten.
  Ausgabe: STEP/STL/3MF/GLB. Vorschau aus 4 Winkeln ohne Grafikkarte.
- Das Reel sagt selbst: für Bauteile mit echten Maßen; Figuren, Animation und Szenen bleiben bei Blender. **Für unsere Videos ohne Nutzen.**
- Sternzahlen im Reel (33.000 in 3 Wochen) nicht belegt; eine Zweitquelle nennt ~12.000.
- Format: Tag-X-Serie („Day 52 of my daily repo series“), Hook mit Zahlen-Kontrast (953 MB → 2 MB), „Kommentiere WORT“.
- Nicht installiert. Vor jeder Nutzung: Sicherheitsprüfung nach Projektregel.
