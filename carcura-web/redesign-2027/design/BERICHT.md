# Carcura Relaunch 2027 – Design-Bericht (Agent 2, Phase 1)

Stand 14.12.2026. Nur Konzept und Prototyp, carcura.info wurde nicht verändert.
Preise ausschließlich aus `../PREISE-V5.txt` (gültig ab 05.01.2027).

**Vorschau ansehen:** `prototyp/index.html` (Übersicht aller 33 Seiten) oder direkt `prototyp/start.html`.
Funktioniert per Doppelklick (file://) und über jeden statischen Server. Neu bauen: `python3 prototyp/_quelle/build.py`.

---

## 1. Ist-Kritik (Live-Site, gesichtet bei 390 und 1440 px)

Gesichtet: Start, Leistungen, Galerie, Keramik, Firmenkunde, Anfragen, Ortsseite Altenkirchen. Dazu Impressum, Datenschutz, Treuekarte, Waldbröl.

**Das bleibt, weil es verkauft:**
- Das echte Foto von Alex und Richy im Hero. Es ist das stärkste Vertrauenssignal der Seite.
- Die Preise stehen offen da. In der Branche ist das selten und nimmt die erste Angst.
- Die mobile Leiste mit Anrufen, WhatsApp und Anfragen. Das ist der Hauptweg zum Auftrag.
- Echte Google-Zitate mit Fahrzeug und Leistung.
- Die Marke dunkel mit Gelb `#E8F320`.

**Was generisch oder KI-haft wirkt:**
- Über jeder H2 steht eine Kicker-Zeile in Großbuchstaben, nach dem Muster „UNSERE LEISTUNGEN“ und dann „Unsere Leistungen“. Das wiederholt sich und wirkt wie eine Vorlage.
- Drei Icon-Karten mit kurzem Satz, als Kartengitter auf fast jeder Seite. Die Seiten sehen dadurch austauschbar aus.
- Cremefarbene Abschnitte mit großen leeren Flächen, dazu ein laufender Preisticker.
- Systemschrift ohne eigene Typografie.
- Inhalte erscheinen erst nach einer Scroll-Animation. In Vollseiten-Aufnahmen und bei schnellem Scrollen bleibt dadurch Leerraum.
- Auf dem Handy verdeckt das Cookie-Banner den Hero.
- Die Bewertungszahl springt: im Ladezustand „0,0“, danach 18 oder 19 je nach Seite.

**Technische Funde (nur gemeldet, nichts behoben):**
- **17 Bild-URLs liefern 404** und betreffen 8 Seiten: Anfragen 6, Leistungen 7, Firmenkunde 3, Innenreinigung 2, Geruch 2, Hol- und Bringservice 2, Über uns 2, Start 1. Beispiele sind das Hallenfoto „hd.jpg“, img_1693/1694, img_2891, bmw-m3-innenraum, felge-reinigung, img_3670 (Treuekarte) und golf_clean.
- Die **Hotlink-Sperre** auf .jpeg-Uploads liefert bei fremdem Referer ein „Stop! This image was hotlinked“-Bild. Der Prototyp lädt deshalb mit `referrer=no-referrer`. Nach dem Relaunch auf derselben Domain ist das kein Problem.

**Der November-Prototyp** (`carcura-web/…/dist`) hatte drei Schwächen:
- Big Shoulders in Großbuchstaben plus Mono-Labels. Das ist ein Kostüm, kein Charakter.
- Lauftext in Outline-Schrift.
- Der Hero-Text stand erst unter dem Bild.

## 2. Designsystem „Prüflicht“

Das Leitmotiv ist die Lampe, mit der in der Halle der Lack geprüft wird. Gelb taucht nur als Licht auf, also in CTAs, als Lichtlinie und im aktiven Zustand. Gelb ist nie Fläche und nie Text auf hellem Grund.

**Schrift:**
- Eine Familie: **Archivo variabel** (Gewicht und Breite), OFL-Lizenz, selbst gehostet. Datei: `prototyp/fonts/archivo-wdth.woff2`, 90 KB, mit Lizenzdatei.
- Überschriften laufen mit `font-stretch:118%` breit, unter 480 px mit 108 %.
- Fließtext läuft mit 100 %. Preise haben tabellarische Ziffern.
- Begründung: Eine breite Grotesk passt zu Werkstatt und Fahrzeug, ohne nach Kostüm auszusehen. Eine Datei bedeutet einen Request.

**Farben** (`tokens.css`). Die Kontraste sind nach der WCAG-Formel gerechnet:

| Paar | Kontrast |
|---|---|
| text `#f2f3f4` auf ink `#0d0e10` | 17,4 |
| muted `#a3a8af` auf ink | 8,1 |
| muted auf ink-3 | 6,8 |
| Gelb auf ink / on-y auf Gelb | 15,9 |
| paper-text auf paper `#edeff0` | 16,1 |
| paper-muted auf paper | 6,4 |
| line-strong `#6e747b` (Rahmen) auf ink / ink-3 | 4,1 / 3,4 |
| paper-line-strong (Formularrahmen) auf paper-2 | 4,0 |
| ok / err auf ink | 10,1 / 8,4 |
| **Gelb auf paper** | **1,1 → verboten** |

**Fläche:**
- Dunkle „Halle“ (`--ink`) für Bühne und Bilder.
- Heller „Hallenboden“ (`--paper`) für Preise und Lesestrecken.
- Keine Verläufe, kein Glas.
- Karten nur dort, wo sie etwas einrahmen: Formular, Hinweis, Tabelle.

**Raster und Abstand:**
- 4er-Skala `--s-1…--s-10`, Abschnittsabstand `clamp(64px, 8vw, 128px)`.
- Inhaltsbreite höchstens 1240 px. Radien 6, 10 und 16. Tippziele mindestens 48 px.

**Komponenten** (`prototyp/_quelle/components.css`):

| Bereich | Komponenten |
|---|---|
| Navigation | Navigation mit Menü als Panel von unten, Fokusfalle und Escape |
| Startbereich | Vertrauensleiste mit BFA, Hero mit Lichtlinie |
| Leistungen und Preise | Leistungsliste mit Preiszeile, Fahrzeugklassen-Schalter (sticky, gilt seitenübergreifend), Wohnmobil-Längentabelle |
| Bilder | Vorher/Nachher-Regler (Tastatur und Range-Input), Galerie mit Filter (aria-pressed, Live-Status) |
| Vertrauen | Bewertungen, Schritte, Fakten |
| Abschluss | FAQ (details/summary), Formular mit Inline-Fehlern, Abschlussblock, Footer mit BFA, mobile Dock-Leiste |

**Bildsprache:**
- Nur echte Fotos aus der Halle. Hochformat vom Handy wird ehrlich als 9:16 gezeigt und nicht beschnitten.
- Kennzeichen unkenntlich, keine Stockbilder.
- Die Bildunterschrift nennt Fahrzeug und Leistung.

**Bewegung.** Quellen: Emil Kowalski (Skill `emil-design-eng`, `review-animations`) und die motion-design-Regeln des Projekts.
- Kurven:
  - ease-out `cubic-bezier(.23,1,.32,1)`;
  - ease-in-out `(.77,0,.175,1)`;
  - Panel `(.32,.72,0,1)`.
- Zeiten:
  - Druck `scale(.97)` in 140 ms;
  - UI 200 ms;
  - Panel 320 ms;
  - Lichtlinie 1100 ms, läuft einmal.
- Bewegungsmuster:
  - Formverwandlung statt Überblendung: Der Daumen im Schalter gleitet, Preise rollen (alt nach oben, neu von unten).
  - Die H1 erscheint Wort für Wort aus der Unschärfe, 70 ms Versatz.
  - Immer etwas in Bewegung: Das Hero-Foto driftet langsam über 24 s, maximal 4,5 % Zoom.
- Hover gibt es nur bei `(hover:hover) and (pointer:fine)`.
- `prefers-reduced-motion` macht die Bewegung sanfter, nicht null. Drift, Lichtlinie, Rollen und Unschärfe entfallen, Opazität bleibt.
- Die Werte 24 s Drift, 70 ms Versatz und 1100 ms Lichtlinie sind eigene Festlegungen.

## 3. Entscheidungen

| Entscheidung | Warum / Kundenproblem | Nutzerführung und Verkauf | Technik | Kennzahl |
|---|---|---|---|---|
| **Prüflicht als einziges Motiv** (Lichtlinie über dem Hero, Trenner im Vorher/Nachher, Unterstreichung im Menü) | Kunden können Qualität vorher nicht prüfen. Das Licht zeigt, wie Carcura prüft. | Ein wiedererkennbares Zeichen statt vieler Effekte. Der Blick geht zum CTA. | Nur CSS (clip-path und Keyframe), kein Video | Scrolltiefe Start, Klickrate Hero-CTA |
| **Fahrzeugklassen-Schalter, sticky und seitenübergreifend** | „Was kostet das für meinen SUV?“ ist die erste Frage. Bisher gibt es zwei Preise nebeneinander. | Einmal wählen, danach zeigt jede Seite den passenden Ab-Preis. Wohnmobil fragt nach der Länge. | localStorage plus `?klasse=`, ohne JS stehen die Klein/Mittel-Preise da | Anteil Anfragen mit passender Klasse, weniger Rückfragen |
| **Listen statt Karten** | Kartengitter wirkt beliebig und versteckt Preise in Kästen | Zeile mit Leistung, Inhalt und Preis rechts ist schnell überfliegbar | Weniger DOM, kein Kartengitter-Bruch mobil | Zeit bis zum ersten CTA-Klick |
| **Heller Hallenboden für Preise** | Lange Preislisten auf Schwarz ermüden | Hell heißt Lesen und Entscheiden, dunkel heißt Zeigen | Zwei Kontexte in den Tokens (paper-*) | Klickrate „Anfragen“ in Preisabschnitten |
| **Eine Schrift (Archivo variabel)** | Systemschrift wirkt wie ein Baukasten, zwei Familien kosten Ladezeit | Hierarchie über Breite und Gewicht | Eine woff2-Datei mit 90 KB, preload, swap | LCP < 2,5 s mobil |
| **Vorher/Nachher-Regler** | „Lohnt sich das?“ Ein Standbild überzeugt weniger als selbst schieben. | Interaktion mit echtem Kundenauto, danach CTA | Unsichtbarer Range-Input, Tastatur und aria-valuetext | Interaktionsrate Regler, folgende Anfragen |
| **Mobile Dock-Leiste** (Anrufen, WhatsApp, Anfragen) | Am Handy ist der Kontakt sonst mehrere Wischer entfernt | Immer ein Daumen-Ziel. Gelb ist nur „Anfragen“. | fixed, safe-area, ab 1100 px aus | Klicks tel:/wa.me pro Sitzung |
| **Formular ohne Pflichtfotos**, Fotos per WhatsApp | Upload am Handy bricht oft ab | Wenige Pflichtfelder, Fotos über den Weg, den Kunden schon nutzen | Inline-Fehler, Fokus auf den ersten Fehler, Live-Region | Abschlussrate Formular |
| **Karte nur als Link** | Ein eingebettetes Google Maps lädt Fremdinhalt vor der Einwilligung (DSGVO) | Adresse plus Link „Route planen“ | Kein Drittanbieter-Request | – |
| **BFA-Badge oben und unten** auf der Startseite (offizielle Datei, Link zum Verband) | Fremde Kunden suchen ein neutrales Qualitätszeichen | Vertrauensleiste über der Navigation, Wiederholung im Footer jeder Seite | Bild von carcura.info, Alt-Text wie live | – |

## 4. Fotoliste: was fehlt

1. **Wohnmobil:** Es gibt kein einziges eigenes Foto. Gebraucht werden außen, Dach und Innenraum.
2. **Halle hell und aufgeräumt.** Das alte „hd.jpg“ liefert 404.
3. **Lackprüfung mit Lampe.** Das ist das Motiv der ganzen Seite.
4. Händlerhof und Fahrzeugabholung mit dem eigenen Fahrzeug.
5. Vorher/Nachher für Scheinwerfer, Tierhaare, Polsterfleck und Geruch/Ozon.
6. Arbeitsfotos von Dampfreiniger, Motorraum und Leder.
7. Treuekarte und Gutschein als Fotos.
8. Team bei der Arbeit, nicht nur gestellt.
9. Partnerlogos, nur mit schriftlicher Freigabe.
10. Ersatz für die 17 kaputten Bilder (siehe 1.).

## 5. Fremd-Skills

| Skill | Ergebnis | Status |
|---|---|---|
| emil-design-eng | skill-security-auditor PASS | installiert |
| review-animations | skill-security-auditor PASS | installiert |
| interaction-design | skill-security-auditor PASS | installiert, nur SKILL.md; references nicht übernommen |

- Alle drei sind reiner Text und in `docs/SICHERHEITSPRUEFUNG-FREMDSKILLS.md` dokumentiert.
- skills.sh war durch einen Vercel-Checkpoint blockiert. Die Suche lief deshalb über GitHub.

## 6. Prüfung

| Prüfung | Ergebnis |
|---|---|
| Playwright, 33 Seiten × 390/768/1440 | 0 Konsolenfehler, 0 fehlgeschlagene Requests, 0 horizontaler Überlauf |
| Preise | nur v5-Werte. Kein „inkl. MwSt.“, kein Waschset, keine alten Pakete. Überall „ab“, Kleinunternehmer-Hinweis nach § 19 UStG. |
| Bewertungen | nur wörtliche Google-Zitate ohne Namen. Wertung „4,8 aus 19“ mit Vermerk „Zahl live prüfen“. |
| web-design-guidelines | sauber: Skip-Link, Fokus sichtbar, Labels und autocomplete, kein `transition: all`, Bilder mit Maßen und alt, `color-scheme`, `theme-color`, safe-area, Font-Preload, Zoom nicht gesperrt |
| behoben in dieser Runde | Fokusring der Felder zu schwach (components.css:372, jetzt 2 px Outline); Wunschtermin ohne `autocomplete="off"`; Preis brach mobil um (components.css:211); Wohnmobil-Tabelle mobil nur noch mit gewählter Länge (components.css:251); Trenner der Vertrauensleiste mobil |
| bewusste Abweichungen | Drift-Schleife ohne Pause-Knopf: nur 4,5 % Zoom, rein dekorativ, bei reduzierter Bewegung aus. Title Case und „2. Person, kein Ich“ gelten nicht fürs Deutsche. Carcura spricht als „wir“. |
| Kontaktbogen | `/tmp/claude-0/s/235984469826/scratchpad/kontaktbogen-prototyp.png`, Einzelaufnahmen in `/tmp/claude-0/s/235984469826/scratchpad/proto/` |

## 7. Bewertung (eigene Einschätzung, 0–100)

| | Ist (live) | Ziel (Prototyp) |
|---|---|---|
| Design | ca. 58 | ca. 85 |
| Mobile | ca. 62 | ca. 88 |

Der Prototyp erreicht das Ziel erst mit echten Fotos aus Punkt 4. Am meisten fehlen das Wohnmobil-Foto und die Lackprüfung.

## 8. Offen – zu bestätigen

1. **Wohnmobil über 7 m:** Live steht, die Halle fasse 4 m Höhe und 7 m Länge. v5 nennt aber Preise für über 7,5 m. Im Prototyp steht dazu „sprechen wir den Ort vorher mit dir ab“. Stimmt das?
2. **Nachkontrolle Keramik:** live nach 6 Monaten, v5 sagt 12 Monate bzw. einmal im Jahr im Abo.
3. **Abo-Mindestlaufzeit:** Die Abo-Bedingungen nennen live 12 Monate, v5 3 Monate. Die Bedingungsseite muss angepasst werden.
4. **Google-Wertung** vor dem Start live prüfen. Live stehen 18 und 19 gemischt.
5. Stichtag der Preise: 05.01.2027 laut v5, 01.02. laut älterem PDF.
6. „Full Detailing“ ist nicht in v5 und deshalb nicht aufgenommen.
7. **Anrede:** Endkunden werden geduzt, die Händlerseite gesiezt, weil Geschäftskunden das so erwarten. Bitte bestätigen.
8. „Hält bis 12 Monate“ (Sprühversiegelung) ist wie vorgegeben weggelassen.
9. 17 kaputte Bilder und die Hotlink-Sperre auf der Live-Site (siehe 1.).
