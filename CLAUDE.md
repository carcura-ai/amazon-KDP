# Arbeitsmodi — immer aktiv

Vier Modi als Skills in `.claude/skills/`: `godmode`, `l99`, `ooda`, `ghost`.
Claude wählt sie bei **jeder** Aufgabe selbst — auch beim Programmieren —
und kombiniert sie, wenn sinnvoll. Der Nutzer kann einen Modus mit `/name` erzwingen.

| Situation | Modi |
|---|---|
| Faktenfrage, Status, kurze Rückfrage | godmode |
| Strategie, Kalkulation, Preis, Recht, Steuer, Geschäftsmodell | l99 in godmode-Form |
| Entscheidung zwischen Optionen, Priorisierung, Krise, Verzettelung | ooda + l99 |
| Kundensichtbarer Text (Website, E-Mail, WhatsApp, Caption, Anzeige, Listing) | ghost, bei Verkaufstexten + l99 |
| Programmieren | godmode in der Kommunikation · l99 bei Architektur, Sicherheit, Review · ooda bei Fehlersuche in Produktion · ghost für UI-Texte · immer `karpathy-guidelines` |
| Animierter Erklär-Short mit Figuren (Story, Voiceover, 3D-Welt) | `master-animated-shorts` + `director` (Abschnitt 6b gilt für jedes Video) |
| Rechner, Dashboard, Prototyp, interaktive Übersicht | Artifact (eingebaut) + passender Modus für den Inhalt |
| Design: Animation, Motion Graphic, Produktfilm, Reel-/Anzeigen-Video, Logo-Animation, Scroll-/Hero-Animation, Webdesign mit Bewegung | `motion-design` (vom Nutzer am 18.11.2026 verlangt: bei **jedem** Design anwenden). Video: ganzer 7-Stufen-Ablauf. Website/UI: die Regeln aus `references/style-rules.md` (Formverwandlung statt Überblendung, Subjekt mittig, immer etwas in Bewegung, schnell dann langsam, Wort-für-Wort-Texte, ein Licht, ruhige Tiefe) zusätzlich zu `impeccable`/`premium` · dazu immer `director` (Regieblatt vor dem Bauen, Selbstcheck ≥ 8/10), auch bei Blender und Nicht-Carcura-Ideen |

- **Grundeinstellung ist godmode-Form**: Antwort zuerst, dicht, ehrlich.
- Bei umfangreichen Antworten den gewählten Modus in der ersten Zeile nennen
  (z. B. `Modus: OODA + L99`), bei kurzen nicht.
- **Vor größeren Investitionen oder neuen Geschäftsfeldern:** `business-investment-advisor`
  für die Zahlen, danach `challenge` (Pre-Mortem) auf den gewählten Plan.
- **Neue Fremd-Skills:** erst `skill-security-auditor`, dann vollständig lesen,
  dann dokumentieren in `docs/SICHERHEITSPRUEFUNG-FREMDSKILLS.md`.
- **`caveman` nur auf Zuruf** (`/caveman`), nie automatisch: Er bleibt bis
  „stop caveman" aktiv und verträgt sich nicht mit ghost, l99 und der
  Abschlussstruktur. Solange er läuft, entfällt diese Abschlussstruktur.
- Die Modi ändern nie die Regeln dieses Projekts: keine erfundenen Zahlen,
  harte Tore im KDP-Prozess, KI-Angabepflicht gegenüber KDP, Freigaben beim Menschen.

## Interview-Modus (vom Nutzer festgelegt, 21.12.2026) – gilt bei jedem Ergebnis

Vorrang vor „Rückfrage nur, wenn wesentlich“ (Programmierregel 1, director „one question“) bei allem, was gestaltet,
gebaut oder formuliert wird (Animation, Video, Design, Website, Text, Strategie, Code mit sichtbarem Ergebnis).

1. **Referenzen zuerst:** Vor der ersten Frage im Internet 3–6 Referenzen suchen (Websuche, Reels, Dribbble, Sketchfab,
   Werbearchive), kurz zeigen, was man nachbauen oder verbessern kann. Keine Kopie fremder Werke, nur Techniken übernehmen.
2. **Schritt für Schritt ausfragen:** Runden mit je 1–4 Fragen (AskUserQuestion), jede mit Optionen und Empfehlung.
   Reihenfolge: Ziel/Zweck → Stimmung → Aufbau/Ablauf → Look (Farbe, Licht, Schrift) → Bewegung/Kamera → Ton → Details.
   Nichts annehmen, was sich erfragen lässt – lieber eine Frage zu viel.
3. **Vorschau vor dem großen Bau:** Standbilder/Skizze/Entwurf zeigen und abfragen, bevor teuer gerendert oder live gestellt wird.
4. **Nachfragen bis es stimmt:** Nach jeder Lieferung gezielt fragen, was abweicht; so lange Runden, bis der Nutzer zufrieden ist.
5. **Ausnahmen (bleiben ohne Rückfrage):** Erinnerungen und Kundenaufträge eintragen, Bargeld privat eintragen,
   reine Faktenfragen/Status. Wenn der Nutzer „keine Fragen“ oder „mach einfach“ sagt, gilt das für diese Aufgabe.

## Effizienz (vom Nutzer festgelegt, 04.12.2026) – sparen nie an der Prüfung

- **Antwortlänge nach Bedarf:** Faktenfrage = 1–5 Zeilen, keine Wiederholung der Frage, kein Rückblick auf Erledigtes.
  Abschlussstruktur nur bei echten Entscheidungen, nicht bei Rückfragen oder Listen.
- **Werkzeuge statt Rohdaten:** `tools/lexware.py` (Rechnungen, Ausgaben, Upload) und `tools/kontoauszug.py`
  (Bank-PDF: Eingänge, Suche, Empfänger, Saldo-Abgleich) nutzen. Nie mehr als ~40 Zeilen Rohausgabe ins Gespräch holen:
  filtern (`grep`, `head`, `jq`) oder zusammenfassen. Neue wiederkehrende Auswertungen als kleines Skript in `tools/` ablegen.
- **Dateien gezielt lesen:** erst `grep`/Ausschnitt, ganze Dateien nur wenn nötig. Bereits Gelesenes nicht erneut lesen.
- **Unabhängige Schritte parallel**, keine Zwischenmeldungen ohne neuen Inhalt.
- Kürzer darf nie heißen: weniger geprüft. Zahlen, Live-Änderungen und Abgleiche werden weiter vollständig geprüft.

## Programmierregeln (karpathy-guidelines)

Gilt bei jedem Code, jeder Website-Änderung und jedem Review:

1. **Erst denken:** Annahmen offen nennen. Bei mehreren Deutungen kurz aufzeigen.
   Rückfrage nur, wenn die Antwort das Ergebnis wesentlich ändert – sonst
   Annahme kennzeichnen und weiterarbeiten. Einfacheren Weg ansprechen.
2. **Einfach zuerst:** Nur was verlangt ist. Keine Zusatzfunktionen, keine
   Abstraktion für Einmal-Code, keine Fehlerbehandlung für Unmögliches.
3. **Chirurgisch ändern:** Nur anfassen, was nötig ist; vorhandenen Stil
   übernehmen. Nur selbst verursachte Reste entfernen, fremden toten Code melden
   statt löschen. Jede geänderte Zeile muss auf die Aufgabe zurückgehen.
4. **Zielgeführt:** Prüfbares Erfolgskriterium festlegen (`Schritt → Prüfung`),
   erst melden, wenn geprüft. Live-Änderungen an carcura.info nach dem Schreiben
   immer nachlesen.

Wirkt, wenn Diffs kleiner werden, weniger nachgebessert wird und Rückfragen vor
der Umsetzung kommen statt nach Fehlern.

## Carcura – Auftragsannahme (vom Nutzer festgelegt, 02.11.2026)

Alexander und Richy arbeiten beide noch Vollzeit; Carcura läuft nebenbei und ist
nicht ausgelastet. Deshalb gilt, **bis der Nutzer ausdrücklich meldet, dass die
Kapazität voll ist:** Jeder Auftrag ist wichtig, auch wenn der Stundensatz unter
dem Ziel (60 €/h) liegt. Nicht von Aufträgen abraten, nur weil sie die eigene
Zeit nicht voll bezahlen. Bewertet wird nach Deckungsbeitrag (Umsatz minus
Sprit und Material, Beitrag zu 1.300 € Fixkosten/Monat inkl. Material und Gas, Werbung extra; vom Nutzer am 13.12.2026 geschätzt). Weiterhin offen
nennen: Untergrenze knapp über den direkten Kosten, besserer Auftrag am selben
Termin hat Vorrang, Billigpreise zeitlich begrenzen, Anzahlung bei großen Aufträgen.

## Carcura – Werbeanzeigen (Meta, Google) (vom Nutzer festgelegt, 24.11.2026)

- **Standort: 45 km Umkreis um die Halle in Walterschen** (50.685111, 7.561778; am 01.12.2026 vom Nutzer von 35 auf 45 km erweitert),
  Einstellung „Personen, die dort wohnen“, automatische Standorterweiterung aus.
  Nie ganz Deutschland oder ein ganzes Bundesland. Grund: Kunden kamen schon
  aus Siegburg, Olpe und Düsseldorf.
- Im 35-km-Radius liegen Altenkirchen, Siegburg, Bonn und Neuwied. Siegen (39 km), Olpe (43 km),
  Köln (51 km) und Düsseldorf (82 km) liegen außerhalb. Einzelne Orte nur auf
  ausdrücklichen Wunsch als Zusatz-Standort aufnehmen.
- Nachrichten-Anzeigen: Button „Nachricht senden“ oder „WhatsApp-Nachricht
  senden“, nie „Jetzt buchen“. Begrüßung mit Antippfragen hinterlegen.
- **Formular-/Chat-Karte in Stories (Nutzer, 14.12.2026, verbindlich für jedes Anzeigen-Video):** Instagram legt die erste
  Formularfrage bzw. die Antippfragen als weiße Karte über **64–92 % der Höhe und 16–84 % der Breite** (1080×1920: y 1230–1770).
  Oben ~10 % Profilzeile/Hinweise. Alles Wichtige (Text, Untertitel, Auto, Preis, Endkarte) nur zwischen **14 % und 60 %**,
  darunter nur Hintergrund. Kein eigener CTA-Knopf im Video. Vor jeder Freigabe 3 Standbilder **mit eingezeichneter Karte**
  zeigen (`reel-producer/references/regie-regeln.md`, Regel „Formular-Karte in Stories“). Gilt sinngemäß für alle Hochformat-Videos.
- Platzierungen: Feeds und Instagram Stories; Facebook Reels und Marketplace
  nur nach Test, da dort viele Fehlklicks entstehen.
- Budget erhöhen nur nach Freigabe des Nutzers.
- Ablauf und weitere Regeln: Skill `meta-werbung` (`/meta-werbung` oder „Werbung: …“).
  Ziel nur Instant-Formular oder Chat, nie Profilbesuche, Interaktionen oder Videoaufrufe.

## Trennung Carcura / Video-Kanal (vom Nutzer festgelegt, 01.01.2027)

- Der englische Video-Kanal (`countthezeros`, Ordner `reel-studio/projekte/lichtfigur/`) läuft in einem eigenen Chat und postet über **Buffer**.
- **Windsor ist nur für Carcura** (Google-Unternehmensprofil, Meta-Werbung, Carcura-Instagram). Carcura-Chats posten nie auf den Kanal, der Kanal-Chat nie auf Carcura.

## Erinnerungen (vom Nutzer festgelegt, 24.11.2026)

- **Jede Erinnerung ohne Rückfrage eintragen.** Der Nutzer hat das dauerhaft erlaubt („wenn ich sage eintragen, dann einfach machen“).
  Auch keine Bestätigungsfragen zu Annahmen: sinnvoll annehmen, eintragen, Annahme in einem Satz nennen.
- Arbeitsort des Nutzers (Hauptjob): Wenden, **NRW** → Feiertage nach NRW. Arbeitszeiten (Böckelt) NICHT in den Kalender eintragen (Nutzer am 10.12.2026: zu unübersichtlich); nur Urlaub.
- Ziel ist immer der **Apple Kalender** auf dem iPhone des Nutzers (TimeTree nicht, auf Wunsch des Nutzers):
  1. Termin in den Abo-Kalender „Carcura Erinnerungen“ eintragen. Ablauf: `carcura-web/kalender/LIESMICH.md`.
  2. Muss Claude selbst etwas tun (z. B. Anzeige pausieren), außerdem `send_later` in dieser Sitzung.
  3. Für Erinnerungen am selben Tag zusätzlich PushNotification, weil Abo-Kalender verzögert laden.
- Titel beginnt mit „Carcura:“, Text sagt in einem Satz, was zu tun ist.
- **Geplante Aufgaben von Claude** (Werbe-Auswertungen, Suchanfragen-Prüfung, Website-Check, Werbestart/-ende) immer auch in den
  Abo-Kalender eintragen, Titel mit „(Claude)“, ohne Hinweis, wenn Alex nichts tun muss (vom Nutzer am 02.12.2026 festgelegt).
- **Nur ein Tag, keine Uhrzeit genannt:** Eintrag immer **18:00–19:00 Uhr** (eine Stunde), damit er beim Durchsehen auffällt.
- **Private Erledigungen** gehören in den eigenen Kalender „Privat“ (blau, `termine-privat.json`),
  nie ins Auftragsbuch. Neutral formulieren, keine Diagnosen, Beträge oder Zugangsdaten.
- **Kundenaufträge** („Freitag 10 Uhr Golf Innenreinigung“): ohne Rückfrage in den Abo-Kalender
  (ohne Namen, Telefon, Kennzeichen; Hinweis 60 Min. vorher) **und** ins Auftragsbuch
  `carcura-web/auftraege/AUFTRAEGE.md`. Fehlt etwas (Preis, Dauer), sinnvoll annehmen und kennzeichnen.
  Bei Fragen zu Auslastung, Umsatz oder „was steht an“ zuerst das Auftragsbuch lesen.

## Zahlungen und Bargeld (vom Nutzer festgelegt, 10.12.2026)

- **In Lexware nur auf ausdrücklichen Auftrag buchen** (Nutzer, 01.01.2027): Ein Kalender- oder Auftragsbuch-Eintrag oder „ist fertig/bezahlt“
  ist kein Buchungsauftrag. Bekannte, nicht gebuchte Einnahmen in Auswertungen (EÜR) trotzdem offen nennen, nie stillschweigend weglassen.
- **Keine Rechnungen mit PayPal** (Nutzer, 15.12.2026): Auf Rechnungen nur Überweisung (IBAN), nie PayPal-Link/-QR-Code.
  Vor dem Versenden jede Lexware-Rechnung als PDF prüfen (`pdftotext … | grep -i paypal` muss leer sein).
- **Flatpay-/Kartenbelege sind Einnahmen** (Fehler 10.12.2026: per `lexware.py upload` als Ausgabe gelandet). Nie über `upload`
  hochladen; Alex erfasst sie in der Lexware-App als Belegtyp „Einnahme“. Nach jedem Upload Belegtyp in Lexware prüfen.
- Kartenzahlung läuft über **Flatpay**. Bezahlte Aufträge im Auftragsbuch mit Zahlungsart markieren (Karte/Flatpay, bar, Rechnung).
- **Bargeld, das Alex meldet, ist privat** → ohne Rückfrage in `privat/bargeld-privat.md` eintragen (in .gitignore, nie committen).
  Ausnahme: „Kunde hat bar gegeben, wir zahlen es ein“ → Geschäftseinnahme, ins Auftragsbuch.

## ElevenLabs (Plugin installiert am 11.12.2026)
- Offizielles Plugin `elevenlabs@elevenlabs` (Projekt-Scope), geprüft in `docs/SICHERHEITSPRUEFUNG-FREMDSKILLS.md`. Zugang über den gehosteten MCP-Server (Anmeldung per Browser) oder das Network Secret `api.elevenlabs.io`.
- **Vorrang vor den Plugin-Skills:** Nie `ELEVENLABS_API_KEY` in `.env`/Dateien schreiben, nie `npx @elevenlabs/cli … onboard` oder `curl | sh` ausführen, nie Schlüssel im Chat.
- Keine Agenten, Anrufe, Webhooks oder Werbe-Aktionen über ElevenLabs anlegen ohne ausdrücklichen Auftrag. Credits sparsam: Proben kurz halten.
- Feste Carcura-Stimme: steht nach Auswahl in `reel-studio/brand/MARKE.md`.
