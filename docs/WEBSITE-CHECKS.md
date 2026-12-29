# Website-Checks carcura.info

Alle 3 Wochen (geplante Aufgabe). Format: gefunden / in Ordnung / Vorschlag.
Live-Änderungen nur nach Freigabe von Alex.

## 07.12.2026

**In Ordnung**
- 27 Seiten in der Sitemap, alle HTTP 200, keine Weiterleitungsketten; interne Links ok.
- iPhone 13 (8 Seiten): kein seitliches Scrollen, keine JS-Fehler, Anruf- und WhatsApp-Links vorhanden, Formular auf /anfragen/ da.
- Cookie-Banner mobil kompakt (46 % der Bildschirmhöhe, seit 07.12.).
- Tracking: cc_anruf, cc_whatsapp und Google Ads (AW-18306339433) auf allen 27 Seiten, cc_anfrage auf 14 Formularseiten; nach Zustimmung feuern Ads und GA4.
- Kein „inkl. MwSt.“; Hinweis § 19 UStG auf 10 Seiten. Adresse Hauptstr. 7, 57632 Walterschen auf der Startseite.
- Google-Profil: 19 Bewertungen (18 × 5, 1 × 1), Schnitt 4,79 → „4,8“ stimmt. Alle 19 beantwortet.
- Preise Startseite/Leistungen = Lexware-Liste (90, 145, 349, 549, 700/900, 229, 79, 49, 69, 59, 800 €). Abo-Preise (120–439 €/Monat) stehen nur auf der Website, nicht in Lexware.

**Gefunden**
- „18 Bewertungen“ noch auf 11 Unterseiten (Startseite zeigt 19).
- 13 tote Bild-Adressen im HTML (anfragen, leistungen, ueber-uns, innenreinigung, geruch, firmenkunde, hol-und-bring). Im Browser unsichtbar, kosten aber Ladeanfragen.
- Host-Cache behandelt fbclid/gclid als neue Adresse (Cache-MISS bei Werbeklicks) – nur im Hosting-Panel änderbar.
- Search Console nicht prüfbar: NotFair-Kontingent bis 15.12. aufgebraucht, in Windsor kein Search-Console-Konto ausgewählt.

**Vorschlag**
1. „18 Bewertungen“ → „19 Bewertungen“ auf den 11 Unterseiten (Freigabe nötig).
2. Tote Bild-Tags entfernen oder durch vorhandene Bilder ersetzen (Freigabe nötig).
3. Abo-Leistungen als Lexware-Artikel anlegen, falls ein Abo verkauft wird.
4. Search Console in Windsor verbinden (onboard.windsor.ai, Datenquelle searchconsole) oder Prüfung nach dem 15.12. nachholen.

## 28.12.2026

**In Ordnung**
- 27 Seiten in der Sitemap, alle HTTP 200, keine Weiterleitungen. Vereinzelte 502/Abbrüche kamen nur beim Test aus dem Container und verschwanden beim Wiederholen.
- iPhone 13 (10 Seiten): kein seitliches Scrollen, keine dauerhaften JS-Fehler, Ladezeit 2–4 s, Cookie-Banner ok, Formular auf /anfragen/ da (nicht abgesendet).
- Tracking: cc_anruf, cc_whatsapp, Google Ads auf allen 27 Seiten, cc_anfrage auf 14 Formularseiten.
- Kein „inkl. MwSt.“; § 19 UStG auf 20 Seiten (fehlt mit Preisen: anfragen, hol-und-bringservice). Grundpreise = Lexware-Liste. Adresse überall Hauptstr. 7, 57632 Walterschen. Impressum und /datenschutz/ erreichbar.
- Search Console 07.–27.12.: 31 Klicks, 1.436 Einblendungen (21 Tage davor: 26 / 1.141). Sitemap ohne Fehler. 21 von 27 Seiten im Index.

**Gefunden**
- Grüner Knopf „Fragen?“ verdeckt am Handy den Hauptknopf (keramikversiegelung, anfragen, firmenkunde, gutschein); WhatsApp steht schon in der Leiste darunter.
- Startseite am Handy: Zeile „Fahrzeugaufbereitung · Walterschen bei Altenkirchen“ läuft unter das BFA-Siegel.
- 6 Seiten nicht im Google-Index: autositz-reinigen-flecken, tierhaare-auto-entfernen, hachenburg (Google unbekannt); asbach, galerie, geruch-im-auto-entfernen (gefunden, nicht indexiert).
- 14 tote Bild-/Videoadressen im HTML auf 7 Seiten (anfragen, leistungen, firmenkunde, hol-und-bring, innenreinigung, ueber-uns, geruch), wie am 07.12. im Browser nicht sichtbar.
- Hinweise „bis 31.12.2026“ auf Start, Keramik, Gutschein: ab 01.01. veraltet, Aufräumen ist für den 02.01. geplant.
- Bewertungen nicht prüfbar: Google-Profil in Windsor abgemeldet. Website nennt 21.

**Vorschlag** (Freigabe nötig)
1. „Fragen?“-Knopf am Handy ausblenden, Startseiten-Zeile kürzen auf „Walterschen · Westerwald“.
2. Tote Adressen entfernen.
3. Die 6 Seiten in der Search Console zur Indexierung einreichen (macht Alex) und intern besser verlinken.

## 29.12.2026 – umgesetzt (Freigabe Alex, alles live nachgelesen)

- „Fragen?“-Knopf unter 780 px ausgeblendet; Startseiten-Zeile „Walterschen · Westerwald“; „Budget knapp?“ von oben ans Ende verschoben (Start, Innenreinigung).
- Widersprüche behoben: Innenreinigung überall 2–3 Stunden; leichte Flecken enthalten, Nassreinigung der Polster +70 €; Wohnmobil innen + außen auf der Keramikseite 480 statt 200 €; Tippfehler „abab 60 €“.
- Keramikseite: neue Überschrift und verständlicher Einstieg. Keramik und Politur zeigen oben „ab 990 €“ bzw. „ab 480 €“ statt „Fahrzeug wählen“ (in den Preiszeilen löst das erst Plugin 1.3.0).
- § 19 UStG auf anfragen und hol-und-bringservice ergänzt; `valueAddedTaxIncluded` aus den strukturierten Daten entfernt.
- Neue Seite `/fahrzeugaufbereitung-bad-marienberg/` (ID 2141), in der Sitemap, verlinkt von Start, Hachenburg, Wissen. Grund: 110 Einblendungen in 28 Tagen für „bad marienberg“ auf Position 20–47.
- Tote Bildadressen bewusst gelassen: Bilder sind auf Unterseiten per CSS ausgeblendet.
- Offen bei Alex: Plugin 1.3.0 hochladen, 7 Seiten in der Search Console einreichen (die 6 vom 28.12. und Bad Marienberg).
