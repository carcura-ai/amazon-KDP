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
