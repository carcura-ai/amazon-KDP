# Stil-Handbuch: Story, Schnitt, Effekte

## 1. Formate, die fuer Aufbereitung/Detailing funktionieren

| Format | Aufbau | Wann |
|---|---|---|
| **Transformation** | Schlimmster Zustand (1 s) → Prozess-Zeitraffer/ASMR → Vorher/Nachher-Wischer → Ergebnis-Glanzkante → CTA | Standard fuer jedes Fahrzeug |
| **Angebot/Aktion** | Hook mit Zahl → Grund fuer das Angebot → Beweis-B-Roll → Preis-Animation → Knappheit → CTA | Rabatte, Saison, freie Termine |
| **Fehler-Liste** | „3 Fehler, die deinen Lack ruinieren“ → je Fehler B-Roll + Loesung → CTA | Reichweite, Expertenstatus |
| **Mythos vs. Fakt** | Behauptung (durchgestrichen) → Wahrheit mit Beweis | Vertrauen, Shares |
| **POV / Kundensicht** | „POV: Du holst dein Auto nach der Keramik ab“ → Reaktion, Abperleffekt | Emotion, Wunsch |
| **Preis-Transparenz** | „Was kostet eine Keramikversiegelung wirklich?“ → Aufschluesselung | Leads mit Kaufabsicht |
| **Prozess-ASMR** | Kaum Sprache, Originalton (Schaum, Spruehen, Polierer), Untertitel-Stichworte | Watchtime, Loops |
| **Kundenstimme** | Kunde 5–8 s O-Ton + Ergebnis-B-Roll | Social Proof (Einwilligung!) |

## 2. Hooks (erste 1,5–3 s)

Bild, Text und Stimme sagen dasselbe. Muster:
- Zahl + Nutzen: „Keramik fuer den halben Preis – nur fuer ein Auto.“
- Schock/Zustand: „So sah dieser M2 nach 3 Jahren Waschanlage aus.“ (schlimmstes Bild zuerst)
- Fehler: „Hoer auf, dein Auto so zu waschen.“
- Neugier-Luecke: „Das hier passiert mit Wasser auf versiegeltem Lack …“ (Abperl-Zeitlupe)
- Direkte Ansprache der Zielgruppe: „Du faehrst einen BMW und parkst draussen?“
Visuell: Bewegung im ersten Frame (kein Standbild), Close-up, Punch-In, 3D-Element oder Vorher-Zustand. Ton: Sub-Drop/Impact auf dem ersten Schlagwort.

## 3. Schnitttechniken (Werkzeug in Klammern)

- **Jump-Cuts** ohne Pausen und Fueller (analyze.py automatisch), Sprecher-Zoom wechselt je Satz (auto.zoom).
- **Punch-In** auf Schluesselwort (Segment `zoom`, z. B. [1.15, 1.2]) – max. alle 3–4 s.
- **J-/L-Cut**: Voiceover laeuft ueber den Bildwechsel (VO-Segmente machen das automatisch).
- **Speed-Ramp/Zeitlupe** fuer Abperleffekt, Schaum, Glanz (`rate` 0.4–0.6; Material mit 60/120 fps).
- **Vorher/Nachher-Wischer** immer, wenn beides gefilmt ist (`compare`), Shimmer-Sound beim Abschluss.
- **Whip-/Zoom-Uebergaenge** zwischen B-Roll-Szenen (auto.transitions), **Weissblitz** nur fuer den grossen Reveal (`tin: flash`).
- **Match-Cut**: gleiche Bewegung/Position in zwei Clips (z. B. Hand wischt → Schnitt auf sauberen Lack).
- **Loop-Ende**: letzter Frame passt zum ersten (gleiche Einstellung oder Satz, der in den Hook fuehrt) → Mehrfachwiedergabe.
- **Pause vor der Pointe**: 0,3–0,5 s Stille vor dem Reveal, nie laenger als ~1 s.
- **Ein Gedanke pro Einstellung**; Einstellungen 1–3 s, Sprecher bis 4 s.

## 4. Untertitel und Text

- Wort-fuer-Wort, max. 3 Woerter, aktives Wort in Akzentfarbe (Standard der Pipeline), y = 0.615.
- Schluesselzahlen und Nutzen zusaetzlich als Grafik (price, checklist, lowerthird) – nicht doppelt als Untertitel, wenn die Grafik dasselbe sagt (`captions.hide`).
- Keine Saetze ueber 6 Woerter als Einblendung. Lesbar = mind. 32 px, Kontrast durch Glas-Karte oder Kontur.
- Sichere Zone: Text zwischen 15 % und 63 % Bildhoehe, seitlich 60 px Rand.

## 5. Look

- Farblook: leicht mehr Kontrast und Saettigung (`look.grade`), Vignette 0.3–0.4 fuer Fokus.
- Dunkle Szenen: `grade`-Bereich mit `brightness(1.2–1.3)`.
- Markenfarben Neon-Gelb #E8F320 + Fast-Schwarz #09090A (automatisch aus `brand/brand.json`); Schriften Anton (Titel) und Montserrat (Text).
- Logo-Abbinder am Ende: `{"type": "sticker", "src": "brand/logo_weiss.png", "w": 520, "h": 250, "tilt": false, "rot": 0, "x": 0.5, "y": 0.3}`.
- Hochkant 1080×1920, 30 fps; Zeitlupen aus 60/120-fps-Material.

## 6. 3D und Sticker – Ideenkatalog (sinnvoll, nie als Selbstzweck)

| Thema im Video | Visuelles Element | Quelle |
|---|---|---|
| Fahrzeugmodell genannt (z. B. BMW M2) | **Freisteller des echten Kundenautos** als Bauchbinde oder Sticker | `asset.py freistellen` aus eigenem Clip |
| Sauberkeit, Waesche | Schwamm, Seifenblasen, Glitzern | emoji Sponge, Bubbles, Sparkles |
| Abperleffekt, Wasser | Wassertropfen | emoji Droplet |
| Schutz, Versiegelung | Schild | emoji Shield |
| Winter, Streusalz | 3D-Schnee, Schneeflocke, Thermometer | `snow`, emoji Snowflake, Thermometer |
| Sommer, UV | Sonne | emoji Sun |
| Preis, Rabatt, Ersparnis | 3D-Muenze, Geldsack, Euro-Schein | `badge3d`, emoji "Money bag", "Euro banknote" |
| Zeit, Frist, Termin | Sanduhr, Kalender, Wecker | emoji "Hourglass done", Calendar, "Alarm clock" |
| Kratzer, Swirls finden | Lupe | emoji "Magnifying glass tilted left" |
| Glanz, Premium | Diamant, Krone | emoji "Gem stone", Crown |
| Kontakt, Anfrage | Handy, Sprechblase | emoji "Mobile phone", "Speech balloon" |
| Ergebnis, Qualitaet | Pokal, 100 Punkte | emoji Trophy, "Hundred points" |

Emoji-Namen = englischer Unicode-Name wie im Ordner von github.com/microsoft/fluentui-emoji/tree/main/assets.
Platzierung: neben dem Gesicht, nie darueber; Groesse 220–320 px; erscheint exakt auf dem Wort (`from: "t:Wort-0.1"`), bleibt 1,5–3 s.

## 7. Gelernt aus Referenzen

(Erkenntnisse aus `pipeline/referenz.py`-Analysen hier eintragen: Quelle, Schnitte pro Sekunde, Hook-Typ, Effekte, was wir uebernehmen.)

**Eigenes Archiv (Sichtung 20.10.2026, 35 Videos – `reel-studio/projekte/lernphase/BERICHT.md`):**
- Staerkstes Markenkapital ist die Entwicklung „leere Halle (April) → Keramik-Studio (Oktober)“ – Story-Formate nutzen.
- Bildmaterial ab September ist werbetauglich; Schwaeche frueherer Edits: kein Hook-Text, keine Untertitel, kein Bogen, 36–64 s.
- Montagen hart schneiden (`"schnitt": "hart"`), Uebergang + Sound nur an Kapitelwechseln; Kapitel-Titel mit Monat geben Orientierung.
- Echte O-Toene der Gruender (`"a": "A6", "bis": "bringen"`) tragen eine Story besser als reine Texttafeln.
- Gold-B-Roll fuer Hooks: Scheinwerfer gehen an, Wasser perlt ab (Zeitlupe `rate` 0.5 aus 60 fps), Spiegelung beim Polieren.
- Kennzeichen tauchen oft auf – Clips/Zeitpunkte so waehlen, dass keine Kennzeichen sichtbar sind, sonst `blur`.
- Alte Exporte waren uebersteuert (+0,7 dBFS): immer ueber render.sh exportieren.

### Referenz DgxDNYlhImM (TaskGlaze, SEO-Erklärreel, 10.12.2026)
- 60 s, 25 Schnitte (Ø 2,3 s), 171 Wörter/Min, −14 LUFS. Gezeichnete Stadt als **eine durchgehende Metapher** (Links = Schilder, Google/KI = Stadtführer) trägt das ganze Video.
- Hook als doppelte Schmerzfrage in Großschrift („Nicht auf Seite 1? Nie in ChatGPT?“), danach **eine Zahl als Karte** (0,63 %) mit Quelle klein darunter.
- Ablauf als nummerierte Schrittkarten (Step 1–4) mit echtem Bildschirm, gleiche Kartenform jedes Mal.
- CTA: **„Kommentiere AI“** → Kommentar-Stichwort als Lead-Magnet. Für Carcura übertragbar: „Kommentiere KERAMIK – wir schicken dir die Preisliste“ (nur mit Antwort-Automatik oder schnellem Nachfassen).

### Referenz DgxG_4_hYP1 (distribb, „5 SEO-Moves mit Claude“, 10.12.2026)
- 82 s **ohne einen Schnitt**: durchgehende Motion-Graphic auf Schwarz, eine Akzentfarbe (Orange-Rot), Bildwechsel nur durch Formverwandlung (Balken → Netz → Ziffer → Partikel). Zählt trotzdem als „immer etwas in Bewegung“.
- Fester Rahmen auf jedem Bild: Kicker oben links („3/5 · MOVE 3“) + große Zahl, ein Untertitelwort in Akzentfarbe, Fortschrittsleiste mit Fähnchen je Schritt unten. Zuschauer weiß immer, wo er ist → Durchhalten bis Schritt 5.
- Spannungsbogen: „Schritt 5 macht fast niemand“ im Hook, Einlösung erst am Ende. 202 Wörter/Min, −14 LUFS.
- CTA: „Kommentiere DANGER“ + „Speichern und Schritt 1 heute machen“ (Speichern-Aufruf als zweites, leichtes Ziel).

### Referenz DgfBP-qBLPc (jonas.socials, „2 + 2“-Regel, 10.12.2026)
- 79 s ohne Schnitt, Sprecher frontal, 202 Wörter/Min, −14 LUFS. Hook mit Autorität aus fremdem Feld („Der Regisseur von Findet Nemo hat eine Regel …“).
- Aufbau: Regel → Bedeutung → Beispiel aus fremder Branche (Physio: „erster Termin 60 Min., 40 davon nur Fragen“) → Aufgabe für den Zuschauer. CTA „Kommentiere STORY“.
- Für Carcura als Schreibregel übernommen (siehe regie-regeln.md „2 + 2 statt 4“).
- DhBYLz3oBG6 (17.12.2026, „Same Claude. The direction“): billig wirkende KI-Animationen fehlt Regie, nicht Prompt-Länge. Vier Entscheidungen vor Bild 1 –
  Bewegung (Disney-Prinzipien: Ease, Ausholen, Nachschwingen), Licht (ein heller Punkt), Kamera (Start/Ende/Grund), Ton (jede Bewegung hörbar, eine Stille). Umgesetzt in `projekte/keramik-700-anzeige`.
- Dg-UofmIUpS (17.12.2026, „9 Tools gratis auf GitHub“, @emricbuilds): 71 s Motion-Graphics ohne Sprecherbild, 208 Wörter/Min, −14 LUFS, nur 2 harte Schnitte –
  der Wechsel kommt aus der Grafik, nicht aus dem Schnitt. Werkzeuge: (1) **Kosten-Zähler** oben, der mit jedem Punkt sinkt ($686 → $99) = roter Faden;
  (2) Kapitel-Titel mit **einem Wort im gelben Kasten** („Cancel **All Nine**“); (3) Untertitel Wort für Wort, Schlüsselwort gelb, Rest grau;
  (4) Icon-Raster, aktives Element leuchtet, Rest dunkel; (5) Endkarte hell statt dunkel = Signal „jetzt handeln“. Für Carcura: Schadens-/Kosten-Zähler
  (Steinschlag, Rost, Wertverlust) gegen „Keramik ab 700 €“, gelber Wortkasten in Carcura-Gelb #E8F320. Das gezeigte „Open Generative AI“ ist nur eine
  Oberfläche: Erzeugung läuft über bezahlte MuAPI-Credits (oder eigene GPU) und wirbt mit „keine Filter“ → nicht installieren; KI-Bilder von Ergebnissen wären in Anzeigen irreführend.
