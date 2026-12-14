# Carcura Redesign 2027 – Phase 1 (nur Konzept, keine Live-Änderung)

Auftrag: Masterprompt des Nutzers vom 14.12.2026 (Website-Relaunch, 3 Fachagenten + Projektleitung).

## Harte Regeln
- carcura.info wird NICHT verändert: keine WordPress-Schreibaufrufe (kein wp_update_*, wp_create_*, wp_rest_write, wp_upload_*, wp_delete_*, Rank-Math-Updates), keine Anzeigen-Änderungen. Nur lesen.
- Keine erfundenen Zahlen, Bewertungen, Zertifikate, Mitgliedschaften. Fehlt etwas: „offen – zu bestätigen“.
- Kleinunternehmer: nie „inkl. MwSt.“. Preise immer „ab“.
- Einzugsgebiet Werbung/SEO: 45 km um Walterschen (Altenkirchen, Siegburg, Bonn, Neuwied; Siegen 39 km, Olpe 43 km).
- Keine Fotos/Videos ins Repo kopieren (nur URLs referenzieren); Screenshots nur in den Scratchpad.
- Kundendaten (Namen, Telefon, Kennzeichen) nie in Berichte.

## Vorhandene Grundlagen (erst lesen, nicht neu erfinden)
- docs/WEBSITE-REBUILD-MASTERPLAN.md (GA4-/GSC-Befunde Nov., Zielgruppen, Keywords)
- carcura-web/Carcura_Claude_Gesamtprojekt/audit/ (URL-MAPPING.csv, KEYWORD-MAPPING.csv, ENTSCHEIDUNGEN.md, WEBSITE-UND-SICHTBARKEIT.md, TEXTE-UND-ANFRAGEN.md)
- carcura-web/Carcura_Claude_Gesamtprojekt/CURRENT-URLS.json, CARCURA-DATA.json
- carcura-web/preise/PREISANPASSUNG-2027.md (bestätigte Preise 2027, Wettbewerber-Preise, Abos 2027)
- carcura-web/preise/2027/ + carcura-assistent/wordpress/carcura-preise/ (Plugin „Carcura Preise 2027“: Stichtag 05.01.2027, Entwürfe, Größenwahl – noch nicht installiert)
- docs/TRACKING-WEBSITE.md, docs/WEBSITE-CHECKS.md, carcura-web/auftraege/AUFTRAEGE.md (nur Summen/Arten, keine Namen)
- reel-studio/brand/MARKE.md (Marke, Kontakte, Farben)

## Preise – verbindlich: Preisliste v5 (PDF vom 13.12.2026), Text in PREISE-V5.txt
Nutzer am 14.12.2026: „benutze die Preise aus der letzten PDF“. Die Liste im Masterprompt (Abo Basic 120 / Care 230 / Protect 280 / Weekly 450, Politur 200/300, Keramik 400) ist veraltet → nur in der Vergleichstabelle als „veraltet“ zeigen.
Kern v5: PKW Außen komplett 130 € · Innen komplett 180 € · Innen + Außen 270 € · Scheinwerfer 90 €.
Politur/Keramik Klein-Mittel / Groß: Komplett + 1-st. Politur 650/750 · Politur 1-st. 480/570 · 2-st. 750/890 · Keramik 990/1.190 · Keramik + 2-st. Politur 1.290/1.490 · Felgen-Keramik 230/250 · Scheiben-Keramik 120/140.
Extras: Polster 70 · Tierhaare 40 · Ozon 50 · Leder 50 · Einzelner Sitz 60 · Fleck+Geruch 140 · Notfall 200 · Lederversiegelung 40 · Motorraum 90. Hol- und Bringservice bis 10 km gratis, dann 2 €/km.
Wohnmobil (≤6 / 6–7,5 / >7,5 m): Handwäsche 200 · Innen 320/370/430 · Innen+Außen 480/540/590 · Politur+Versiegelung 750/960/1.230 · Komplett+Politur 1.020/1.230/1.550 · Keramik inkl. Politur 1.790/2.290/2.890.
Händler: 100 € ohne / 200 € mit Politur, ab 10 Autos/Monat 10 % Gutschrift; Firmenarbeiten 65 €/h.
Abos (1×/Monat): Außen 100 · Innen 130 · Innen+Außen 200 · Keramik-Abo 120 · Keramik-Abo + Innen 230. Mindestlaufzeit 3 Monate (Vorschlag), Kündigungsbutton Pflicht.
Alle Preise als „ab“; Gültig ab 05.01.2027 (Nutzer-Entscheidung, PDF nannte 01.02.). „Hält bis 12 Monate“ (Sprühversiegelung) erst nach Herstellerabgleich verwenden.

## Verband – bestätigt
Carcura ist Mitglied im Bundesverband Fahrzeugaufbereitung & Detailing e.V. (BFA); Badge live: https://carcura.info/wp-content/uploads/2026/12/bfa-mitglied-2027.webp (Link https://bundesverbandfahrzeugaufbereitung.de/). Oben und unten auf der Startseite zeigen, nur dieses offizielle Badge verwenden.

## Lieferform
Der Nutzer will den kompletten Relaunch jetzt als ansehbare Vorschau hier im Chat (nicht live): vollständige Seitenprototypen, die er prüfen kann.

## Ablage
carcura-web/redesign-2027/{marketing,design,technik,prototyp}/ – Berichte als Markdown, Deutsch, knapp, mit Quellen.

## Entscheidungen des Nutzers, 14.12.2026
- Händlerpreise nicht öffentlich: auf der Website nur „Individuell“, Konditionen im Gespräch.
- Abo-Mindestlaufzeit 12 Monate, danach monatlich kündbar.
- Keramik-Nachkontrolle nach 6 Monaten.
- Leasingrückgabe-Paket (229 €) gestrichen. Die Seite /leasingrueckgabe-aufbereitung/ bleibt als Keyword-Seite (Normalpreise), Link aus Leistungen.
- Wohnmobil: zwei Längen, bis 7 m / über 7 m; keine Hallenmaße nennen. Google: 20 Bewertungen.
