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

## Preisstand – Konflikt (zu markieren, nicht auflösen)
Der Masterprompt nennt als „interne Preisstruktur“: Abo Basic 120 €, Care 230 €, Protect 280 €, Weekly 450 € monatlich; Politur 1-stufig 200 €, 2-stufig 300 €, Keramik 400 €.
Bestätigt sind dagegen (PREISANPASSUNG-2027.md): Politur 449/529 €, 2-stufig 699/829 €, Keramik 949/1.129 €, Abos 2027 100–260 €/Monat, gültig ab 05.01.2027. Live heute: Preise 2026.
→ Drei-Spalten-Vergleich: Masterprompt · live 2026 · bestätigt 2027. Abweichungen markieren.

## Ablage
carcura-web/redesign-2027/{marketing,design,technik,prototyp}/ – Berichte als Markdown, Deutsch, knapp, mit Quellen.
