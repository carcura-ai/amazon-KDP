# Carcura Relaunch 2027 – Gesamtkonzept Phase 1 (Projektleitung, 14.12.2026)

Grundlage: marketing/BERICHT.md (Agent 1), design/BERICHT.md + prototyp/ (Agent 2), technik/BERICHT.md (Agent 3).
Live-Website unverändert. Vorschau: privates Artifact „Carcura Relaunch 2027 – Prototyp“ (33 Seiten, Preise v5).

## 1. Diagnose in fünf Sätzen
1. Die Website ist technisch sauber (27 Seiten indexiert, Lighthouse SEO 100), aber langsam: Galerie mobil LCP 9,9 s, Google-Tags 1,1–2,3 s Script-Zeit, Logo 213 KB auf jeder Seite (gemessen, Labor 14.12.).
2. 76 % der Besuche enden auf der Startseite; Polster-, Tierhaar- und Geruchsseiten haben trotz Nachfrage (Polsterreinigung Auto: 720 Suchen/Monat) praktisch keine Aufrufe.
3. Eigene Seiten konkurrieren um „Fahrzeugaufbereitung Westerwald“ (Wissen-Seite Pos. 14, Startseite 34,5).
4. Die Messung ist lückenhaft: GA4 liefert seit November kaum Daten, `cc_anfrage` zählt Klicks statt Anfragen; echte Formularanfragen seit 17.11.: 3.
5. Preise stehen an 46 Stellen (Titel, Beschreibungen, Schema) plus im Text von 22 Seiten fest eingetippt – jede Preisänderung ist Handarbeit.

## 2. Entscheidungen der Projektleitung (Konflikte zwischen den Agenten)
| Thema | Agent-Positionen | Entscheidung | Grund |
|---|---|---|---|
| System | Technik: Kubio behalten + Plugin „carcura-site“; Design: eigenes CSS-System | Kubio bleibt, neues Design als ein gemeinsames Stylesheet im Plugin | kein Systemwechsel, URLs/Rankings sicher, CSS cachebar statt 120 KB inline je Seite |
| Preise | Marketing: Größenwahl einmal oben; Design: Wahl gilt seitenweit | Eine Fahrzeugwahl, gespeichert, gilt auf allen Seiten | ein Klick statt Tabellen, Preisseite bleibt ruhig |
| Preisquelle | Technik: Plugin carcura-preise ausbauen | Ja: Preis-IDs `[cc_preis id=…]`, Gültig-ab-Datum, Änderungsprotokoll, Freigabe | eine Quelle für Text, SEO-Titel und Schema |
| Startseite | Marketing: Weiche nach Anliegen; Design: Preise direkt sichtbar | beides: Hero + Preisliste mit Größenwahl als Weiche | schnellster Weg zur Anfrage, 2 Klicks |
| Formular | Marketing: 3-Felder-Schnellanfrage; Design: Fotos per WhatsApp | Schnellanfrage auf jeder Leistungsseite, großes Formular nur für Mehrfach-Anfragen | weniger Abbrüche |
| Tracking | Technik: Google-Tag erst nach Einwilligung | ja (Consent Mode Basic), abgeschickte Anfrage als Schlüsselereignis | Recht + Ladezeit + echte Zahlen |

## 3. Bewertung 0–100 (heute → Ziel nach Umsetzung, Einschätzung; gemessene Grundlagen in den Berichten)
| Kriterium | heute | Ziel |
|---|---|---|
| Designqualität | 58 | 85 (erst mit echten Fotos) |
| Vertrauen | 58 | 80 |
| Nutzerfreundlichkeit | 55 | 82 |
| Conversion-Potenzial | 45 | 75 |
| Mobile Experience | 62 | 88 |
| SEO-Struktur | 80 | 90 |
| Ladegeschwindigkeit | 50 (Galerie mobil, Lighthouse) | 85 |
| Kundenbindung | 35 | 65 (Abos, Keramik-Pflege) |
| B2B-Verkaufsfähigkeit | 40 | 75 |
| Technische Qualität | 65 | 85 |
Keine Umsatzprognose: die Datenbasis (GA4 seit Nov. fast leer, 3 Formularanfragen) trägt keine.

## 4. Umsetzungsplan (erst nach Freigabe durch Alex)
0. 05.01.2027: Preisumstellung v5 über Plugin carcura-preise (läuft unabhängig vom Relaunch).
1. Sicherung (Backup beim Hoster) · Plugin „carcura-site“ mit Designsystem in Playground testen.
2. Performance zuerst (sofort messbar): Galerie srcset, Logo, Google-Tag nach Einwilligung, Hero-Höhe (CLS).
3. Startseite, Leistungen, Keramik, Händler, Anfragen, Wohnmobil, Galerie als private Entwürfe mit Vorschau-Token.
4. Übrige 26 Seiten nach Vorlage · zentrale Preis-IDs überall.
5. SEO: ein Begriff je Seite, og:image, robots-Sitemap, 301 /preise/ → /leistungen/#preise.
6. Tests (Formulare, WhatsApp, Kündigung, Cookie, 390/768/1440) → Freigabe → alles gleichzeitig live.
Aufwand grob 4–6 Arbeitstage Claude + 2 Stunden Alex (Fotos, Freigaben).

## 5. Offene Entscheidungen (Nutzer)
1. Händlerpreis 100 € auch für den Bestandshändler (zahlt heute 140–150 €)? Händlerpreise öffentlich zeigen?
2. Abo-Mindestlaufzeit: 3 Monate (v5) statt 12 (live)? → Abo-Bedingungen anpassen.
3. Keramik-Nachkontrolle nach 6 oder 12 Monaten?
4. Wohnmobile über 7,5 m: passt das in die Halle (live steht 7 m)?
5. Leasingrückgabe-Paket (live 229 €) fehlt in v5: streichen oder Preis?
6. Anrede: Händler per Sie, sonst du – ok?
7. Fotos: Wohnmobil, Lackprüfung mit Lampe, Halle (Liste in design/BERICHT.md).
8. Welche CRM-/Lead-Plugins sind wirklich in Benutzung (5 installiert)?

## 6. Sofort-Funde auf der Live-Seite (nur gemeldet, nicht geändert)
- 17 Bild-URLs liefern 404 auf 8 Seiten (Leistungen 7, Anfragen 6).
- Google-Bewertungszahl uneinheitlich (18/19/20) – auf eine Quelle mit Datum umstellen.
- Abholkosten auf Ortsseiten falsch gerechnet (Asbach, Wissen, Neuwied).
- Kündigungsseite ohne H1; Bestätigung ungetestet.

## Entscheidung Plugins/CRM (Nutzer, 14.12.2026)
Ab dem neuen Jahr laufen Anfragen nur noch über die eigene Software: Carcura Manager plus WhatsApp-Bot (carcura-assistent, Endpunkt `/lead`).

**Heutige Kette (geprüft im Code):** Formular → `POST /wp-json/ccrr/v1/lead` (Plugin Revenue Recovery) → mu-plugin `carcura-assistent-bridge.php` → Assistent `/lead` → WhatsApp an Alex und Richy und `pushLead` in den Manager.
**Risiko:** Die Bridge hängt an der Route des Revenue-Plugins. Wird Revenue abgeschaltet, kommt keine Anfrage mehr beim Bot an.

**Umsetzung in Phase 2:**
1. Ein schlankes Plugin „carcura-anfrage“ mit eigener Route.
   - Schutz: Honeypot, Drosselung pro IP, Einwilligungshinweis.
   - Die Route schickt direkt an `/lead` (Header `X-Carcura-Secret`, Secret nur in wp-config, nie im Repo).
   - E-Mail über Mail-Relay als Absicherung.
2. Die Formulare (Anfragen, Händler, Kurzanfrage) zeigen auf die neue Route. Probe-Anfrage → kommt sie per WhatsApp und im Manager an? Erst dann weiter.
3. Alte Daten:
   - Leads und Kunden aus CRM Suite, Suite v2 und Revenue exportieren und in den Manager übernehmen. Was nicht gebraucht wird, löschen (DSGVO).
   - Danach die Plugins deaktivieren, 2 Wochen beobachten, dann löschen.

| Plugin | Entscheidung |
|---|---|
| CRM Suite 4.2, Suite v2 2.0, Revenue Recovery 4.8 | weg, nach Datenexport |
| Lead-Alarm 1.2 (Telegram) | weg, ersetzt durch den WhatsApp-Bot. Der WA-Klick-Zähler wird vom Assistenten nicht genutzt (geprüft); Klicks misst GA4 |
| Newsletter & Rabatt (inaktiv) | löschen |
| Firmenkunden Portal 1.5 | **offen**: Nutzt der Händler den Zugang? |
| Verträge kündigen 1.0 | **bleibt** (Kündigungsbutton, § 312k BGB). Zu prüfen ist, ob er Daten aus CRM Suite liest |
| Treuekarte, Mail-Relay, Carcura Preise | bleiben |
| Contact Form 7 | weg, wenn keine Seite es nutzt |
| Maintenance, Image Hub | deaktivieren |
**Offen:** Wo liegen heute die Abo-Verträge (CRM Suite?) und kann der Manager sie führen? Vor dem Abschalten klären, sonst gehen laufende Abos verloren.
