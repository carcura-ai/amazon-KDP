# Technik, SEO & Performance – Carcura-Redesign 2027 (Phase 1, nur Konzept)

Modus: L99 (Architektur, Recht, Messung) · Stand 14.12.2026 · Agent 3
Nur gelesen: WordPress-MCP-Lesetools, öffentliches HTML, Lighthouse, Playwright. **Keine** Schreibaufrufe, kein Formular abgeschickt.

Dateien: `url-inventar.csv` (35 URLs) · `galerie-inventar.csv` (28 Medien) · `messwerte.json` (Rohwerte).
Screenshots nur im Scratchpad (`/tmp/claude-0/s/235984469826/scratchpad/shots/`).

---

## 0. Bewertung (gemessen vs. Einschätzung getrennt)

| Bereich | Gemessen | Einschätzung 0–100 | Begründung |
|---|---|---|---|
| SEO-Struktur | Lighthouse SEO 100 in allen 10 Läufen; 27/27 Index-Seiten mit eindeutigem Titel, eindeutiger Meta-Beschreibung, genau 1 H1, Canonical = URL; keine kaputten internen Links | **80** | Abzüge: 13 Index-Seiten ohne `og:image` (auch die Startseite), zwei getrennte Firmen-Einträge im Schema, Preise fest in 17 JSON-LD-Blöcken und 9 Titeln, robots.txt ohne Sitemap-Zeile |
| Ladegeschwindigkeit | Lighthouse Performance mobil 47–79, Desktop 70–98 | **58** | LCP mobil gut bis auf Galerie (9,9 s) und Firmenkunde (6,7 s); Total Blocking Time mobil 0,76–1,93 s, fast ganz durch Google-Tags |
| Mobile Experience | Kein horizontales Überlaufen, CLS mobil 0–0,02, Barrierefreiheit 96–100 | **72** | TBT von 0,8–1,9 s heißt: Tippen reagiert spürbar verzögert (INP-Risiko); das Cookie-Banner ist auf Firmenkunde das LCP-Element |
| Technische Qualität | 21 Plugins (20 aktiv), 5 mit Updates; 120 KB Inline-CSS und 78 KB Inline-JS je Seite; statische Dateien ohne Cache-Header; keine Sicherheits-Header | **55** | Fünf sich überschneidende Carcura-CRM-/Lead-Plugins, Kubio-Altlasten (8 Schriftfamilien, WooCommerce-Mini-Cart-Markup ohne WooCommerce) |

**Labor gemessen am 14.12.2026**, aus einem Cloud-Container (Standort und Proxy unbekannt), je 1 Lauf. **Felddaten (CrUX) gibt es keine**: Die PageSpeed-API lieferte ohne Schlüssel HTTP 429. Die Werte sind Richtwerte und kein Google-Urteil.

---

## 1. Inventur (Details: `url-inventar.csv`)

- **36 WordPress-Seiten, 0 Beiträge.** Davon 31 veröffentlicht, 2 Entwürfe (AGB 749, Datenschutz-Ergänzungen 750), 2 privat (Akquise-Liste 1145, Auftragsbuch 1267 → öffentlich 404, korrekt). Dazu `/treuekarte/` als Plugin-Route (noindex).
- **Sitemap** (`/sitemap_index.xml` → nur `page-sitemap.xml`): 27 URLs, also genau alle Seiten mit `index`. Die 6 Rechtsseiten (Datenschutz, Cookie, Widerruf, Kündigen, Abo-Bedingungen) stehen bewusst auf `noindex`. **Vollständig.**
- **robots.txt** ist eine echte Datei im Webroot (`Disallow:` leer), **ohne `Sitemap:`-Zeile**. Rank Math kann sie deshalb nicht bearbeiten.
- **Titel** 32–65 Zeichen, **Meta-Beschreibungen** 115–162 Zeichen, keine doppelt. **H1:** jede Index-Seite genau 1. `kuendigen` und `cookie-richtlinie-eu` haben keine H1 (beide noindex).
- **JSON-LD:** 23 Seiten. Rank Math liefert Organization/WebSite. Auf der Startseite steht zusätzlich ein eigener Block `AutomotiveBusiness/LocalBusiness` mit Öffnungszeiten und `priceRange €€`. Leistungsseiten haben `Service + Offer + FAQPage + BreadcrumbList` (Inline in wp:html). **Ohne Schema:** galerie, partner, spezialreinigung-auto, impressum.
- **Kontaktwege:** WhatsApp `wa.me/491706669516` und `tel:+491706669516` auf allen 32 öffentlichen Seiten (Leiste `cc-mbar`), `mailto:carcura@web.de` auf 10 Seiten.
- **Formulare:**
  - Schnellanfrage `#ccQfForm` (Block 1062) auf 13 Seiten.
  - Anfrage-Formular `#ccRqForm` auf /anfragen/.
  - Beide senden per JS `POST /wp-json/ccrr/v1/lead` (Plugin Carcura Revenue). Der Lead-Alarm schickt die Anfrage an Telegram, WhatsApp-Klicks zählt er über `/wp-json/carcura-lead-alarm/v1/wa-klick`.
  - Das Kündigungsformular `.cck-form` sendet per POST an /kuendigen/.
  - Contact Form 7 ist aktiv, auf keiner Seite steht ein CF7-Formular. Trotzdem werden seine JS/CSS überall geladen.
- **Weiterleitungen (Rank Math):** 6 aktiv.
  - 301: `firmenkunde-werden(/)` → /firmenkunde/ und `https-carcura-info-leistungen` → /leistungen/
  - 302: `karte` → Treuekarte
  - 302: zwei Kalender-Kurzlinks → `.ics` in /uploads/
  - http→https und www→ohne www: 301.
  - **Interne Links:** 82 geprüft, 0 × 404. Nur `?page_id=122` läuft über einen 301.
- **Preise:**
  - 22 Seiten zeigen Preise im Text, 17 im JSON-LD (`Offer.price`), 9 im SEO-Titel und 20 in der Meta-Beschreibung.
  - Alle sind fest eingetippt, Stand 2026.
  - Die Spalte `preis_ids_v5_betroffen` zeigt, welche v5-Preise ersetzt werden müssen. `preise_ohne_v5_zuordnung` zeigt Werte ohne eindeutiges v5-Gegenstück (z. B. 229 € Leasing-Paket, 150/169/174 €, Abo-Staffeln auf /leistungen/ und /anfragen/) – **offen – zu bestätigen**.
- **NAP:** Impressum, Rank Math und eigenes Schema stimmen überein: Carcura GbR, Hauptstr. 7, 57632 Walterschen, +49 170 6669516, carcura@web.de. Kleine Abweichung: `addressRegion` steht einmal als „Westerwald“ (Rank Math), einmal als „Rheinland-Pfalz“ (eigener Block).
- **Open Graph:** Auf allen Seiten vorhanden. **`og:image` fehlt** auf 13 Index-Seiten, darunter Startseite, alle 5 neuen Ortsseiten, Gutschein, Partner, Scheinwerfer, Tierhaare und Wohnmobil. Beim Teilen über WhatsApp erscheint dann kein Bild.
- **Bild-Alt:** Alle Inhaltsbilder haben Alt-Texte. Je Seite fehlt der Alt-Text an 2 Logo-Bildern im Kubio-Kopf (`carcura-mail-logo-hd.png`).
- **Breadcrumbs:** nur als JSON-LD auf den Leistungs- und Ortsseiten, nicht sichtbar.

## 2. Galerie (/galerie/, ID 1655; Details: `galerie-inventar.csv`)

- **Technik:** eigener `wp:html`-Block, kein Galerie-Plugin. Die Kacheln sind `<button class="t" data-img|data-vid>`. Die eigene JS-Lightbox ist per Tastatur bedienbar (Enter/Leertaste, Escape) und baut Videos erst beim Öffnen mit `preload="none"` ein. Die Schaltflächen haben gute `aria-label`.
- **Inhalt:** 20 Inhaltsbilder (12 Fotokacheln, 3 Vorher/Nachher-Paare, 2 Video-Poster) und 4 Videos (MP4 H.264, 720×1280, 5,8–8 s, 355–682 KB). Zwei Videos laufen zusätzlich inline mit `preload="metadata"`.
- **Formate:** WebP bis auf 1 JPEG (`IMG_1962-1-scaled.jpeg`, 1440×2560, 439 KB) und 3 JPEG-Poster. Hochformat 9:16.
- **Hauptproblem:** Für jede Kachel wird die **volle Datei** geladen (bis 1080×1918, 267–300 KB), **ohne `srcset`/`sizes`** und ohne `width/height` an den meisten Kacheln. Lighthouse schätzt **3,0 MB Einsparung** durch passende Größen. Mobil LCP **9,9 s**, Seitengewicht **3,9 MB** (Lighthouse) bzw. 4,7 MB nach Scrollen (Playwright).
- Lazy Loading: 22 von 27 `<img>` mit `loading="lazy"`. Das erste sichtbare Bild ist ebenfalls lazy und hat kein `fetchpriority`, das verzögert den LCP.
- Kein Schema (ImageObject/VideoObject) und keine Bild-Sitemap.

## 3. Plugins, Theme, Code, Tracking, Recht

**Theme:** Kubio 1.0.96 (Block-/FSE-Theme) + Plugin Kubio 2.9.6 (Auto-Update an). **Additional CSS:** nur die Cookie-Banner-Anpassung für Mobil (06.12.2026).

**Wiederverwendbare Blöcke (5):** 1111 LP-CSS (15 KB), 1112 LP-Skript, 1258 Ortsseiten-CSS (11 KB), 1062 Schnellanfrage (13 KB), 1099 WhatsApp je Leistung + Klickzähler (11 KB). Sie werden je Seite **inline** ausgegeben. Dazu kommt das Seiten-eigene CSS, zusammen **120 KB Inline-CSS in 26 `<style>`-Blöcken und 78 KB Inline-JS** auf der Startseite (HTML 263 KB unkomprimiert). Der Browser kann davon nichts zwischenspeichern.

**Plugins (21):**

| Gruppe | Plugins | Befund |
|---|---|---|
| Eigene Carcura-Plugins | CRM Suite 4.2.0, Suite v2 2.0.0, Revenue Recovery 4.8.0, Firmenkunden Portal 1.5.0, Lead-Alarm 1.2.0, Mail-Relay 1.2.0, Treuekarte 1.1.0, Verträge kündigen 1.0.0; Newsletter & Rabatt 1.4.0 **inaktiv** | 4–5 überschneidende CRM-/Lead-Plugins → Pflege- und Konfliktrisiko. Im Repo liegen nur Lead-Alarm, Mail-Relay, Treuekarte, carcura-preise (+ Bridge-Datei); die übrigen sind dort nicht versioniert (**offen**) |
| Fremd-Plugins | Kubio, Rank Math 1.0.284, Site Kit 1.191 (Update 1.193), Complianz GDPR 7.5.9 + AGB, WP Consent API, CF7 6.2.6, FluentSMTP (Update), Easy MCP AI (Update 2.6.0), Image Hub (Update), AI Provider for Anthropic (Update), Maintenance 4.33 | Maintenance und Image Hub sind im Normalbetrieb unnötig. CF7 ist ohne sichtbare Nutzung, lädt aber auf jeder Seite |

**Tracking (gemessen mit Playwright, Pixel-7-Emulation):**
- Vorhanden: Site Kit mit Google-Tag `GT-MQRTHBLB` (GA4 `G-GVKYYLLGMN`), Google Ads `AW-18306339433`, Consent Mode v2 mit Standard „denied“. Ein Meta Pixel ist **nicht** eingebunden.
- **Vor der Einwilligung:** `gtag/js` wird geladen (~370 KB, 1,1–2,3 s Hauptthread mobil). Es gibt **keine** Collect-Requests, das einzige Cookie ist `cmplz_policy_id`.
- **Nach „Akzeptieren“:** GA4-, Ads-Remarketing- und Doubleclick-Hits, die Cookies `_ga`, `_ga_*`, `_gcl_au` und `test_cookie`.
- **Bewertung:**
  - Cookies setzt die Seite erst nach der Einwilligung, das ist korrekt.
  - Das Laden des Google-Skripts vor der Einwilligung ist in Deutschland umstritten: Nach § 25 TDDDG ist das Auslesen von Geräteinformationen eine Frage der Auslegung, und die DSK sieht den „Advanced“ Consent Mode kritisch. **Rechtliche Bewertung offen – zu bestätigen** (Datenschutzberater). Technisch ist es außerdem die größte Leistungsbremse.

**Cookie-Consent:** Complianz, Opt-in, Banner mit „Akzeptieren / Ablehnen / Einstellungen ansehen“. „Ablehnen“ ist gleichwertig (Custom CSS 06.12.).

**Kündigungsbutton (§ 312k BGB), geprüft ohne Absenden:**
- Link „Verträge hier kündigen“ sichtbar im Footer jeder Seite ✓
- /kuendigen/ mit Pflichtfeldern Name, E-Mail und Vertrag, Auswahl ordentlich/außerordentlich und Zeitpunkt (nächstmöglich/Datum) ✓
- Schaltfläche **„Jetzt kündigen“** ✓
- Eingangsbestätigung per E-Mail laut Plugin-Beschreibung: **nicht live getestet** (Absenden würde einen Datensatz anlegen) → im Staging testen.
- Mängel: Seite ohne H1. Die Bestätigung muss auch **auf dem Bildschirm** erscheinen und speicherbar sein (§ 312k Abs. 4) → im Test prüfen.

**Weitere Befunde:**
- Zwei `.ics`-Abo-Kalender liegen öffentlich unter `/wp-content/uploads/2026/12/`. Die Namen sind schwer zu erraten, der Inhalt ist auch privat („Privat“-Kalender). Es gibt keinen noindex-Header. Geringes, aber unnötiges Risiko: `X-Robots-Tag: noindex` setzen oder an einen Ort außerhalb von /uploads verschieben.
- Server: nginx, HTTP/2, IP 188.68.47.169 (vermutlich netcup, **zu bestätigen**). Der Seiten-Cache greift (`x-cache-status: HIT`).
- **Statische Dateien ohne `Cache-Control`/`Expires`** (Lighthouse: Cache-Dauer 0 bei allen Dateien).
- Es fehlen HSTS, `X-Content-Type-Options` und `Referrer-Policy`.

## 4. Performance – Labor gemessen am 14.12.2026

Lighthouse 12, Chromium 147 headless, mobil = simuliertes Mittelklasse-Handy mit 4G-Drosselung, je 1 Lauf.

| Seite | Perf. mobil | LCP mobil | TBT mobil | CLS mobil | Perf. desktop | LCP desktop | CLS desktop | Gewicht | Requests |
|---|---|---|---|---|---|---|---|---|---|
| Startseite | 79 | 2,1 s | 762 ms | 0 | 98 | 1,0 s | 0 | 911 KB | 39 |
| Leistungen | 71 | 2,3 s | 1.511 ms | 0,02 | 70 | 0,7 s | **0,305** | 2,6 MB | 44 |
| Galerie | 50 | **9,9 s** | 1.121 ms | 0 | 80 | 2,6 s | 0 | **3,9 MB** | 58 |
| Keramik | 71 | 2,0 s | **1.819 ms** | 0 | 89 | 0,6 s | **0,191** | 1,1 MB | 43 |
| Firmenkunde | **47** | **6,7 s** | **1.930 ms** | 0 | 89 | 1,4 s | 0,069 | 840 KB | 38 |

TTFB laut Lighthouse ~0,13 s, mit Seiten-Cache gut. Ohne Drosselung (Playwright, Pixel 7) liegen alle LCP zwischen 1,1 und 1,8 s.

**Größte Bremsen (nach Wirkung):**
1. **Google-Tags (GT + AW):** 1,1–2,3 s Script-Zeit mobil, die längsten Long Tasks (bis 1.012 ms). Sie werden auch ohne Einwilligung geladen → Hauptursache für TBT/INP.
2. **Bilder ohne passende Größen:**
   - Galerie: 3 MB zu viel.
   - Header-Logo `carcura-logo-weiss.webp`: **213 KB bei 1200×600, angezeigt in 60×30**, auf jeder Seite.
   - Team-Foto als LCP der Startseite.
3. **Videos:** /leistungen/ startet 3 Autoplay-Videos (`preload="metadata"`, Autoplay lädt trotzdem) → 1,6 MB Medien.
4. **CSS/JS-Ballast:**
   - 120 KB Inline-CSS je Seite.
   - Kubio `block-library/style.css` mit 179 KB unkomprimiert blockiert das Rendern.
   - jQuery + Migrate blockieren das Rendern.
   - CF7-Skripte, wp-emoji, 8 Kubio-Schriftfamilien (lokal, gut, aber ~280 @font-face).
5. **Layout-Verschiebung Desktop:** `.cc-sv__shell` (Leistungen, 0,289) und `.cc-lp__hero-grid` (Keramik, 0,191). Der Hero hat keine reservierte Höhe, bevor Schrift/JS greifen.
6. **Cookie-Banner als LCP** (Firmenkunde): Das Banner ist das größte Textelement, und Complianz-JS verzögert es.

## 5. SEO-Technik – Zusammenfassung
Indexierbarkeit ✓ · Sitemap vollständig ✓ · keine doppelten Titel/Beschreibungen ✓ · keine internen 404 ✓ · Weiterleitungen sauber ✓ · Canonicals ✓ · Alt-Texte ✓ (bis auf 2 Logos) · og:image ✗ (13 Seiten) · robots.txt ohne Sitemap ✗ · LocalBusiness doppelt (Rank Math Organization + eigener AutomotiveBusiness-Block, ohne gemeinsame `@id`) ✗ · Rank Math „Business Type“ leer, keine Öffnungszeiten in Rank Math ✗ · Breadcrumbs nur unsichtbar · Preise in Titel, Meta und JSON-LD fest verdrahtet (46 Stellen in Titel, Meta und JSON-LD, dazu Fließtext auf 22 Seiten) ✗.
Altlinks aus dem Nov.-Mapping: `/preise/` und `/team/` liefern **404** (im alten URL-MAPPING als 301 geplant, nie angelegt).

## 6. Barrierefreiheit – Schnellcheck (axe-core 4, WCAG 2 A/AA, mobil)
- Startseite, Leistungen, Galerie, Keramik: **0 Verstöße**.
- Firmenkunde: **3 × `link-in-text-block`** (Links im Fließtext nur durch Farbe erkennbar) → unterstreichen.
- Lighthouse Barrierefreiheit 96–100.
- Fehlende H1 auf /kuendigen/ und /cookie-richtlinie-eu/.
- Größenwahl-Dialog des Preis-Plugins: `role="dialog"`, `aria-modal`, `aria-pressed` ✓. Fokusfalle und Fokus-Rückgabe sind im Staging zu prüfen.

---

## 7. Konzept

### 7.1 Architektur – kein Systemwechsel

| Option | Vorteile | Nachteile | Aufwand | Risiko |
|---|---|---|---|---|
| A · Kubio behalten, wie heute (Seiten als wp:html-Blöcke mit Inline-CSS) | kein Umbau, Team kennt es | 120 KB Inline-CSS je Seite, CSS mehrfach (1111, 1258, Seite), Kubio-Ballast bleibt, Design-Änderungen an vielen Stellen | gering | niedrig, aber die Schulden wachsen |
| **B · Kubio behalten + Plugin „carcura-site“** (empfohlen): Design-CSS/JS als **eine versionierte, cachebare Datei**, Header/Footer/Leisten als Shortcodes bzw. synced Patterns, Preise per Shortcode aus carcura-preise; Seiteninhalte bleiben wp:html-Blöcke mit `cc-*`-Klassen | URLs, Rank Math, Plugins bleiben; CSS einmal laden und cachen; schrittweise Seite für Seite umstellbar; Rücksprung durch Deaktivieren | Kubio-Grundlast (jQuery, block-library.css, Fonts) bleibt teilweise; Ausschalten ungenutzter Kubio-Assets per `wp_dequeue_*` ist zu testen | mittel (≈ 3–5 Arbeitstage Technik) | niedrig–mittel |
| C · schlankes Block-Child-Theme (z. B. auf Twenty Twenty-Five) | beste Leistung, sauberes Markup, `theme.json` statt Inline-CSS | Theme-Wechsel betrifft Kopf, Fuß und alle Kubio-Blöcke; Kubio-Abschnitte (Header, Galerie-Umgebung) müssen neu; Wechsel am Live-System | hoch (≈ 8–12 Tage) | mittel–hoch |
| D · statisches HTML (dist/ aus Nov.-Projekt) außerhalb WP | maximale Geschwindigkeit | bricht CRM, Lead-Alarm, Treuekarte, Kündigungsbutton, Rank Math → Systemwechsel | hoch | hoch |

**Empfehlung B.** Begründung: Der größte Leistungsverlust kommt nicht von Kubio selbst, sondern von den Google-Tags, den Bildgrößen und dem Inline-CSS. Diese drei lassen sich in B vollständig beheben. Option C erst nach dem Relaunch erwägen, wenn LCP/INP-Ziele trotz B verfehlt werden (Konfidenz ~75 %).

### 7.2 Zentrale Preisverwaltung – carcura-preise erweitern

**Ist (v1.1.0, nicht installiert):**
- Ersetzungsregeln je Seite (`_ccp_regeln`) oder ganzer neuer Inhalt (`_ccp_neu`), Umstellung zum Stichtag 05.01.2027 per Cron.
- Vorschau per Token-Cookie (`?ccp_vorschau=`), SEO-Felder für Rank Math.
- Größenwahl: `<span class="ccp-p" data-k data-g data-w>` + `ccp.js` mit den Klassen k/g/w.
- Das Plugin verhindert, dass Preise mehrfach eingetippt werden müssen, solange die Regeln greifen. Jede weitere Änderung braucht aber wieder neue Regeln: 46 Stellen in Titel, Meta und JSON-LD plus den Fließtext auf 22 Seiten.

**Soll: eine Preisquelle, überall per ID.** Einfachste tragfähige Form (keine eigene DB-Tabelle):

- **Preislisten-Typ `ccp_liste`** (nicht öffentlich, `supports: revisions`). Ein Beitrag ist ein Preisstand. Inhalt: JSON (s. u.).
  - `draft` = Entwurf.
  - `future` = freigegeben, gilt ab dem Veröffentlichungsdatum. WordPress schaltet ihn selbst frei, wie jetzt der Stichtag.
  - `publish` = aktiv. Es gibt immer genau eine aktive Liste. Die vorige wird auf `private` gesetzt = Archiv.
- **Änderungsprotokoll** = WP-Revisionen, mit Benutzer und Zeit gratis. Dazu ein Pflichtfeld „Grund“ je Speichern, als Meta der Revision.
- **Freigabe:** Speichern als Entwurf darf jeder Admin. „Freigeben“ (draft→future) nur nach Vorschau, mit Bestätigungsdialog und Häkchen „Preise geprüft“, und es wird protokolliert. Optionales Vier-Augen-Prinzip: Freigabe nur durch einen anderen Benutzer als den letzten Bearbeiter (Alex ↔ Richy).
- **Vorschau:** vorhandenes Token-Cookie. Die Seiten rendern dann die Entwurfsliste statt der aktiven.
- **Admin-Tabelle:** eine Seite mit Gruppen (PKW, Politur/Keramik, Extras, Wohnmobil, Händler, Abos). Je Zeile ID, Name, Varianten-Felder, „ab“, Einheit und der alte Wert daneben. Es gibt eine Prüfregel „Keramik ≥ 600 €“ (v5, Regel 6).
- **Ausgabe:**
  - Shortcode `[cc_preis id="keramik"]` → `<span class="ccp-p" data-k="990" data-g="1190">ab 990 €</span>`. Damit bleibt die vorhandene Größenwahl nutzbar.
  - `[cc_preis id="womo_innen" ]` → Spans mit `data-w1/w2/w3`. **`ccp.js` muss von 3 auf 5 Klassen erweitert werden:** k, g, w1 ≤6 m, w2 6–7,5 m, w3 >7,5 m.
  - `[cc_preis id="pkw_innen" variante="k" nur_zahl="1"]` für Tabellen.
  - Optional ein Block „Carcura Preis“ (dynamischer Block mit demselben Renderer).
  - **SEO:** Rank-Math-Variable `%cc_preis_keramik%` (Filter `rank_math/vars/register_extra_replacements`) für Titel und Meta. JSON-LD-`Offer.price` wird serverseitig aus derselben Quelle erzeugt (Filter `rank_math/json_ld` oder Shortcode im Inline-JSON). **Damit entfallen alle 46 fest verdrahteten Stellen.**
- Kleinunternehmer: Der Renderer gibt nie „inkl. MwSt.“ aus, „ab“ ist Standard (`ab:true`).

**Datenmodell-Skizze (Preisliste v5, verbindlich laut BRIEFING; gültig ab 05.01.2027):**
```json
{
  "version": "v5", "gueltig_ab": "2027-01-05", "waehrung": "EUR", "hinweis_ab": true,
  "klassen": {"k": "Klein bis Mittel", "g": "Groß (SUV, Van)",
              "w1": "Wohnmobil bis 6 m", "w2": "Wohnmobil 6–7,5 m", "w3": "Wohnmobil über 7,5 m"},
  "preise": [
    {"id": "pkw_aussen",        "gruppe": "pkw",   "name": "Außen komplett",       "v": {"k": 130}},
    {"id": "pkw_innen",         "gruppe": "pkw",   "name": "Innen komplett",       "v": {"k": 180}},
    {"id": "pkw_innen_aussen",  "gruppe": "pkw",   "name": "Innen + Außen komplett","v": {"k": 270}},
    {"id": "scheinwerfer",      "gruppe": "pkw",   "name": "Scheinwerfer (beide)", "v": {"k": 90}},
    {"id": "komplett_politur_1","gruppe": "lack",  "v": {"k": 650,  "g": 750}},
    {"id": "politur_1",         "gruppe": "lack",  "v": {"k": 480,  "g": 570}},
    {"id": "politur_2",         "gruppe": "lack",  "v": {"k": 750,  "g": 890}},
    {"id": "keramik",           "gruppe": "lack",  "v": {"k": 990,  "g": 1190}, "min": 600},
    {"id": "keramik_politur_2", "gruppe": "lack",  "v": {"k": 1290, "g": 1490}},
    {"id": "felgen_keramik",    "gruppe": "lack",  "v": {"k": 230,  "g": 250}},
    {"id": "scheiben_keramik",  "gruppe": "lack",  "v": {"k": 120,  "g": 140}},
    {"id": "extra_polster", "v": {"k": 70}}, {"id": "extra_tierhaare", "v": {"k": 40}},
    {"id": "extra_ozon", "v": {"k": 50}},    {"id": "extra_leder", "v": {"k": 50}},
    {"id": "extra_sitz_fleck", "v": {"k": 60}}, {"id": "extra_fleck_geruch", "v": {"k": 140}},
    {"id": "extra_notfall", "v": {"k": 200}}, {"id": "extra_lederversiegelung", "v": {"k": 40}},
    {"id": "extra_motorraum", "v": {"k": 90}},
    {"id": "hol_bring_km", "einheit": "€/km", "ab": false, "v": {"k": 2}, "frei_km": 10},
    {"id": "womo_aussen",          "v": {"w1": 200,  "w2": 200,  "w3": 200}},
    {"id": "womo_innen",           "v": {"w1": 320,  "w2": 370,  "w3": 430}},
    {"id": "womo_innen_aussen",    "v": {"w1": 480,  "w2": 540,  "w3": 590}},
    {"id": "womo_politur_versieg", "v": {"w1": 750,  "w2": 960,  "w3": 1230}},
    {"id": "womo_komplett_politur","v": {"w1": 1020, "w2": 1230, "w3": 1550}},
    {"id": "womo_keramik_politur", "v": {"w1": 1790, "w2": 2290, "w3": 2890}},
    {"id": "haendler_ohne_politur","gruppe": "b2b", "v": {"k": 100}},
    {"id": "haendler_mit_politur", "gruppe": "b2b", "v": {"k": 200}},
    {"id": "haendler_bonus_prozent","gruppe": "b2b", "einheit": "%", "ab": false, "v": {"k": 10}, "ab_menge": 10},
    {"id": "firmen_stunde",        "gruppe": "b2b", "einheit": "€/h", "v": {"k": 65}},
    {"id": "abo_aussen",           "gruppe": "abo", "einheit": "€/Monat", "v": {"k": 100}},
    {"id": "abo_innen",            "gruppe": "abo", "einheit": "€/Monat", "v": {"k": 130}},
    {"id": "abo_innen_aussen",     "gruppe": "abo", "einheit": "€/Monat", "v": {"k": 200}},
    {"id": "abo_keramik",          "gruppe": "abo", "einheit": "€/Monat", "v": {"k": 120}},
    {"id": "abo_keramik_innen",    "gruppe": "abo", "einheit": "€/Monat", "v": {"k": 230}}
  ]
}
```
Regel: Eine Variante, die fehlt, bedeutet bei PKW „gleich für k und g“ und beim Wohnmobil „nach Fotos“. Full Detailing (Hebebühne, 2.490/2.890 €) kommt **erst nach** der Entscheidung zu Variante A/B/C hinein (**offen**). Der Satz „Hält bis 12 Monate“ kommt erst nach dem Abgleich mit der Herstellerangabe auf die Seite (BRIEFING).

**Umstellungsweg:**
1. Plugin um die Liste und den Shortcode erweitern.
2. Seite für Seite die festen Preise durch Shortcodes ersetzen, solange die alte Liste aktiv ist. Für Besucher ändert sich dadurch nichts, prüfbar per Text-Diff.
3. Liste v5 als `future` zum 05.01.2027 freigeben.

Damit wird das Regel-/Stichtag-System von v1.1 überflüssig. Den v1.1-Mechanismus nur dann nutzen, wenn Schritt 2 bis Ende Dezember nicht fertig wird.

### 7.3 Staging – realistisch

| Weg | Machbarkeit | Bewertung |
|---|---|---|
| Staging-Kopie beim Hoster | Hoster vermutlich netcup (IP); ob der Tarif ein Staging hat, ist **offen – Alex fragen**. Ein Kopier-Plugin (WP Staging, Duplicator) ist nicht installiert | gut, falls vorhanden; sonst wäre ein Plugin-Install auf Live nötig (Freigabe) |
| Lokal: WordPress Playground / `wp-env` (Docker) | Plugins aus dem Repo laufen sofort. Die Live-Inhalte (Kubio-Header, Global Styles, Seiten) brauchen einen WXR-/DB-Export, den wir nur mit wp-admin-Zugang des Nutzers bekommen | **gut für Plugin-Code** (Preis-Plugin, carcura-site): Shortcodes, Admin-Tabelle und Freigabe testen ohne Risiko. Für pixelgenaue Seitenprüfung nur mit Export |
| Live mit Vorschau-Token / private Entwurfsseiten | vorhandener `ccp_vorschau`-Mechanismus, private Seiten sind öffentlich 404 (geprüft) | **gut für Inhalte**: neue Seiten als private Entwürfe, Ansicht nur eingeloggt oder per Token. Risiko: Es ist dieselbe Datenbank, Plugin-Aktivierungen wirken sofort |

**Empfehlung:**
- Kombination: Code in Playground/Docker, Inhalte als private Entwürfe live mit Token-Vorschau, und vor jeder Live-Schreibaktion die Freigabe des Nutzers.
- Ein echtes Hoster-Staging nur, wenn der Tarif es kostenlos hat.
- Das Absenden des Kündigungs- und Anfrageformulars wird nur im Docker- oder Hoster-Staging getestet.

### 7.4 URL-Mapping alt → neu
Grundsatz: **Alle 27 indexierten URLs und die 6 Rechtsseiten bleiben unverändert** (Pfad gleich, Status 200). Neue Seiten (z. B. eigene Abo-Seite, weitere Ortsseiten im 45-km-Radius) bekommen neue Pfade und brauchen kein Mapping.

| alt | neu | Status | Grund |
|---|---|---|---|
| alle 27 Sitemap-URLs + /datenschutz/, /cookie-richtlinie-eu/, /widerruf/, /kuendigen/, /abo-bedingungen/ | gleich | 200 | Rankings, Anzeigen-Ziele, GBP-Link behalten |
| /firmenkunde-werden(/) · /https-carcura-info-leistungen | /firmenkunde/ · /leistungen/ | 301 (besteht) | behalten |
| /karte | /treuekarte/?aktion=social | 302 (besteht) | behalten (QR/Social) |
| /preise/ | /leistungen/#preise | **301 neu** | heute 404; liegt nahe, dass Nutzer ihn tippen; war im Nov.-Mapping geplant |
| /team/ | /ueber-uns/ | **301 neu, optional** | heute 404; nur falls irgendwo verlinkt (GSC prüfen) |
| /agb/ | – | 404 lassen | Entwurf, nicht veröffentlicht |

Die vollständige Liste mit IDs steht in `url-inventar.csv`. Das Nov.-Mapping (`audit/URL-MAPPING.csv`) ist bis auf `/fahrzeugaufbereitung-waldbroel/` (neu seit 24.11.) und `/treuekarte/` vollständig und bleibt gültig.

### 7.5 Performance-Plan (Ziel: LCP ≤ 2,5 s, INP < 200 ms, CLS < 0,1 – mobil, Feldwerte p75)

| # | Maßnahme | Erwartete Wirkung (Schätzung) | Aufwand |
|---|---|---|---|
| 1 | Google-Tag **erst nach Einwilligung** laden (Complianz: Site-Kit-Skript blockieren bzw. GA4 über die Complianz-Integration; Consent Mode „Basic“) | TBT mobil −0,7 bis −1,5 s → INP-Ziel erreichbar; für Nutzer ohne Einwilligung ~370 KB weniger | klein |
| 2 | Header-Logo als 120×60-WebP/SVG (statt 213 KB), OG-Bild separat | −210 KB auf jeder Seite | klein |
| 3 | Galerie: Kacheln mit WP-Zwischengrößen + `srcset/sizes`, `width/height`, erstes Bild ohne lazy + `fetchpriority="high"`, Vollbild erst in der Lightbox | LCP Galerie 9,9 s → < 2,5 s; −3 MB | mittel |
| 4 | Leistungen: Autoplay-Videos nur im Sichtbereich starten (IntersectionObserver), sonst Poster | −1,6 MB beim Laden | klein |
| 5 | CSS aus Blöcken 1111/1258 und Seiten-`<style>` in eine cachebare Datei (Plugin carcura-site); Kubio-Schriften auf 1–2 Familien; wp-emoji, CF7-Assets auf Seiten ohne CF7 und ungenutztes jQuery abschalten (testen) | HTML −120 KB, Render-Blocking −0,3 bis −0,6 s | mittel |
| 6 | Hero-Höhe reservieren (`min-height`/`aspect-ratio`) für `.cc-sv__shell`, `.cc-lp__hero-grid` | CLS Desktop 0,31/0,19 → < 0,05 | klein |
| 7 | Server: `Cache-Control: max-age=31536000, immutable` für /wp-content/ (Assets mit `?ver=`), HSTS + Basis-Sicherheitsheader | Wiederholungsbesuche deutlich schneller | klein, **Hoster-Zugang nötig (offen)** |
| 8 | Cookie-Banner: kleiner und ohne Verzögerung rendern (Complianz-CSS ist schon angepasst), damit es nicht das LCP-Element ist | LCP Firmenkunde 6,7 s → ~2 s (Schätzung, mit #1) | klein |

Erfolgsprüfung: Lighthouse mobil vorher/nachher für dieselben 5 Seiten (Skript liegt im Scratchpad, kann nach `tools/` übernommen werden), danach 28 Tage Felddaten in der Search Console (CWV-Bericht).

### 7.6 Datenschutzkonformes Tracking
1. **Ohne Einwilligung keine Google-/Meta-Skripte** (Punkt 7.5 #1). Consent Mode v2 „Basic“ statt „Advanced“.
2. **Einwilligungsfreie Grundzählung im eigenen System:** Leads (`/wp-json/ccrr/v1/lead`) und WhatsApp-Klicks (`/wp-json/carcura-lead-alarm/v1/wa-klick`) werden schon serverseitig gezählt. Gespeichert werden nur aggregierte Zahlen je Seite/Tag/Quelle (`utm_*` aus der URL), keine IP, keine Cookies. Das ist der Hauptmaßstab für „Anfrage pro Werbe-Euro“ (CLAUDE.md: Quelle je Auftrag eintragen). Rechtliche Freigabe **offen – zu bestätigen**.
3. Mit Einwilligung: GA4 (Ereignisse `generate_lead`, `click_whatsapp`, `click_tel`, `price_class_select`) und die Google-Ads-Conversion „Lead“.
4. Meta Pixel: **nicht einbauen**, solange Meta-Anzeigen auf Chat/Instant-Formular zielen (die Conversion entsteht dort, nicht auf der Website).
5. Datenschutzerklärung und Complianz-Dienstliste an die tatsächlich geladenen Dienste anpassen. Telegram (Lead-Alarm) ist schon erwähnt ✓.

---

## Offene Fragen
1. Hoster und Tarif: Gibt es Staging und Zugriff auf Server-Header (nginx)?
2. Welche der 5 CRM-/Lead-Plugins sind wirklich in Benutzung? Wo liegt der Quellcode von CRM Suite, Suite v2, Revenue und Firmenkunden Portal?
3. Preise ohne v5-Zuordnung (Leasing-Paket 229 €, Werte 150/169/174 €, alte Abo-Staffeln, Gutscheinbeträge): entfallen sie oder bekommen sie neue IDs?
4. Full Detailing: Variante A/B/C – erst nach der Entscheidung in die Preisliste.
5. Rechtliche Bewertung: gtag-Laden vor Einwilligung und einwilligungsfreie Lead-Zählung.
6. Darf das Kündigungsformular im Staging mit einer Test-E-Mail abgeschickt werden (Bestätigungsseite + E-Mail prüfen)?

## Quellen
WordPress-MCP (wp_list_pages, wp_list_posts, wp_list_plugins, wp_get_active_theme, wp_get_custom_css, wp_list_blocks, wp_rm_list_redirects, wp_rm_get_settings, wp_count_media), öffentliches HTML aller 35 URLs (curl, 14.12.2026), Lighthouse 12.x, Playwright 1.63 + axe-core 4, `carcura-assistent/wordpress/carcura-preise/`, `carcura-web/redesign-2027/PREISE-V5.txt`, `Carcura_Claude_Gesamtprojekt/audit/URL-MAPPING.csv`.
