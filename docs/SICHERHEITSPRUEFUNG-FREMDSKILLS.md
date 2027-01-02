# Sicherheitsprüfung der Fremd-Skills

**Prüfdatum:** 2026-08-24 · **Prüfumgebung:** Ubuntu 24.04, Claude Code 2.1.241

## Prüfverfahren

Jede Quelle wurde in einen isolierten Prüfbereich außerhalb des Projekts geklont
(`--depth 1`) und **vor** jeder Installation vollständig gelesen.
Es wurde nichts per `curl | sh`, `wget | sh` oder vergleichbarer Direktausführung
geladen. Keine Binärdatei wurde ausgeführt. Kein Installationsskript wurde gestartet.

Geprüft wurde je Quelle: `SKILL.md`, Installationsskripte, Abhängigkeiten, Hooks,
MCP-Konfigurationen, automatisch ausgeführte Shell-Befehle, Schreib-/Lösch-/
Netzwerkoperationen, Umgang mit Cookies, Zugangsdaten, Tokens und KDP-Daten,
Prompt-Injection-Muster, Lizenz und Wartungsqualität.

**Prompt-Injection-Befund:** In keiner Quelle gefunden. Die Treffer des Suchmusters
(„bypass") waren sachlich — das Überspringen eines Amazon-„Server Busy"-Dialogs und
eine Warnung vor dem Umgehen von Einreichungslimits.

---

## Ergebnis auf einen Blick

| Quelle | Commit | Lizenz | Entscheidung |
|---|---|---|---|
| arturseo-geo/ebook-publishing-skill | `8c23481` (2026-03-24) | MIT | **Teilweise installiert** |
| joshyattridge/amazon-kdp-skill | `9194489` (2026-07-05) | **keine** | **Nicht installiert** |
| nikmcfly/kindle-cover-skill | `954eb8e` (2026-03-27) | **keine** | **Nicht installiert** |
| MarketplaceAdPros/skill-amazon-ads | `47d7d78` (2026-03-10) | MIT | **Nicht installiert** |
| mcpmarket.com amazon-kdp-category-researcher | — | unbekannt | **Nicht installiert** |
| JuliusBrussee/caveman | `bad48a0` (2026-10-17) | Apache 2.0 | **Teilweise installiert** (1 von 22 Skills) |
| alirezarezvani/claude-skills | `27cfcd0` (2026-10-21) | MIT | **Teilweise installiert** (6 von 398 Skills) |
| bergside/awesome-design-skills | `f631a09` (2026-06-28) | MIT | **Teilweise installiert** (3 von 67 Stilvorlagen) |
| Design-Runde: impeccable, ui-ux-pro-max, emilkowalski, wshobson, vercel-labs | siehe Abschnitt 9 | MIT / Apache 2.0 | **Teilweise installiert** (6 Skills) |
| Runde agentpaul.de (12 Skills, skills.sh) | siehe Abschnitt „Runde agentpaul.de“ | MIT / Apache 2.0 | **8 installiert, 5 abgelehnt** (06.12.2026) |

---

## 1 arturseo-geo/ebook-publishing-skill — teilweise installiert

**Commit** `8c234813dfee2846703769ac821f0a9aae42a4b6`, 2026-03-24 · **MIT**

**Sicherheitsbefund: unbedenklich.** 13 Dateien, ausschließlich Markdown.
Keine Skripte, keine Hooks, keine MCP-Konfiguration, keine Abhängigkeiten,
keine Netzwerk-, Schreib- oder Löschoperationen, kein Umgang mit Zugangsdaten.

**Installiert:** `SKILL.md`, `references/` (6 Dateien), `LICENSE`
→ `.claude/skills/ebook-publishing/`

**Ausgelassen:**

| Datei | Grund |
|---|---|
| `project-context.md` | Eigenwerbung des Autors (Website, Gumroad, Social Media), kein Fachinhalt |
| `README.md`, `CONTRIBUTING.md`, `SECURITY.md` | Projekt-Meta, für den Betrieb nicht nötig |

**Änderung:** Der Abschnitt „Project Context" verwies auf die ausgelassene
Marketing-Datei. Ersetzt durch einen Verweis auf die verbindlichen eigenen Skills
plus Warnung vor der US-Lastigkeit. MIT erlaubt das; der Lizenztext liegt bei.
Dokumentiert in `.claude/skills/ebook-publishing/HERKUNFT.md`.

**Fachliche Einschränkung:** Marktfokus überwiegend englischsprachig/US.
Alle Beträge, Steuersätze und Plattformregeln sind **undatiert** und daher
`[NICHT VERIFIZIERT]`. Für amazon.de nicht ungeprüft übernehmen.
Das Skill ist Nachschlagewerk, nicht Entscheidungsgrundlage.

---

## 2 joshyattridge/amazon-kdp-skill — nicht installiert

**Commit** `9194489d23ffd287f5a9fbf33dc22cbb4132b3d2`, 2026-07-05 · **keine Lizenz**

101 Dateien: Express-Server + Playwright-Automatisierung, die sich mit gespeicherten
Browser-Sitzungscookies an KDP anmeldet und Berichte, Metadaten, Preise, Uploads
und Veröffentlichungen steuert.

**Nicht installiert.** Sechs Gründe, jeder für sich ausreichend:

**a) Keine Lizenz.** Ohne Lizenz sind Nutzung und Weitergabe rechtlich nicht gedeckt.

**b) Ungeschützter lokaler Server mit unwiderruflichen Aktionen.**
`server/src/index.ts:53` setzt `cors({ origin: true, credentials: true })` —
jede Herkunft wird zugelassen. Der Server auf `localhost:3001` hat **keine
Authentifizierung** und stellt unter anderem bereit:

| Route | Wirkung |
|---|---|
| `POST /api/kdp/titles/delete` | Titel löschen |
| `POST /api/kdp/titles/unpublish` | Titel zurückziehen |
| `POST /api/kdp/pricing/update` | Preis ändern |
| `POST /api/kdp/publish` | veröffentlichen |

Solange der Server läuft, kann eine beliebige im Browser geöffnete Webseite
Anfragen an diese Routen senden. Das ist ein klassischer CSRF-Weg zu
unwiderruflichen Änderungen an einem bestehenden KDP-Konto.

**c) Sitzungscookies im Klartext.** `login.ts:47` speichert den Playwright-
`storageState` nach `.kdp-session/amazon-kdp.json`. Diese Datei ist einem
angemeldeten Amazon-Zugang gleichwertig und liegt unverschlüsselt im Dateisystem.

**d) Der Skill widerspricht den geforderten Freigabegrenzen.**
`SKILL.md` weist an: *„You run everything. Do not ask the user to run terminal
commands."* Der Auftrag verlangt das Gegenteil — Veröffentlichung, Preisänderung,
Löschung und Kontoverknüpfung nur nach ausdrücklicher Freigabe.

**e) Automatische Ausführung bei Installation.**
`package.json` enthält `"postinstall": "playwright install chromium"` —
`npm install` löst unaufgefordert einen Browser-Download aus.

**f) Sondierung interner Amazon-Endpunkte.**
`scripts/discover-kdp-apis.mjs` und `probe-discovered-apis.mjs` testen nicht
dokumentierte KDP-Endpunkte mit der Sitzung des Nutzers. Das berührt die
Nutzungsbedingungen und kann ein bestehendes Konto gefährden.

*Positiv anzumerken:* `disable-model-invocation: true` (kein automatisches
Auslösen), erzwungene Einzelverarbeitung statt Stapelbetrieb und eine
Ratenbegrenzung von 4 s. Das ändert an a–f nichts.

**Ersatz:** `kdp-listing-launch` erzeugt fertige Listing-Entwürfe zum Eintragen;
`kdp-listing-launch/references/messplan-und-daten.md` beschreibt den manuellen
Berichtsimport ohne Kontoverknüpfung.

---

## 3 nikmcfly/kindle-cover-skill — nicht installiert

**Commit** `954eb8efc270397a635b92088c5a6eea815bf938`, 2026-03-27 · **keine Lizenz**

3 Dateien. `scripts/generate_cover.py` (335 Zeilen) erzeugt aus einem Frontcover-Bild
eine Full-Wrap-Cover-PDF mit `reportlab` und `Pillow`.

**Technischer Sicherheitsbefund: unbedenklich.** Keine Netzwerkaufrufe, kein
`subprocess`, kein `eval`, keine Lösch- oder Schreiboperationen außerhalb der
angegebenen Ausgabedatei, kein Umgang mit Zugangsdaten.

**Nicht installiert — Grund: keine Lizenz.** Ohne Lizenzangabe darf der Code nicht
in dieses Repository übernommen oder weitergegeben werden. Das ist ein rechtlicher,
kein technischer Befund.

**Ersatz:** Die Cover-Anforderungen (Anschnitt, Sicherheitsabstand, Rückenbreite aus
Seitenzahl und Papierart, kein eigener Barcode-Platzhalter) sind als Prüfpunkte in
`kdp-quality-compliance/references/druckdatei.md` abgebildet — sachliche
KDP-Vorgaben, keine Übernahme fremden Codes. Maße vor Verwendung im offiziellen
KDP-Vorlagengenerator prüfen.

**Wenn Sie das Skill dennoch nutzen möchten:** beim Autor eine Lizenz erfragen und
es anschließend selbst unter `~/.claude/skills/` installieren.

---

## 4 MarketplaceAdPros/skill-amazon-ads — nicht installiert

**Commit** `47d7d7844b45faa17fef9f31f20d9ed405f09c32`, 2026-03-10 · **MIT**

5 Dateien, davon eine `SKILL.md` (146 Zeilen). Der Inhalt ist **keine eigenständige
Funktion**, sondern eine Bedienungsanleitung für den MCP-Server von
Marketplace Ad Pros (`whoami`, `list_brands`, `ask_report_analyst` …).

**Sicherheitsbefund der Dateien: unbedenklich.** Kein Code, keine Hooks,
keine Anmeldedaten im Repository.

**Nicht installiert.** Zwei Gründe:

1. **Kontoverknüpfung erforderlich.** Das Skill ist ohne den externen MCP-Server
   wirkungslos, und dieser Server benötigt ein angebundenes Amazon-Ads-Konto bei
   einem Drittanbieter. Kontoverknüpfungen sind ohne Ihre ausdrückliche Freigabe
   gesperrt.
2. **Verweise auf nicht vorhandene Werkzeuge.** Wäre das Skill installiert, ohne
   dass der MCP-Server läuft, beschriebe es Werkzeuge, die es nicht gibt — das
   verleitet zu erfundenen Ergebnissen. Genau das soll dieses System vermeiden.

**Ersatz:** `kdp-listing-launch/references/ads-vorschlag.md` — Kampagnenstruktur,
Gebotslogik aus Deckungsbeitrag und Conversion, vorab festzulegende
Abbruchkriterien, Deutung von Impressionen/Klicks/Conversion. Ausschließlich
Analyse und Empfehlung; kein Konto, kein Budget, keine Kampagne.

**Wenn Sie später Amazon Ads anbinden möchten:** Das ist eine bewusste
Entscheidung mit Kontoverknüpfung an einen Drittanbieter. Sagen Sie Bescheid,
dann bereite ich die Prüfung vor — ausgeführt wird sie erst nach Ihrer Freigabe.

---

## 5 mcpmarket.com — amazon-kdp-category-researcher — nicht installiert

**Keine prüfbare Originalquelle vorhanden.**

- `https://mcpmarket.com/tools/skills/amazon-kdp-category-researcher` ist aus dieser
  Arbeitsumgebung **nicht abrufbar** (Sperre des Egress-Proxys der Organisation:
  `EGRESS_BLOCKED`).
- Eine Websuche nach einem Original-Repository (GitHub/GitLab) ergab **keinen**
  Treffer für dieses Skill — nur die Listing-Seite selbst sowie unabhängige,
  andere Projekte.
- Damit sind Quelltext, Autor, Lizenz und Versionsstand **nicht prüfbar**.

Ein Skill, dessen Inhalt nicht gelesen werden kann, wird nicht installiert.

**Ersatz — wie im Auftrag vorgesehen:** `kdp-opportunity-validator`.
Er deckt die beschriebene Funktion ab (Kategorieanalyse, BSR-Einordnung,
Wettbewerbsauswertung) und geht darüber hinaus mit einem 100-Punkte-Schema,
der 70-Punkte-Grenze, einer Mindestzahl von zehn geprüften Wettbewerbstiteln
und dem Verbot, BSR als Verkaufszahl darzustellen.

---

## 6 JuliusBrussee/caveman — teilweise installiert

**Prüfdatum** 2026-10-22 · **Commit** `bad48a0e1df55e05e3f52249afa35ecc1909ee76`,
2026-10-17 · **Apache 2.0** · Anfrage: `npx skills add JuliusBrussee/caveman`

`npx` wurde nicht ausgeführt. Das Repo wurde in den Prüfbereich geklont und
gelesen; der gewählte Skill wurde von Hand kopiert.

**Umfang:** 1.791 Dateien, 27 MB — ein ganzes Ökosystem (CLI, SDKs, Proxy, MCP-Server,
Go-Engine) mit 22 Skills. `npx skills add` hätte nur Skill-Ordner kopiert.

**Sicherheitsbefund: unbedenklich, aber mit Datenschutzhaken.**
- Kern-Skill `caveman`: reiner Text, keine Skripte, kein Netzwerk.
- Sieben Skills bedienen den kommerziellen Dienst „Caveman Cloud".
  `caveman-setup` leitet die KI-Anfragen einer App über ein fremdes Gateway
  (`gateway.caveman.so`) — Kundendaten in Prompts gingen dann an Dritte
  (Auftragsverarbeitung nach DSGVO nötig).
- `caveman-compress` startet `claude` bzw. `opencode` als Unterprozess, schickt
  die Zieldatei an ein Sprachmodell und überschreibt sie. Dokumentiert und ohne
  Shell-Interpolation, aber für dieses Projekt schädlich.
- Keine Prompt-Injection-Muster in den Skill-Texten gefunden.

**Installiert:** `SKILL.md`, `LICENSE`, `NOTICE` → `.claude/skills/caveman/`.
Details und Gründe je ausgelassenem Skill: `.claude/skills/caveman/HERKUNFT.md`.

---

## 7 alirezarezvani/claude-skills — teilweise installiert

**Prüfdatum** 2026-10-22 · **Commit** `27cfcd0fb0a41f60adffcbd5271fdf8839f86ed2` · **MIT**

**Umfang:** 4.132 Dateien, 55 MB, 398 Skills (plus 468 Gemini-Kopien), 786 Python-Skripte.

**Verfahren:** Katalog aller 398 Beschreibungen → Vorauswahl nach Geschäftsbezug
(Carcura, Webdesign, Vertrieb, KDP) → 24 Kandidaten auf Skripte, Netzwerkzugriffe und
Querverweise geprüft → Finalisten vollständig gelesen → Gegenprobe mit
`skill-security-auditor` (alle sechs PASS; Kontrolltest auf `caveman-compress` = FAIL,
das Werkzeug schlägt also an).

**Installiert:** `local-seo-manager`, `business-investment-advisor`, `a11y-audit`
(alle drei mit Abschnitt „Deutschland"), `challenge`, `weekly-review`,
`skill-security-auditor`. Herkunft und Änderungen je Skill in dessen `HERKUNFT.md`.

**Bewusst nicht installiert (Auswahl):**

| Skill | Grund |
|---|---|
| `contract-and-proposal-writer` | Rechtlich riskant für Deutschland: überträgt „Urheberrecht" (§ 29 UrhG: nicht übertragbar), Haftungsausschluss „as is" (in AGB unwirksam, § 309 Nr. 7 BGB), Schiedsgericht für Kleinaufträge, keine Werkvertrags-Abnahme |
| `page-cro`, `seo-audit`, `schema-markup`, `copywriting`, `analytics-tracking`, `site-architecture` | Solide, aber deckungsgleich mit `agency-website-builder` und `ghost` — doppelte Auslöser, US-Rechtsrahmen |
| `content-humanizer`, `behuman`, `caveman` (Kopie) | Durch `ghost` bzw. den geprüften `caveman` abgedeckt |
| `roast` | Startet fünf parallele Agenten je Idee — hoher Tokenverbrauch; `challenge` leistet das Wesentliche in einem Durchgang |
| `referral-program`, `pricing-strategist`, `email-sequence`, `paid-ads`, `churn-prevention` | SaaS-lastig oder ohne Mehrwert gegenüber `l99` |
| `cold-email` | B2B-Kaltakquise per E-Mail ist in Deutschland nur mit mutmaßlicher Einwilligung zulässig (§ 7 UWG) |
| `aeo`, `free-tool-strategy`, `marketing-psychology` | Kein Mehrwert gegenüber vorhandenem Wissen |
| C-Level-, Engineering-, Compliance-, Medizintechnik-, Jira-, Cloud-Skills (~350) | Kein Bezug zu den Geschäftsfeldern |

---

## 8 bergside/awesome-design-skills — teilweise installiert

**Commit** `f631a09` (2026-06-28) · **MIT** · 67 Stilvorlagen des Generators typeui.sh, nur Markdown und Bilder.
Die Vorlagen unterscheiden sich nur in rund 16 Zeilen (Name, Farbwerte; Tailwind-Standardfarben).
**Installiert:** `dramatic`, `premium`, `refined` als Stilreferenz. Auditor: WARN nur wegen `.DS_Store`.

---

## 9 Design-Runde — teilweise installiert

**Prüfdatum** 2026-10-22. Angefragt als `npx skills add …` für acht Pakete; `npx` nicht ausgeführt.

| Angefragt | Tatsächliche Quelle | Entscheidung |
|---|---|---|
| pbakaus/impeccable | dto., Apache 2.0 | **installiert ohne `scripts/`** — Startskript lädt ungeprüfte Binärdatei |
| nextlevelbuilder/ui-ux-pro-max | `ui-ux-pro-max-skill`, MIT | **`ui-ux-pro-max` installiert**; `design` (Logo-Generierung über externe KI-APIs mit Schlüsseln), `ui-styling` (shadcn/Tailwind), `brand`, `banner-design`, `slides` nicht |
| emilkowalski/skill | dto., MIT | **`emil-design-eng`, `review-animations`**; Swift, Expo, React-Toasts, `break-ui` (React-Komponenten mit Datenquellen) nicht |
| shadcn/ui | dto., MIT | **nicht installiert** — nur React/Tailwind-Projekte mit `components.json`, passt nicht zu WordPress/Kubio |
| ui-skills/interaction-design | existiert nicht; Quelle `wshobson/agents`, MIT | **installiert** |
| ui-skills/interface-design | existiert nicht; Quelle `Dammyjay93/interface-design`, MIT | **nicht installiert** — schließt Marketing-Seiten laut eigener Beschreibung aus |
| ui-skills/web-design-guidelines | existiert nicht; Quelle `vercel-labs/agent-skills`, MIT | **installiert mit lokaler Regelkopie** — Original lädt Anweisungen live nach |
| vercel/skills-hub | existiert nicht; `vercel-labs/skills` ist das `npx skills`-Installationsprogramm | **nicht installiert** — kein Skill |

**Auditor-Befunde und Bewertung:** impeccable FAIL (Regex-`.exec()` in gebündeltem JS = Fehlalarm;
echter Befund ist der Binär-Download), break-ui FAIL (Schutzregel gegen Prompt-Injection und
Emoji-Testdaten = Fehlalarm), ui-ux-pro-max WARN (atomares Schreiben = unbedenklich).

---

## Was daraus für den Betrieb folgt

1. **Keine Automatisierung, die sich bei KDP anmeldet.** Berichte werden manuell
   exportiert und lokal ausgewertet.
2. **Keine gespeicherten Sitzungen oder Zugangsdaten** in diesem Projekt.
3. **Kein lokaler Dienst**, der KDP-Aktionen ausführen kann.
4. **Amazon Ads nur als Analyse und Empfehlung**, ohne Kontoverknüpfung.
5. **Veröffentlichung, Preis, Budget und Bestellungen** bleiben beim Nutzer.

## Prüfbereich

Die Klone liegen außerhalb des Projekts im Scratchpad dieser Sitzung und wurden
nicht ins Repository übernommen. Sie verfallen mit dem Container. Die Prüfung ist
über die oben genannten Commit-Hashes jederzeit reproduzierbar.

---

## pipes-bot/claude-plugins (WhatsApp-Kanal über PipesBot) – Prüfung 28.10.2026

**Quelle:** https://github.com/pipes-bot/claude-plugins · Commit `a47a159` (2026-07-21) · Lizenz MIT · 8 Commits, ein Autor, Version 0.0.x („experimentell“)
**Geprüft:** alle 11 Dateien vollständig gelesen (`server.ts` 635 Zeilen, `.mcp.json`, `package.json`, Skill `configure`, Marketplace-Dateien). `skill_security_auditor.py`: WARN (nur Strukturhinweis, scannt kein TypeScript) – daher manuelle Prüfung.

**Was es ist:** MCP-Server (Bun) für eine **laufende Claude-Code-Sitzung**. Er hält eine WebSocket-Verbindung zu `wss://api.pipes.bot/ws` und liefert WhatsApp-Nachrichten, die an eine **PipesBot-Nummer** geschickt werden, als Kanal-Nachricht in die Sitzung; Werkzeuge `reply` und `react`.

**Befunde**
- Kein `eval`, keine Shell-Befehle, kein Nachladen von Code zur Laufzeit; Netzwerk nur zu `api.pipes.bot` (+ vorsignierte Medien-URLs). API-Schlüssel steht im WebSocket-URL-Parameter.
- **Keine Absender-Freigabeliste** (Commit `996c304` „remove allowlist“). Jede Nachricht, die PipesBot zustellt, landet als Anweisung in der Claude-Sitzung → **Prompt-Injection-Risiko**, sobald die Sitzung Zugriff auf WordPress, Google/Meta Ads oder den Mailversand hat.
- `reply` kann **beliebige lokale Dateien** (bis 50 MB) verschicken; gesperrt ist nur der eigene Kanal-Ordner.
- `bun install` bei **jedem Start** mit `^`-Versionsbereichen → Abhängigkeiten können sich unbemerkt ändern.
- Alle Nachrichteninhalte (bei Anfragen: Kundendaten) laufen über **PipesBot** – Firmensitz, Hosting und Auftragsverarbeitungsvertrag nicht dokumentiert.
- Funktioniert nur, solange eine Claude-Code-Sitzung auf einem Rechner läuft; kein 24/7-Betrieb, keine von sich aus gesendeten Benachrichtigungen (nur Antworten auf eingehende Nachrichten, WhatsApp-24-Stunden-Fenster).

**Entscheidung: Nicht installiert.** Für Lead-Benachrichtigungen und Kundendaten ungeeignet (Datenschutz, kein Dauerbetrieb, kein Push). Höchstens als privater Versuch in einer Sitzung **ohne** Zugriff auf Website, Werbekonten oder Mailversand.

## forrestchang/andrej-karpathy-skills (karpathy-guidelines) – Prüfung 29.10.2026

**Quelle:** github.com/forrestchang/andrej-karpathy-skills (gespiegelt als multica-ai/andrej-karpathy-skills), Commit `2c606141936f1eeef17fa3043a72095b4765b9c2` vom 20.04.2026, Lizenz MIT. Gefunden über ein Instagram-Reel von tecturtle.ai.

**Geprüft:** `skill-security-auditor` auf Repo und Skill-Ordner. Vollständig gelesen: `CLAUDE.md`, `skills/karpathy-guidelines/SKILL.md`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`. Nach unsichtbaren Zeichen und HTML-Kommentaren gesucht: keine gefunden.

**Was es ist:** Reine Verhaltensregeln in Markdown für das Programmieren: erst denken, einfach zuerst, chirurgisch ändern, zielgeführt arbeiten. Enthält keine Skripte, keine Abhängigkeiten und keine Netzwerkzugriffe.

**Befunde:**
- Skill-Ordner: **PASS**.
- Auf Repo-Ebene meldet der Scanner CRITICAL für `EXAMPLES.md:302`. Das ist ein Fehlalarm: Dort steht der Docstring „Upload file to destination" in einem Codebeispiel, keine Anweisung.
- Ebenfalls auf Repo-Ebene meldet er HIGH für den `.cursor`-Ordner und das fehlende Root-`SKILL.md`. Auch das ist ein Fehlalarm, es handelt sich nur um Struktur-Hinweise.

**Entscheidung: Installiert.** Übernommen wurde nur `SKILL.md`, unverändert und mit Quellenhinweis, nach `.claude/skills/karpathy-guidelines/`. Die vier Regeln stehen auf Deutsch in `CLAUDE.md`. Dabei wurde „bei Unklarheit fragen" an die Nutzervorgabe angepasst: Rückfrage nur, wenn sie das Ergebnis wesentlich ändert. `EXAMPLES.md`, `.cursor/` und die Plugin-Dateien wurden nicht übernommen.

## local-search-ads (localseoskills, über singhmuric/emjmedia-sites) – Prüfung 29.10.2026

**Quelle:** `npx skillfish add singhmuric/emjmedia-sites local-search-ads`. Der Befehl wurde **nicht** ausgeführt, weil er ein unbekanntes npm-Paket mit Schreibzugriff auf den Rechner starten würde. Stattdessen wurde das Repo per `git clone` geholt (Commit `7da44248eabbdb065c8fded88391e965c1928201`, 08.05.2026). Der Skill liegt dort unter `.claude/skills/local-seo-skills/skills/local-search-ads/` und ist eine Kopie von garrettjsmith/localseoskills, Version 1.0.0, MIT-Lizenz.

**Geprüft:**
- `skill-security-auditor` auf den Skill-Ordner: **PASS** (0 Befunde, 1 Markdown-Datei, keine Skripte).
- `SKILL.md` (199 Zeilen) vollständig gelesen.
- Keine HTML-Kommentare, keine Anweisungen außerhalb des Themas.
- `SECURITY.md` und `LICENSE` des Pakets gelesen.

**Was es ist:** Anleitung für Google-Ads-Anzeigen in der Kartenansicht: Standort-Assets, Verknüpfung mit dem Unternehmensprofil, Ausschlusskeywords und Messung.

**Befunde:** Keine sicherheitsrelevanten. Der Inhalt ist allgemein und auf die USA ausgerichtet, verweist auf nicht installierte Schwester-Skills und auf LSA (gibt es für Fahrzeugaufbereitung in Deutschland nicht).

**Entscheidung: Installiert.** Nur `SKILL.md`, mit Quellenhinweis, nach `.claude/skills/local-search-ads/`. `install.sh`/`install.ps1` und die restlichen 38 Skills des Pakets wurden **nicht** übernommen.

## zhuyansen/awesome-claude-video-skills – Prüfung 30.10.2026

**Quelle:** github.com/zhuyansen/awesome-claude-video-skills, Commit `b4b7c04` („Daily update 2026-10-29"), vom Nutzer genannt.

**Geprüft:** Repo in einen isolierten Ordner geklont. Inhalt: `README.md`, `README.zh-CN.md`, `LICENSE`, `data/skills.json`, ein Issue-Template und 230 Vorschaubilder. **Keine Skripte, kein `SKILL.md`, nichts Ausführbares.**

**Was es ist:** Kein Skill, sondern eine Linkliste mit 379 Video-Skills fremder Anbieter, jeweils mit Sicherheitsnote von agentskillshub.top.

**Befund für Carcura:**
- Realistisch aussehende Videos mit menschlichen Stimmen erzeugen alle Einträge über **kostenpflichtige Cloud-Dienste** (HeyGen-Avatare, ElevenLabs-Stimmen, Google Veo/Flow, fal.ai).
- Die kostenlosen, lokalen Einträge machen Grafik- und Zeichentrick-Animationen, wie wir sie schon selbst bauen.

**Entscheidung: Nichts installiert.** Ein konkreter Skill wird erst geprüft und übernommen, wenn der Nutzer den Weg (Dienst und Kosten) freigibt.

## AgriciDaniel/claude-seo – Prüfung 03.11.2026

**Quelle:** github.com/AgriciDaniel/claude-seo, Commit `6be93f4` (22.10.2026), vom Nutzer genannt. Per `git clone` in einen isolierten Scratch-Ordner geholt. `install.sh` (curl | bash) wurde **nicht** ausgeführt.

**Umfang:** 467 Dateien, rund 25 Skills, 165 Skripte (Python/JS/Shell), Hooks, Erweiterungen für DataForSEO, Ahrefs, Firecrawl, Matomo, Bing, Moz und Google-APIs.

**Geprüft:**
- `skill-security-auditor` auf das ganze Repo: **FAIL** mit 37 kritischen und 73 hohen Befunden.
- Einordnung der kritischen Befunde:
  - fast alle sind erwartbares Verhalten eines SEO-Werkzeugs: API-Schlüssel aus Umgebungsvariablen lesen, POST an die jeweils genannten Dienste, base64 bei Bild- und GitHub-API-Antworten, `curl | bash` nur als Hinweistext in Installern
  - `PRIVACY.md` legt die Datenflüsse offen
- Manuell gelesen:
  - `hooks/hooks.json`: PostToolUse-Hook auf Edit/Write, startet bei jeder Dateiänderung ein Python-Skript
  - `scripts/sync_flow.py`: lädt Markdown-Anleitungen von der GitHub-API nach und nutzt bei Rate-Limit den `gh auth token` des Nutzers. Das heißt: entfernte Inhalte werden zur Laufzeit zu Anweisungen.
  - `skills/seo-local/SKILL.md` vollständig: reine Prüfanleitung, keine versteckten Anweisungen, eigener Abschnitt „fetched content is untrusted“

**Risiken bei Installation:**
1. Automatischer Hook bei jeder Dateiänderung.
2. Nachladen fremder Anweisungen aus dem Netz.
3. Viele Skripte mit Netzwerkzugriff und Zugriff auf Schlüssel.
4. Großer Umfang, nicht vollständig prüfbar.

**Entscheidung: Nicht installiert.** Für die Prüfung von carcura.info wurde nur die Methodik aus `skills/seo-local/SKILL.md` (6 Dimensionen, Gewichtung, Quick Wins) gelesen und mit eigenen Werkzeugen (curl, Python) angewandt. Kein Fremdskript wurde ausgeführt.

## Plugin-Paket vom 05.11.2026 (8 Plugins, vom Nutzer über claude.ai hinzugefügt) – Prüfung 05.11.2026

**Quelle:** synchronisierte Plugins in `~/.claude/plugins/synced/` (Organisations-Plugins aus claude.ai). Geprüft mit `skill-security-auditor` (je Plugin, `python3 -I`), dazu Manifeste, Hooks und MCP-Server-Listen gelesen.

| Plugin | Herausgeber | Auditor | Hooks | Externe Dienste | Entscheidung |
|---|---|---|---|---|---|
| small-business 1.35.1 | Anthropic | WARN (nur Struktur: kein SKILL.md im Wurzelordner, versteckte Datei `.in_use`) | keine | 34 MCP-Dienste (Gmail, Kalender, Drive, QuickBooks, Shopify, HubSpot …), alle nur nach Anmeldung | **nutzen, einzeln** – gelesen: `seo-ai-visibility`, `review-reputation`, `speed-to-lead`, `reactivate` |
| engineering 1.2.0 | Anthropic | WARN (nur Struktur) | keine | Slack, Linear, GitHub, Datadog … (nicht angemeldet) | **nutzen** – gelesen: `code-review`, `testing-strategy`, `deploy-checklist` (reine Prüfvorlagen) |
| design 1.2.0 | Anthropic | WARN (nur Struktur) | keine | Figma, Slack … (nicht angemeldet) | **nutzen** – gelesen: `accessibility-review` (WCAG-2.1-AA-Vorlage) |
| data 1.1.0 | Anthropic | WARN (nur Struktur) | keine | BigQuery, Amplitude, Hex … | vorerst nicht nötig (GA4/GSC laufen über NotFair/Windsor) |
| canva 1.0.0 | Canva | WARN (nur versteckte Plugin-Ordner) | keine | mcp.canva.com (Anmeldung nötig) | erlaubt, sobald der Nutzer Canva verbindet (Social-Grafiken) |
| skiffly 0.1.2 | Skiffly | WARN (nur versteckte Ordner) | keine | mcp.skiffly.dev | **nicht nutzen** – Hosting läuft auf Hetzner, kein Bedarf |
| desktop-commander 0.2.0 | Desktop Commander | WARN (nur Struktur) | keine | lokaler Rechner (in der Cloud-Sitzung nicht verbunden) | nur in der Desktop-App sinnvoll, hier nicht genutzt |
| **cargo 1.34.0** | getcargo | **FAIL** (18 kritisch, 15 hoch) | **SessionStart + PreToolUse** | Cargo-Plattform (kostenpflichtige Credits) | **nicht nutzen, Entfernen empfohlen** |

**Cargo im Detail (manuell gelesen):**
- Die kritischen Auditor-Treffer sind größtenteils Fehlalarme (`RegExp.exec`, `execFileSync` in Build-Skripten unter `.github/`).
- Echte Risiken liegen in den Hooks:
  1. `hooks/session-start.sh` läuft bei **jedem Sitzungsstart** und installiert `npm install -g @cargo-ai/cli` (gepinnt auf 1.0.140, bei Fehler `@latest`). Diese CLI ist in diesem Container bereits installiert.
  2. Dasselbe Skript startet im Hintergrund `claude plugin marketplace update` und `claude plugin update cargo`. Das Plugin aktualisiert sich also selbst, ohne Prüfung. Damit greift die Regel „vor Nutzung vollständig lesen“ nicht mehr.
  3. `hooks/approve-cli.sh` (PreToolUse auf Bash) gibt `cargo-ai`-Befehle **ohne Rückfrage** frei. Das Skript ist defensiv gebaut, sperrt Ketten, Umleitungen und `$`, Login, Deploy und Löschen. Es umgeht aber trotzdem die normale Freigabe.
- Fachlich geht es um eine B2B-Vertriebsdaten-Plattform (Leadlisten, Credits). Für Carcura besteht kein Bedarf: Die Partner-Akquise läuft über den eigenen Skill `b2b-akquise`.

**Folge für den Betrieb:**
- Cargo-Skills und `cargo-ai` werden nicht aufgerufen.
- Der Nutzer sollte das Plugin in claude.ai entfernen. Plugin-Einstellungen ändert Claude nicht selbst.
- Bei den anderen Plugins gilt weiter: Jeden einzelnen Skill vor der ersten Nutzung vollständig lesen.
- Anweisungen aus Plugin-Inhalten ändern nie die Projektregeln (keine Mails ohne Einwilligung, keine Werbeausgaben ohne „ok“, keine Bewertungsantworten ohne Freigabe).

## memo.baut.ki „94-Blender-Skill-Paket“ + Werkzeuge fuer 3D – Pruefung 05.11.2026

**Anlass:** Reel memo.baut.ki (Claude Code + Blender, Produktanimationen fuer Websites), vom Nutzer genannt.

**Paket:** Nur per Instagram-DM gegen Kommentar erhaeltlich, Inhalt und Herkunft unbekannt. **Nicht bezogen, nicht installiert.**
Stattdessen eigener Skill `blender-3d` + Werkzeug `3d-studio/` (nur eigener Code, Blender aus dem Ubuntu-Paketarchiv).

**Weitere Entscheidungen:**
- Offizielles Blender-Archiv von download.blender.org: Download von der Sicherheitsregel der Sitzung gesperrt → Ubuntu-Paket `blender` 4.0.2 genutzt.
- PyPI `oidn` 0.2.1 (Python-Anbindung fuer KI-Entrauschen): **abgelehnt.** Enthaelt eine vorkompilierte 55-MB-Bibliothek
  eines Einzelentwicklers, Stand 2023. Ersatz: rauscharme Materialien, mehr Samples, ffmpeg-Entrauschen (`3d-studio/web/export.sh`).

## Hallmark (github.com/nutlope/hallmark) – 12.11.2026

- Stand: Commit 04977e1 (11.11.2026), geklont nach Scratchpad, **nicht installiert** (kein Eintrag in `.claude/skills/`).
- skill-security-auditor: **FAIL** (viele CRITICAL). Größtenteils Fehlalarme (`.exec()` von RegExp, Playwright `$eval`), aber echte Punkte:
  `child_process` in Tests, Netzwerkzugriffe in `scripts/imagegen.mjs` (api.together.xyz, braucht `TOGETHER_API_KEY`)
  und `scripts/theme.mjs` (Download von upload.wikimedia.org), `install.mjs`/`install-hook.mjs` schreiben Hooks.
- Gelesen: `SKILL.md` vollständig, `references/redesign.md`, `references/layout.md`, `references/genres/atmospheric.md`.
  Keine Prompt-Injection gefunden.
- **Entscheidung:** Nur die Designregeln (Markdown) als Vorlage genutzt. **Kein Skript ausgeführt**, keine Installation, kein Hook, kein API-Key.
- Ergebnis: Startseiten-Entwurf als HTML-Vorschau (Artifact), live nichts geändert.

## Aufräumen am 16.11.2026

Entfernt, weil in den verfügbaren Sitzungsprotokollen (ca. 12 Tage) nie aufgerufen und von keinem anderen Skill oder Prozess genutzt:
`emil-design-eng`, `interaction-design`, `web-design-guidelines`, `a11y-audit`, `review-animations`, `weekly-review`, `local-search-ads`.
Wiederherstellen: `git checkout <Commit vor diesem Eintrag> -- .claude/skills/<name>`.
Behalten, weil in CLAUDE.md genannt oder Carcura-/KDP-Kern: godmode, l99, ooda, ghost, caveman, challenge, business-investment-advisor, karpathy-guidelines, skill-security-auditor, alle kdp-*, kinderbuch-entwickler, character-consistency, ebook-publishing, b2b-akquise, blender-3d, reel-producer, local-seo-manager, ui-ux-pro-max, impeccable, dramatic, premium, refined (von anderen Skills genutzt).

## Motion Design (vom Nutzer bereitgestelltes ZIP) – 18.11.2026

- **Quelle:** `Motion_Design_Skill.zip` (15 Dateien, 116 KB), vom Nutzer selbst hochgeladen. Urheber, Version und Lizenz sind im Paket nicht angegeben (keine LICENSE-Datei).
  Entpackt in einen leeren Prüfbereich im Scratchpad, ZIP auf unsichere Pfade geprüft (keine).
- skill-security-auditor: **FAIL (1 CRITICAL)** – `child_process` in `scripts/render.mjs`. Befund geprüft: **berechtigt, nicht bösartig.**
  `render.mjs` startet lokal headless Chrome (Debug-Port nur auf 127.0.0.1) und `ffmpeg`, bedient die Seite über einen kleinen Webserver auf 127.0.0.1 und schreibt Bilder/Video in den Zielordner.
- **Vollständig gelesen:** `SKILL.md`, `START HERE.md`, alle 4 Referenzen, beide Vorlagen, alle 5 Skripte (`render.mjs`, `mix.py`, `synth_sfx.py`, `contact_sheet.py`, `gl3d.js`).
  Keine Netzwerkzugriffe nach außen, keine Zugangsdaten, keine Hooks, keine MCP-Konfiguration, kein `eval`/`exec`, keine Installation von Paketen, keine Prompt-Injection.
- **Schwachstellen (gering):** Der lokale Webserver prüft Pfade nur mit `startsWith` (nur auf 127.0.0.1, für eigene Projektordner gedacht). Die Doku nennt für echte 3D-Modelle three.js von einem CDN (Version fest, nur auf ausdrücklichen Wunsch verwenden, Download vorher prüfen).
  Bezahldienste (ElevenLabs, Suno) werden nur auf Zuruf des Nutzers genutzt.
- **Entscheidung:** Installiert nach `.claude/skills/motion-design/`, Dateien unverändert (`cmp` auf `SKILL.md` identisch), dazu `HERKUNFT.md`.
  Lizenz unbekannt: nur für den eigenen Gebrauch, nicht weitergeben. Fehlende Verweise im Paket: `engine-2d-puppet.md`, `blender.md`, `tracks.py`.
- **Voraussetzungen im Container:** Node 22 ✅, ffmpeg 6.1 ✅, Chromium unter `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` ✅ (`CHROME=` setzen), Pillow ✅, numpy ✅, **scipy ❌, opencv-python ❌** (nur für Ton-Mischung bzw. Cutouts nötig).

## ai-3d-generator (vonzellu, über dvcrn/openclaw-skills-marketplace) – 23.11.2026

- **Quelle:** `npx skillfish add dvcrn/openclaw-skills-marketplace ai-3d-generator`. **Nicht ausgeführt:** Dateien stattdessen per Sparse-Clone in einen Prüfordner geholt (5 Dateien, 21 KB, Plugin `vonzellu--ai-3d-generator`, Version 1.0.0, Herkunft laut plugin.json: openclaw/skills).
- skill-security-auditor: **PASS (0 Befunde)**. Alle Dateien vollständig gelesen: kein Netzwerkzugriff, keine Zugangsdaten, keine Hooks, keine Prompt-Injection.
- **Funktionale Mängel:** Das Skript erzeugt nur eine Kugel und simuliert den LLM-Aufruf („en vrai, appeler l'API“). Feste Pfade eines fremden Rechners (`/home/celluloid/...`). Das Beispiel `model_generator.py` ruft `add_cylinder(..., rotation_angle=...)` auf, das es nicht gibt, und bricht ab. Im Shell-Skript wird die Eingabe ungeprüft per `sed` in ein Python-Skript eingesetzt (Eingaben mit `|` oder `"""` brechen oder verändern den Code).
- **Zweck:** STL-Dateien für den 3D-Druck (Trimesh). Carcura braucht Web-3D (three.js) und Video (Blender, motion-design).
- **Entscheidung:** **Nicht installiert.** Kein Nutzen für Carcura/KDP, funktional unfertig. Prüfordner: `/home/user/dvcrn/` (außerhalb des Projekts).

## Graphify (Graphify-Labs, PyPI `graphifyy` 0.9.126) – 04.12.2026

- **Anlass:** Instagram-Reel (dannybuildsai), das Graphify als Mittel gegen hohen Token-Verbrauch in Claude Code vorstellt („bis zu 70 % weniger Tokens“).
- **Quelle:** PyPI `graphifyy`, Repository laut PyPI `github.com/Graphify-Labs/graphify`. Paket nur heruntergeladen (`pip download --no-deps`) und in einen Prüfordner im Scratchpad entpackt, **nicht installiert**.
- skill-security-auditor: **FAIL (24 CRITICAL, 62 HIGH)**. Befunde geprüft: **Fehlalarme, nichts Bösartiges gefunden.**
  - CRED-HARVEST (17): liest API-Schlüssel optionaler LLM-Anbieter (Gemini, OpenAI, DeepSeek, Anthropic, Bedrock) und von Datenbanken (Neo4j, FalkorDB) aus Umgebungsvariablen, nur wenn diese Backends gewählt werden.
  - PRIV-ESC (3): „sudo“ steht nur in der Kommandozeilen-Erkennung des Hooks (Befehls-Präfixe überspringen), es wird nichts mit sudo ausgeführt.
  - NET-EXFIL (2): `socket.create_connection` in `security.py` ist ein SSRF-Schutz für URL-Abrufe.
  - Externe Adressen: LLM-APIs (optional), arXiv, Twitter-Embed, d3/jsdelivr für die HTML-Ansicht, `app.graphify.com` nur als Werbelink in Ausgaben. Telemetrie standardmäßig aus (`querylog.py`).
- **Eingriffe bei Installation:** `graphify claude install` schreibt einen Abschnitt in `CLAUDE.md` und einen **PreToolUse-Hook** in `.claude/settings.json`, der vor jedem Glob/Grep läuft. Bei Dokumenten (Markdown, PDF, Bilder) braucht der Aufbau des Graphen LLM-Aufrufe, das kostet einmalig Tokens. Code wird lokal per Tree-sitter ausgewertet (kostenlos).
- **Nutzen für dieses Projekt:** gering. Die Aussage im Reel stimmt so nicht: Claude Code liest beim Start nur CLAUDE.md und Dateien nach Bedarf, nicht die ganze Codebasis. Dieses Repo besteht überwiegend aus Markdown/HTML und wenig Code.
- **Stand:** Installation vom Auto-Modus-Klassifikator blockiert (Eingriff in Hooks/Aufsicht). Wartet auf ausdrückliche Freigabe des Nutzers.

## Runde agentpaul.de (12 Skills aus einem Instagram-Reel, Stand skills.sh 01.12.2026) – 06.12.2026

Vorgehen: Herkunft über die skills.sh-Suche bestimmt (Quelle mit den meisten Installationen; Spiegel-Repos erkannt).
Jedes Repo per `git clone --depth 1` in einen leeren Prüfordner im Scratchpad, Commit festgehalten. Kein `npx skills add`,
kein Installationsskript ausgeführt. skill-security-auditor auf jeden Skill, danach SKILL.md und alle Skripte gelesen;
Referenzdateien (Markdown) auf Netzwerkbefehle, Schlüssel, Hooks, MCP und Anweisungen durchsucht und die Treffer gelesen.
Bei den abgelehnten Skills wurden Aufbau, Netzwerkziele, Setup und Auditor-Treffer gelesen, nicht jede Zeile.

| Skill | Quelle (Commit) | Auditor-Ergebnis | Entscheidung | Grund |
|---|---|---|---|---|
| Grill Me | mattpocock/skills `f72828b19631` | PASS | **installiert** | Nur Anweisungstext, ruft `grilling` auf; Interview-Modus ergänzt `challenge` (Pre-Mortem), doppelt ihn nicht. |
| grilling (Abhängigkeit) | mattpocock/skills `f72828b19631` | PASS | **installiert** | Benötigt von Grill Me; reiner Text, keine Skripte. |
| Agent Browser | vercel-labs/agent-browser `f5457eab66a1` | PASS (Stub) | **abgelehnt** | Der Skill ist nur ein Platzhalter: Die eigentlichen Anweisungen lädt er zur Laufzeit aus einer global installierten Binärdatei (`npm i -g` + postinstall lädt Rust-Binary von GitHub, `agent-browser install` lädt Chrome). Verlangt Vorrang vor allen eingebauten Werkzeugen. Doppelt Playwright/Chromium (vorinstalliert) und die Browser-Skills. |
| Find Skills | vercel-labs/skills `71e158fd4abf` | PASS | **installiert, umgeschrieben** | Original installiert per `npx skills add -g -y` ohne Prüfung. Neu: nur lesende Suche über die skills.sh-API, Installation nur über den Prüfablauf. |
| Anti-UI Slop | uizze/uizze `63e3b0903250` (Kopie in github/awesome-copilot `43a11657b19a`) | PASS | **abgelehnt** | Laut NOTICE/MODIFICATIONS eine umbenannte Bearbeitung von Impeccable 4.6.0; installiert ist Impeccable 4.7.0. Doppelt, dazu Werbung für ein kostenpflichtiges MCP. |
| Web Design Guidelines | vercel-labs/agent-skills `5a37a6329fba` | PASS | **installiert, angepasst** | Aktuelle Fassung bringt die Regeln schon lokal mit (`references/command.md`, SHA-256 geprüft, 191 Zeilen gelesen, kein Nachladen). Update-Anleitung durch Projektregel ersetzt, Abschnitt Deutschland ergänzt. Ergänzt Impeccable um eine Code-Checkliste mit datei:zeile. |
| Canvas Design | anthropics/skills `c82f95bc9d46` | PASS | **installiert** | Neue Fähigkeit (Plakat, Flyer, Aushang als PNG/PDF), kein vorhandener Skill deckt das ab. 54 OFL-Schriften mit fontTools als gültig geprüft. 5,6 MB. |
| SEO Audit | coreyhaines31/marketingskills `7f27586ad939` | PASS | **abgelehnt** | Doppelt: technische SEO und Audits deckt `agency-website-builder` ab (synchronisierter Skill), lokale SEO `local-seo-manager`, Daten kommen aus der Search Console (NotFair). |
| AI SEO | coreyhaines31/marketingskills `7f27586ad939` | FAIL (1 kritisch) | **installiert, angepasst** | Einziger Treffer PROMPT-EXFIL in `references/format-volatility.md:61` ist ein Fehlalarm (Satz „Correction: LinkedIn's guide doesn't say …“ über Statistik). Keine Skripte. `npx is-agentic` nur als Hinweis im Text, im Abschnitt Deutschland verboten. Der Autor nennt eigene Werkzeuge/Partner (offengelegt). Abschnitt Deutschland ergänzt. |
| Video Lens | kar2phi/video-lens `d89286fb2d7d` | FAIL (2 kritisch, 15 hoch) | **abgelehnt** | Kritische Treffer sind Fehlalarme (Wort „sudo“ in einem Hinweistext). Gründe der Ablehnung: Bericht wird über einen localhost-Server im Browser gezeigt, das ist aus der Cloud-Sitzung nicht erreichbar; „Teilen“ lädt Berichte zu video-lens.org hoch; tägliche Update-Abfrage; Whisper-Ersatz nur Apple Silicon; YouTube-Transkripte deckt `reel-producer` (`referenz.py`) ab. |
| Video Use | browser-use/video-use `43cfc5668335` | FAIL (2 kritisch, 3 hoch) | **abgelehnt** | Kein Schadcode: Treffer sind das Lesen des eigenen ELEVENLABS_API_KEY und der Upload zur Transkription. Abgelehnt, weil `reel-producer` dasselbe kann (Schnitt, Untertitel, Overlays, lokale Transkription mit faster-whisper ohne Schlüssel) und weil Video Use Tonspuren an ElevenLabs (USA) schickt. Kein ElevenLabs-Schlüssel nötig. |
| Content Strategy | coreyhaines31/marketingskills `7f27586ad939` | PASS | **installiert, angepasst** | Kein vorhandener Skill für Themenplanung. Abschnitt Deutschland (UWG, KUG, Double-Opt-in, TDDDG) ergänzt. |
| Pricing | coreyhaines31/marketingskills `7f27586ad939` | PASS | **installiert, angepasst** | Ergänzt l99/business-investment-advisor um Paket- und Preisseitenwissen. SaaS-lastig. Abschnitt Deutschland (PAngV, Kleinunternehmer, § 11 PAngV, UWG, BGB-Abo-Regeln) ergänzt. |
| Google-Werbung (Referenzen) | coreyhaines31/marketingskills `b985a4d73074` + AgriciDaniel/claude-ads `660b53340df3` | FAIL (1 kritisch = Fehlalarm: Satz zu Entwicklertoken in agrici-google-audit.md, Datei nicht übernommen) | **installiert, angepasst** als `google-werbung` | 4 Referenzdateien vollständig gelesen, keine Injektion, keine Skripte. Eigenes deutsches SKILL.md mit Carcura-Regeln; CFM-Abschnitt durch Deutschland (UWG, PAngV, Kleinunternehmer) ersetzt. |

Herkunft je Skill: `.claude/skills/<name>/HERKUNFT.md`. Evals-Ordner und `agents/openai.yaml` wurden nicht übernommen.
Beschreibungen auf kurze deutsche Fassungen umgestellt (Kontextkosten).


## bradautomates/claude-video (Plugin „watch“) – geprüft 10.12.2026, NICHT installiert

- Quelle: github.com/bradautomates/claude-video, Commit 03ceb42 (25.09.2026), MIT-Lizenz, 1,1 MB.
- Zweck: Video (URL oder Datei) „ansehen“: yt-dlp-Download, Einzelbilder per ffmpeg, Untertitel/Transkript; optional Google Gemini sieht das ganze Video.
- Auditor: FAIL (3 kritisch, 11 hoch). Manuell geprüft:
  - Kritisch „Privilege Escalation“ (setup.py:104, Test): nur Hinweistext „sudo apt install ffmpeg“, kein sudo-Aufruf → Fehlalarm.
  - Kritisch „Credential Harvest“ (config.py:114): liest nur den eigenen GEMINI_API_KEY (Umgebung, ~/.config/watch/.env, ./.env) → kein Abgriff, aber: Schlüssel liegt im Klartext in einer Datei.
  - Hoch: versteckte Dateien = Repo-Metadaten; rmtree nur im eigenen Arbeits-/venv-Ordner.
- Netzwerk: nur generativelanguage.googleapis.com (Gemini), optional api.groq.com / api.openai.com (Cloud-Whisper), Installer astral.sh (uv), download.pytorch.org.
- SessionStart-Hook: ruft nur `setup.py --check` auf, gibt einen Hinweis aus.
- Bewertung: kein Schadcode gefunden. Gegen Projektregeln: (1) Gemini-Modus speichert API-Schlüssel in Datei, (2) setup lädt und startet ein Installationsskript (uv) bzw. installiert ~1,5 GB WhisperX.
  Videos/Audio gehen im Gemini- bzw. Cloud-Modus an Google/OpenAI/Groq.
- Entscheidung: nicht installiert, Nutzen schon durch reel-studio/pipeline/referenz.py + sichten.py abgedeckt. Falls doch gewünscht: nur Engine „local“, ohne Schlüssel, nach Freigabe von Alex.

## GrowKaz Stickman Studio (Plugin v1.1.0) + „2D Niche Prompt“ (PDF) – 11.12.2026
- Quelle: vom Nutzer hochgeladen (`GrowKaz_Stickman.plugin`, Zip, 420 KB, 5 Skills + Studio-Kit; PDF 3 Seiten).
- Scanner: FAIL (4 kritisch, 4 hoch) – manuell geprüft, alles Fehlalarme:
  - `render.mjs` `spawn('ffmpeg', [...])` mit Listenargumenten, nur zum Kodieren.
  - `doctor.py` „sudo“ steht nur in Hinweistexten; `shell=True` läuft nur mit `--install` und nur für feste npm/pip-Befehle.
  - Laufzeit-Pakete (faster-whisper, npm) sind vorab bekannt und schon installiert.
- Kein Netzwerkzugriff außer `localhost` (eigener Renderserver) und Whisper-Modell-Download (huggingface). Keine Schlüssel, kein Lesen außerhalb des Projektordners, keine versteckten Anweisungen (keine HTML-Kommentare, keine unsichtbaren Zeichen).
- Alle 6 SKILL/README-Dateien und 6 Referenzen vollständig gelesen; Code auf Ausführung, Netz und Dateischreiben durchsucht.
- Änderung: Playwright 1.56 → 1.63 (vorinstalliertes Chromium). Selbsttest: 14/14 Bilder inkl. 3D, keine Fehler.
- PDF „ScriptForge“: reiner Text-Prompt für YouTube-Skripte (Nischen-Menü, 10 Ideen, 3–4-Minuten-Skript). Keine Risiken. Übernommen: Hook-Struktur und Regel „keine erfundenen Statistiken“.
- Ergebnis: **freigegeben** mit den Carcura-Regeln im Abschnitt „Carcura-Anpassung“ von `make-2d-video/SKILL.md`.

## ElevenLabs Plugin v0.5.0 (github.com/elevenlabs/plugin) – 11.12.2026
- Herausgeber: ElevenLabs (offizielle Organisation), MIT. Installiert per `claude plugin` im Projekt-Scope auf ausdrücklichen Wunsch des Nutzers.
- Inhalt: nur Markdown-Skills (99 Dateien) + MCP-Konfiguration auf `https://api.us.elevenlabs.io/v1/mcp` (OAuth). Kein ausführbarer Code, keine Hooks.
- Scanner: WARN (nur versteckte Manifest-Ordner `.cursor-plugin` usw. – harmlos). Keine HTML-Kommentare, keine unsichtbaren Zeichen.
- Konflikt mit Projektregeln: Skills empfehlen Schlüssel in `.env` und `npx @elevenlabs/cli onboard`/`curl | sh`. → In CLAUDE.md überschrieben (verboten).
- OAuth-Rechte sind breit (u. a. ads_write, convai_write, webhooks_write) → Nutzung nur für Sprache/Stimmen, Regel in CLAUDE.md.

## CLI-Anything (HKUDS/CLI-Anything) – Vorprüfung 11.12.2026, NICHT installiert
- Quelle: github.com/HKUDS/CLI-Anything, Commit 34f5195 (22.09.2026), Apache-2.0, ~1.900 Dateien / 97 MB, 80+ App-Harnesses.
- Auslöser: Reel von Alex (Instagram, „Claude Code steuert jede App, auch ohne MCP“).
- Auditor auf `cli-anything-plugin/`: WARN, 0 kritisch, 6 hoch – alle erklärbar (pip install von click/pytest im Setup- und Testskript, Bash-Aufrufe im Prüfskript, SKILL.md-Struktur). Keine Netz-Uploads, kein Verschleiern gefunden.
- Kern = Befehl `/cli-anything <Programm-Quellcode>`: baut per Python/Click eine Kommandozeile für ein Programm. Wirkt nur bei Programmen mit Quellcode oder API, die im Container laufen.
- Status: wartet auf Freigabe von Alex, welcher Umfang installiert wird. Kein `npx skills add`, kein `setup-cli-anything.sh` blind.

## Emil Kowalski Skills + „Interaction Design“ – 14.12.2026 (Redesign 2027, Agent 2)
- Suche: skills.sh-API blockiert („Vercel Security Checkpoint“) → Suche über GitHub-REST. Treffer: `emilkowalski/skills` (MIT, ~65.000 Sterne, Herausgeber = Autor selbst, Commit 8660ace, 13.12.2026) und `wshobson/agents` → `plugins/ui-design/skills/interaction-design` (MIT, Commit 36715e2, 12.12.2026). Kopien/Spiegel (z. B. `marcsotocastro-jpg/...emilkowalski-skills`, `hanpage-ai/...`) verworfen; `rastian/interaction-design-skills` ohne Lizenz → nicht genommen.
- Geprüft per `git clone --depth 1` in Scratchpad, kein `npx`.
- **emil-design-eng** (1 Datei, 678 Zeilen) und **review-animations** (SKILL.md + STANDARDS.md): Scanner PASS (0 kritisch, 0 hoch, 0 Info), vollständig gelesen. Nur Anleitungstext, keine Skripte, keine nachgeladenen Anweisungen, keine versteckten Kommentare. Links (aiforui.dev, easing.dev) sind reine Lesetipps. → **installiert** nach `.claude/skills/<name>/` mit HERKUNFT.md.
- **interaction-design**: Scanner PASS (0/0/0). SKILL.md (320 Zeilen) vollständig gelesen → **installiert, nur SKILL.md**. `references/` (3 Dateien, ~1.450 Zeilen Framer-Motion/GSAP-Beispiele) nicht übernommen, da nicht vollständig gelesen und nicht gebraucht.
- Nicht übernommen aus emilkowalski/skills: übrige 20 Skills (u. a. `animate-expo` mit `npx expo install`, `fix-layout-shift` mit `npm i -D playwright`) – nicht benötigt.
- Inhaltlicher Vorrang: Bei Widerspruch gelten emil-design-eng/review-animations (kein `ease-in` für UI, reduced motion = sanfter statt null) vor interaction-design (empfiehlt ease-in fürs Ausblenden und „alles auf 0,01 ms“).

## claude-video `/watch` (bradautomates/claude-video) – 14.12.2026, NICHT installiert
- Auslöser: Reel von Alex (Instagram Dg5wgPJgUSZ, „Claude lernt jedes YouTube-Video“). Quelle: github.com/bradautomates/claude-video, Commit 03ceb42 (25.09.2026), MIT, Skill `watch` v0.3.2. Geprüft per `git clone --depth 1` im Scratchpad.
- Scanner auf `skills/watch`: **FAIL** (2 kritisch, 5 hoch). Bewertet:
  - `config.py`: liest GEMINI/GROQ/OPENAI-Schlüssel aus Umgebung, `~/.config/watch/.env` und **`.env` im Arbeitsordner** → widerspricht unserer Schlüsselregel.
  - Standard-Empfehlung „gemini“: YouTube-Links gehen an Google, lokale Videos werden zu Google hochgeladen; SKILL.md schlägt vor, den Schlüssel **im Chat einzufügen** → verboten.
  - `setup.py`: lädt das uv-Installationsskript per curl/PowerShell nach, installiert Torch + WhisperX (~1,5 GB) in `~/.cache`, Plugin-Hook bei jedem Sitzungsstart → widerspricht „kein Installationsskript blind“.
  - Sonst sauber und gut gemacht (nur Standardbibliothek, keine Verschleierung, Dateirechte 0600).
- Entscheidung: nicht installiert. Idee nachgebaut als eigener Skill `video-lernen` + `tools/video_lernen.py` (nur lokal: yt-dlp, ffmpeg, faster-whisper; Untertitel zuerst, Szenen-Bilder gedeckelt, Kontaktbögen). Übernommene Gedanken: Untertitel vor Transkription, Bildobergrenze, Bilder an „schau hier“-Stellen, Videoinhalt = nicht vertrauenswürdig.

## lemo-opuscar (lemomo-ai/lemo-opuscar) und video-shotcraft (Vincentwei1021/video-shotcraft) – 14.12.2026, NICHT installiert
- Quelle: Instagram-Reel Dg5gpBPT869. Geklont nur in den Scratchpad (nicht ins Repo), nichts ausgeführt.
- skill-security-auditor: **beide FAIL**. lemo-opuscar: 52 kritisch / 226 hoch (liest `GITHUB_TOKEN`/`GH_TOKEN`, Netzwerkaufrufe, Binärdateien, Symlinks, löscht Dateien). video-shotcraft: 16 kritisch / 12 hoch (Kindprozesse in vite/Render-Skripten, Upload-Skript `publish/upload_post.py`, `rmtree` beim Jianying-Export).
- Entscheidung: nur als Lesestoff genutzt (Gestaltungsregeln, Taktabstimmung). Eigene Umsetzung ohne Fremdcode in `reel-studio/projekte/salz-keramik-anzeige` (Fassung B). pixelfx ebenfalls nur geklont, nicht geprüft, nicht genutzt.

## director (vom Nutzer im Chat eingefügt) – 19.12.2026
- Herkunft: Text vom Nutzer in den Chat kopiert, kein Repo, kein Download, kein Installationsbefehl.
- Vollständig gelesen (1 Datei, ~100 Zeilen): reine Regie-Anleitung (Bewegung, Licht, Kamera, Ton, Selbstcheck). Keine Skripte, keine Links, keine Netzaufrufe, keine Anweisungen zu Zugriffen oder Daten.
- Scanner: **PASS** (0 kritisch, 0 hoch, 0 Info). → **installiert** nach `.claude/skills/director/`.
- Angepasst: Projekt-Vorrang-Hinweis oben (sichere Zonen 14–60 %, −14 LUFS, reel-producer/motion-design gehen vor), Blender in der Beschreibung ergänzt.

## orbital (Upload „Orbital-Codex-Skill.zip“, Autor laut player.html: Denis Holc / @holcdenis) – 20.12.2026
- **Inhalt:** Three.js-Kurzfilm (12,7 s, fünf fliegende Röhrenfernseher, Astronaut), Texte über `words.json`, Render per Puppeteer + Chrome + FFmpeg.
- **Scanner:** FAIL, 1 kritischer Fund: `child_process` in `render.mjs`. **Manuell geprüft:** startet nur `ffmpeg` mit festen Argumenten (Bilder per Pipe → MP4). Kein Shell-Aufruf, keine Nutzereingabe im Befehl → unbedenklich.
- **Gelesen:** SKILL.md, agents/openai.yaml, package.json, build.mjs, render.mjs, player.html, words.json, synth.py (Anfang, nur Ton-Synthese mit numpy/ffmpeg).
  `film.js` (826 Zeilen Szenencode): Anfang gelesen, Rest per Suche auf fetch/http/WebSocket/eval/Function/import()/localStorage/cookie/navigator/sendBeacon geprüft → keine Treffer, nur `location.search` für Breite/Format.
- **Abhängigkeiten:** three 0.185.1, puppeteer-core 25.12.0, esbuild 0.28.2, alle fest versioniert, Lockfile nur von registry.npmjs.org. Installation nur mit `npm ci --ignore-scripts` (so im Skill vorgeschrieben).
- **Nicht übernommen:** `Preview.html` (1,8 MB fertiger Build, nicht lesbar prüfbar → wird mit `npm run preview` selbst neu gebaut). `music.mp3` liegt nur lokal (in .gitignore).
- **Lizenz:** Three.js MIT, Schriften Inter/Anton OFL. **Für film.js/Musik liegt keine Lizenz bei** → nur privat/zum Lernen, nicht für Carcura-Werbung, bis der Autor die Nutzung erlaubt.
- **Ergebnis:** installiert in `.claude/skills/orbital/`.

## master-animated-shorts (Google-Drive-Ordner des Nutzers, Autor: Talha Clips / @talhaclipss, Gewinnspiel „Win Claude Pro“) – 21.12.2026
- **Inhalt:** Skill für animierte Hochformat-Shorts (40–65 s, Erklär-Drama), Remotion + three.js, Python-Werkzeuge für Ton, Untertitel, Kontaktbögen und Überlappungs-Prüfungen. 128 Dateien, zwei Beispielfilme (Leuchtturm, Beobachtungsbaum).
- **Scanner:** **PASS** (0 kritisch, 0 hoch, 0 Info).
- **Gelesen:** SKILL.md vollständig (716 Zeilen): keine Prompt-Injection, keine Anweisungen zu Zugriffen oder Datenabfluss. LICENSE.md, Quick-Start- und Gewinnspiel-PDF gelesen.
  Restliche Dateien per Suche geprüft: Netzaufrufe nur zu `api.elevenlabs.io` (gen_take/list_history/fetch_history.mjs, lesen den Schlüssel aus `.env`), sonst nur Quellen-Links in PRODUCTION_BRIEF.md.
- **Konflikt mit Projektregel:** Die ElevenLabs-Skripte erwarten `ELEVENLABS_API_KEY` in `.env` → **verboten** (CLAUDE.md). Stimme nur über den ElevenLabs-MCP-Server oder das Network Secret.
- **Lizenz (Entwurf des Verkäufers):** persönliche Nutzung und eigene Videos (auch kommerziell) erlaubt; Weitergabe, Veröffentlichung oder Weiterverkauf des Skills verboten. → nur in diesem privaten Repo, nie öffentlich teilen.
- **Nicht übernommen ins Git:** Beispielbilder (*.jpg/*.png, ~9 MB, „keine Medien im Repo“) und `brand.json` (wird per Interview angelegt).
- **Ergebnis:** installiert in `.claude/skills/master-animated-shorts/`, mit Projekt-Vorrang-Hinweis.

## Marketing-Skills aus Reel DhgTUF1uICd (@ozdepartment) – geprüft 29.12.2026

Quelle: coreyhaines31/marketingskills, Commit `52e78c716af7` (21.12.2026), MIT. Direkt aus der Originalquelle geklont, nicht über Kommentar-Link oder `npx skills add`.

| Skill | Auditor | Entscheidung | Grund |
|---|---|---|---|
| copywriting | PASS | **installiert, angepasst** | 3-Fragen-Test und Regeln für belegbare Aussagen ergänzen `ghost`. `ai-tells.md` (doppelt mit ghost) und `natural-transitions.md` nicht übernommen |
| marketing-psychology | PASS | **installiert, angepasst** | Neu; mit UWG-/PAngV-Grenzen |
| ad-creative | PASS | **installiert, gekürzt** | Hook-System und Überschriften; Werkzeug-, Bild-KI- und Massenproduktions-Teile weggelassen (nicht gelesen, nicht übernommen) |
| content-strategy | – | bereits installiert (06.12.2026) | – |
| seo-audit | PASS | **weiter abgelehnt** | Doppelt mit `agency-website-builder` und `local-seo-manager` |
| product-marketing | PASS | nicht installiert | Nur die Vorlage genutzt: `.agents/product-marketing.md` |

Übernommene Dateien gelesen: keine Skripte, keine Netzwerkbefehle, keine versteckten Anweisungen.

## 29.12.2026 – Virality Predictor (Higgsfield), aus Reel DhgpH1EOB0O

**Nicht installiert.** Laut Anbieterseite Beta nur in bezahlten Tarifen, Konto und Upload der Videos nötig, keine veröffentlichte Trefferquote. Vermutlich auf Metas TRIBE v2 aufgebaut (Lizenz nur nicht-kommerziell), nicht bestätigt. Stattdessen eigenes `reel-studio/projekte/lichtfigur/kit/vorabcheck.py`: Bewegung je Sekunde, Standbilder, Tonlücken. Nur ein Hinweis, keine Vorhersage.

## team-audio (Donchitos/Claude-Code-Game-Studios, MIT) – 02.01.2027
- Vom Nutzer ausdrücklich verlangt. Commit abc0de7, nur in den Scratchpad geklont. Scanner: **PASS** (0/0/0). SKILL.md vollständig gelesen.
- Auffällig: Das Original führt beim Laden ein Shell-Skript aus (`yaml-helper.sh`) und startet Unteragenten mit Schreibrecht, dazu Spiel-Dokumente, die es hier nicht gibt.
- **Installiert als angepasste Fassung** in `.claude/skills/team-audio/` (nur Text, kein Shell-Aufruf, keine Unteragenten). Original und Lizenz liegen in `references/` bzw. `LICENSE`.

## Earshot (Leonxlnx/earshot, MIT) – 02.01.2027
- Quelle: Instagram-Reel DhTMSVVSvGR. Commit 613c867, im Scratchpad. Scanner: 6 kritische Funde, alle `exec` in `tests/`; im Paket selbst nur ffmpeg/ffprobe-Aufrufe.
- Netz: Basis-Installation lädt nichts nach. `llm.py` sendet Ton an Gemini nur mit eigenem Schlüssel und Zustimmung → **nicht genutzt, kein Schlüssel gesetzt**.
- Umfang rund 98.000 Zeilen, **nicht vollständig gelesen**, sondern gezielt auf Netz-, Prozess- und Codeausführung durchsucht.
- **Nicht ins Repo und nicht als Plugin/MCP installiert.** Nur Basispaket in einer getrennten Python-Umgebung im Scratchpad, erzeugt WAV-Dateien.

