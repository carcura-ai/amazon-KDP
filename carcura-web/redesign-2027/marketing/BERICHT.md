# Carcura Redesign 2027 · Agent 1 Marketing & Conversion · Bericht Phase 1

Modus: L99 + ghost (Textbausteine). Stand 14.12.2026. Nur gelesen, nichts live verändert.

**Kennzeichnung:** **G** = gemessen (Quelle genannt) · **E** = Einschätzung · **A** = Annahme · „nicht belegt“ = keine Quelle.
**Datenquellen:** Live-HTML carcura.info (curl, 29 URLs, 14.12.2026) · GA4 Property 548650753 (NotFair, 15.09.–13.12.2026) · Search Console https://carcura.info/ (NotFair, dataState all, 15.09.–13.12.2026) · Google Keyword Planner DE (NotFair, 14.12.2026) · Wettbewerber-Websites (curl/WebSearch 14.12.2026) · Repo: BRIEFING.md, PREISE-V5.txt, PREISANPASSUNG-2027.md, WEBSITE-REBUILD-MASTERPLAN.md, audit/*, AUFTRAEGE.md, verzeichnisse/EINTRAEGE.md, treuekarte/LIESMICH.md.

**Grenzen der Daten (wichtig vor jeder Zahl):**
- GA4 sammelt erst seit **06.08.2026** (erster Tag mit Daten). „12 Monate“ = gut 4 Monate. **G**
- GA4 ab Anfang November stark lückenhaft: KW 45 nur 2 Sitzungen, Nov. 96 / Dez. (bis 13.) 103 Sitzungen gegen Sep. 690. Zeitlich passend zur WP Consent API (09.11., ohne Zustimmung nur anonyme Pings). **G** (Sitzungen) · Ursache **A**. Für November/Dezember gibt GA4 deshalb keine belastbaren Conversion-Zahlen.
- „Paid Social“ seit KW 43 in GA4 = 0 Sitzungen, obwohl laut Windsor im November Werbung lief (160 € Meta + Google zusammen). Ob Meta pausiert war oder die Zuordnung fehlt, ist offen.
- Event `cc_anfrage` (47× in 90 Tagen, 37× davon auf „/“, fast alle 21.09.–12.10.) ist laut Muster **kein** abgeschicktes Formular, sondern vermutlich ein Klick auf einen Anfrage-Knopf (**A**). Abgeschickte Formulare (`cx_form_submit`, seit 17.11.): **3**. In `docs/TRACKING-WEBSITE.md` stehen nur die `cx_*`-Ereignisse; die `cc_*`-Ereignisse (Schlüsselereignisse in GA4) sind dort nicht beschrieben. Definition klären.
- Keyword-Planner-Kontingent nach der 1. Abfrage aufgebraucht (NotFair, Reset 15.12.2026). Fehlende Volumen = „nicht belegt“.
- Google-Unternehmensprofil nicht abgefragt; Bewertungszahl laut EINTRAEGE.md (Windsor, 10.12.): **20, Ø 4,8**.

---

## 1. Verkaufsprozess je Zielgruppe und Conversion-Hindernisse

### 1.1 Gemessenes Gesamtbild (90 Tage, GA4, 15.09.–13.12.2026)

| Kennzahl | Wert | Quelle |
|---|---|---|
| Sitzungen / Nutzer | 1.169 / 1.012 | G, GA4 |
| Engagement-Rate gesamt | 43 % | G, GA4 |
| Gerät | Handy 998 Sitzungen (85 %), Desktop 158, Tablet 13 | G, GA4 |
| Einstieg Startseite | 894 von 1.169 Sitzungen (76 %), Absprung 58 % | G, GA4 |
| Aufrufe Startseite / alle Unterseiten zusammen | 1.020 / 622 | G, GA4 |
| Flecken-, Tierhaar-, Geruch-, Wohnmobil-Seite | je **1 Aufruf** in 90 Tagen | G, GA4 |
| Formular abgeschickt (`cx_form_submit`, ab 17.11.) | 3 | G, GA4 |
| Klicks WhatsApp / Anruf (Schlüsselereignisse `cc_whatsapp` / `cc_anruf`) | 6 / 6 | G, GA4 (Untererfassung ab Nov., s. o.) |

**Quellen (Sitzungen · Engagement-Rate · Ø Dauer):**

| Kanal | Sitzungen | Engagement | Ø Dauer |
|---|---|---|---|
| Paid Social (Instagram/Facebook-Anzeigen) | 527 | 23 % | 25 s |
| Direct | 177 | 31 % | 256 s |
| Organic Social | 176 | 76 % | 126 s |
| Organic Search | 150 | 68 % | 248 s |
| Paid Search (Google Ads) | 77 | 77 % | 147 s |
| Display | 35 | 57 % | 38 s |

**G**, GA4. Folgerung **E**: Meta-Anzeigen bringen die meisten, aber die schwächsten Besuche (Ø 25 s). Google-Suche, Google Ads und Instagram ohne Werbung bringen Leute, die lesen.

**Top-/Flop-Seiten (Aufrufe 90 Tage, G):** / 1.020 · /leistungen/ 156 · /anfragen/ 129 · /ueber-uns/ 75 · /auto-innenreinigung/ 49 · /partner/ 40 · /firmenkunde/ 37 · /keramikversiegelung/ 34 · /galerie/ 20 · /hol-und-bringservice/ 15 · /autopolitur/ 13 · /scheinwerfer-aufbereiten/ 12. Flop (≤ 5): /leasingrueckgabe/ 3, /geruch/ 1, /tierhaare/ 1, /wohnmobil/ 1, /waldbroel/ 1, /autositz-reinigen-flecken/ 0 (nicht in der Liste), Asbach/Hachenburg/Neuwied/Altenkirchen 0.

**Einstiegsseiten mit Engagement (G):** /keramikversiegelung 26 Sitzungen, 77 % · /auto-innenreinigung 35, 71 % · /ueber-uns 18, 72 % · /leistungen 61, 49 % · / 894, 42 % · /firmenkunde 22, 36 % · **/anfragen 34, 21 %** (79 % Absprung – v. a. Google-Reserve-Links, `rwg_token`).

**Auftragsbuch (nur Summen, G: AUFTRAEGE.md, Einträge 001–012, Nov.–Dez. 2026):**

| Art | Aufträge | Fahrzeuge | Umsatz (vereinbart) | Status |
|---|---|---|---|---|
| Keramik (PKW 700 €, PKW-Sonderpreis 350 €, Wohnmobil 850 €) | 3 | 3 | 1.900 € | 1 bezahlt, 2 geplant |
| Innen + Außen privat | 2 | 2 | 345 € | 1 bezahlt |
| Händler Innen + Außen (ein Autohaus) | 4 | 4 | 570 € (140–150 €/Fzg.) | geplant |
| Fahrschule I+A + 1-st. Politur | 1 | 3 | 600 € (200 €/Fzg.) | erledigt |
| Firmenkunde vor Ort | 1 | 2 | offen | geplant |
| Motorwäsche | 1 | 1 | 80 € | geplant |
| **Summe mit Preis** | **11** | **13** | **3.495 €** | bezahlt erfasst: 845 € |

B2B (Händler + Fahrschule) = 1.170 € = **33 %** des vereinbarten Umsatzes. Quelle der Kunden in 9 von 12 Einträgen „?“ → Werbewirkung pro Auftrag nicht messbar.

### 1.2 Verkaufswege B2C (live, Handy-Sicht)

| Zielgruppe | Einstieg heute | Weg zur Anfrage | Klicks | Befund / Hindernis |
|---|---|---|---|---|
| Innenreinigung | Startseite: Chip „Innen ab 90 €“, Preiskarte | Karte „Anfrage senden“ → /anfragen/; WhatsApp im Hero | 1–2 | funktioniert; aber Startseite öffnet mit **Waschset-Aktion (Keramik)** direkt unter dem Hero, obwohl 85 % Alltagsbesucher sind (E). |
| Außen | keine eigene Seite; nur Preiszeile auf /leistungen/ | /leistungen/ → Formular | 2–3 | v5 macht „Außen komplett 130 €“ zum Einstiegsprodukt, live gibt es dafür keine Seite und keinen Chip. |
| Polster / Flecken | Startseite-Karte „Fleck im Sitz ab 49 €“ | → /autositz-reinigen-flecken/ → WhatsApp | 2 | Seite: **0 GSC-Impressionen, 0 Aufrufe** in 90 Tagen (G). Suchnachfrage existiert: „polsterreinigung auto“ 720/Monat (Keyword Planner). Title nutzt den Begriff nicht. |
| Tierhaare | Startseite-Karte „Innen + Tierhaare ab 119 €“ | → /tierhaare-auto-entfernen/ | 2 | 1 Aufruf, 0 Impressionen (G). v5 streicht Familienpaket/Innen+Tierhaare – Texte und Ads verweisen noch darauf. |
| Geruch | nur Footer-Link „Geruch entfernen“ | → /geruch-im-auto-entfernen/ | 2–3 | 1 Aufruf (G). Kein Einstieg im sichtbaren Bereich. |
| Politur | Chip „Politur ab 349 €“ | → /autopolitur/ | 2 | 13 Aufrufe, Pos. 52,9 im Schnitt, 0 Klicks (G). Seite rankt für „westerwald“ statt „polieren“. |
| Keramik | Waschset-Popup + Preiskarte | → /keramikversiegelung/ oder Termin per WhatsApp | 1–2 | beste Engagement-Rate (77 %, G). Hindernisse: Aktionswert „**fast 100 €**“ (live) widerspricht Masterplan „Wert 62 €“ und wurde schon im Audit 23.11. als unbelegt markiert; Aktion endet 31.12. |
| Abo / regelmäßige Pflege | nur ganz unten auf /leistungen/ | Tabelle → Formular-Reiter „Pflege-Abos“ | 3+ | **16 Tarife in 3 Tabellen**, 12 Monate Mindestlaufzeit, Gesamtbeträge bis 5.268 € prominent – schreckt eher ab (E). v5: 5 Abos, 3 Monate. Startseite erwähnt Abos gar nicht. |

**Anfrageformular /anfragen/ (G, HTML):** 3 Schritte, aber **53 Ankreuzfelder** in Schritt 1 (6 Reiter: Pakete, Innen, Außen, Politur, Keramik, Extras + Abos), Pflicht: Name, Datenschutz, Telefon oder E-Mail. Als Einstiegsseite 79 % Absprung (G). Für Handy-Erstbesucher zu viel Auswahl (E).

### 1.3 Verkaufsweg B2B

| Zielgruppe | live angesprochen? | Befund |
|---|---|---|
| Autohäuser / Gebrauchtwagenhändler | ja, /firmenkunde/ („Verkaufsfertig vom Hof“) | Gute Sie-Ansprache, 4-Schritte-Ablauf, Probefahrzeug. **Kein Formular** (nur Anruf, WhatsApp, Mail), **„Keine Preisliste“**, keine Referenz, kein Durchlaufzeit-Wert. 37 Aufrufe, Einstieg 36 % Engagement (G). |
| Vermieter / Leasingrückläufer | indirekt (Text „Leasingrückläufer“) | keine eigene Ansprache, kein Rahmen „pro Fahrzeug“. |
| Flotten / Gewerbe | Abschnitt „Fuhrparkpflege“ | „fuhrparkpflege“ 12 Impr., Pos. 17,5 (G). Kein Stundensatz (v5: 65 €/h), keine Vor-Ort-Option, obwohl laut Auftragsbuch gerade ein Vor-Ort-Einsatz läuft. |
| Wohnmobilhändler / -vermieter | **nein** | Hallenmaße 4 m × 7 m stehen nur auf der Privatseite. Nach v5 ist Wohnmobil die teuerste Leistung (bis 2.890 €) – ohne B2B-Weg. |
| Fahrschulen | nein | Auftragsbuch: 3 Fahrzeuge à 200 € – bewährter Fall, nirgends erwähnt. |

**Kritischer Preisbefund B2B (G, Vergleich AUFTRAEGE.md ↔ PREISE-V5):** Der aktive Händler zahlt heute **140–150 €** für Innen + Außen. v5 legt „Händler ohne Politur **100 €**“ fest. Wer die v5-Händlerpreise veröffentlicht, senkt den Preis für den einzigen Stammhändler um 29–33 %. → Frage an den Nutzer (s. Ende).

### 1.4 Weitere Befunde mit Seite

| Seite | Befund | Art |
|---|---|---|
| alle Ortsseiten + Startseite | Bewertungszahl uneinheitlich: Startseite „19“, 11 Unterseiten „18“, Profil laut Windsor 10.12.: „20“ | G |
| /fahrzeugaufbereitung-asbach/, -wissen/, -neuwied/ | Abholkosten 11 / 31 / 51 € statt Formel 12 / 30 / 52 € (Audit 23.11., live unverändert) | G |
| /fahrzeugaufbereitung-westerwald/ | live noch alte H1 (Dublette der Startseite); Build vom 23.11. nicht übernommen | G |
| /leistungen/ | „Ab-Preise **enthalten alle Steuern**“ – kein „inkl. MwSt.“, aber für Kleinunternehmer missverständlich (E). Vorschlag: „Endpreise. Kleinunternehmer nach § 19 UStG, keine Umsatzsteuer.“ | G/E |
| /galerie/ | 379 Wörter, **3 Vorher/Nachher-Paare**, dann Instagram-Verweis | G |
| /treuekarte/ | nicht verlinkt, nicht in Sitemap (Testphase laut LIESMICH) | G |
| Footer | BFA-Badge mit Link ist live; Mitgliedsprofil auf bundesverbandfahrzeugaufbereitung.de/mitglieder/carcura/ verlinkt zurück | G |
| Sitemap | 27 URLs (G); Masterplan-Problem „14 von 25“ ist behoben | G |

---

## 2. Daten: Suche (Search Console, 90 Tage, G)

| Kennzahl | 90 Tage | „12 Monate“ (14.12.25–13.12.26) |
|---|---|---|
| Klicks / Impressionen / Ø Pos. | 156 / 3.334 / 16,2 | 193 / 3.890 / 15,3 |
| Handy / Desktop | 116 Klicks, Pos. 6,1 / 40 Klicks, Pos. 28,5 | – |

Monate (Klicks/Impr.): Aug. 29/410 · Sep. 26/376 · Okt. 67/750 · Nov. 39/1.560 · Dez. (bis 13.) 32/794. Impressionen steigen, Klicks nicht.

**Top-Suchbegriffe ohne Marke (Impressionen summiert über alle URLs, beste Position):**

| Begriff | Klicks | Impr. | beste Pos. (URL) | Anmerkung |
|---|---|---|---|---|
| autoaufbereitung westerwald | 0 | 408 | 1,5 (GBP-URL) | 8 eigene URLs ranken parallel, Startseite Pos. 58 |
| fahrzeugaufbereitung westerwald | 0 | 404 | 14 (/fahrzeugaufbereitung-wissen/!) | Startseite Pos. 34,5; Nov.-Audit: 18,3 → schlechter |
| keramikversiegelung westerwald | 0 | 167 | 23,3 (/leistungen/) | Keramikseite Pos. 30,4 |
| keramikversiegelung bad marienberg | 0 | 58 | 27,2 | Glanzleistung WW sitzt dort |
| fahrzeugveredelung westerwald | 0 | 48 | 26,8 | – |
| keramikversiegelung koblenz | 0 | 35 | 48,2 | außerhalb 45 km |
| autoaufbereitung altenkirchen | 1 | 31 | 1,0 (GBP-URL) | – |
| Scheinwerfer-Kostenfragen (6 Varianten) | 1 | ca. 69 | 7,9–19 | einziger generischer Cluster nahe Seite 1 |
| fuhrparkpflege | 0 | 12 | 17,5 | – |
| carcura (Marke) | 68 | 405 | 2,8 | 44 % aller Klicks |

**Diagnose (E):** (1) Kannibalisierung beim Hauptbegriff hält an und hat sich verschlechtert; die Wissen-Ortsseite schlägt die Startseite. (2) Die neuen Problemseiten (Polster, Tierhaare) existieren für Google faktisch nicht. (3) Lokale Sichtbarkeit läuft über das Google-Profil (GBP-URL Pos. 1–4), nicht über die Website.

---

## 3. Wettbewerb im 45-km-Umkreis

Entfernung = Luftlinie aus Koordinaten (A, gerundet). Bewertungen nur, wenn auf der Website/einem Profil mit Zahl gelesen.

| | Carcura | Glanzleistung WW | Autoaufbereitung Plett | Oberbergische Fahrzeugpflege | Moll | Hennefer Autopflege-Center | Waschkraft Westerwald |
|---|---|---|---|---|---|---|---|
| Ort / Entfernung | Walterschen | Bad Marienberg, ca. 27 km | Waldbröl, ca. 21 km | Waldbröl, ca. 21 km | Waldbröl, ca. 21 km | Hennef, ca. 22 km | Westerwald (Ort nicht ermittelt) |
| Schwerpunkt | Alltag + Keramik + Wohnmobil, Abholung | Keramik, Lackschutzfolie (PPF), Smart Repair, Motorrad/Helm | Innen, Außen, Keramik | Leasingrückläufer, Flotten, Keramik | 3 Pakete Basic/Premium/Deluxe | Wäsche-/Innenpakete, Keramik nach Größe | Unterboden, Hohlraum, Trockeneis |
| Preise sichtbar | ja, alle „ab“ | nein (Startseite) | nein | nein („individuelles Angebot“) | ja: Innen 59/129/179 €, I+A 95/289/969 €, Keramik (Deluxe) 819 € | ja: Innen 69,95/129,95 €, Keramik 249,90 € (Smart) bis 649,90 € (Cayenne) | nein |
| Anfrageweg | WhatsApp, Telefon, Formular (53 Felder) | WhatsApp-Chat-Widget, Telefon, Mail | Formular (Name, Telefon) | Telefon, WhatsApp, „Besichtigungstermin“ | nicht erneut geprüft | Telefon | Kontaktseite |
| Bewertungen (Zahl + Quelle) | 4,8 / 20 (Google, Windsor 10.12.) | 40 Google-Bewertungen (eigene Website, 14.12.) | 72 (werkenntdenbesten.de, laut EINTRAEGE.md 10.12.) | nicht angezeigt | nicht geprüft | nicht angezeigt | nicht angezeigt |
| Galerie | 3 Paare + Instagram | ja (Kacheln) | nicht geprüft | Vorher-Bilder | – | ja | Referenzen |
| Vertrauenssignale | Team, Halle, BFA, echte Zitate mit Fahrzeug | Inhaberin namentlich, Dokumentation an den Kunden (laut Bewertung) | – | „garantiert** gute Bewertung bei Rückgabe“ (rechtlich heikel, E) | Klassen-Zuschläge offen | Haltbarkeit „3–5 Jahre“ | „seit 1996“, Team |
| Seitenaufbau (Title) | Westerwald + Abholung | „Fahrzeugaufbereitung Bad Marienberg im Westerwald“ | „PKW Aufbereitung in Waldbröl“ | Markenname | – | Keyword-Liste im Title | „Unterbodenrestaurierung“ |

Quellen: glanzleistung-ww.de, aufbereitung-plett.de, oberbergische-fahrzeugpflege.de, hennefer-autopflege-center.de/angebote/, waschkraft-westerwald.de (alle 14.12.2026); Moll-Preise aus PREISANPASSUNG-2027.md (gelesen 10.12.; Domain dort nicht notiert, heute nicht erneut geprüft). Osorio (Masterplan: 5,0/22) per Suche nicht auffindbar → offen.
Nicht gefunden: eigene Aufbereiter-Websites mit Preisen in Altenkirchen, Neuwied, Siegburg. Das Verzeichnis autoaufbereitung.net (OpenStreetMap-Daten) führt für Altenkirchen **keinen Betrieb** (G).

**Lage (E):** Im Westerwald zeigt außer Carcura niemand Preise. Glanzleistung ist der direkte Premium-Gegner (Keramik/PPF, 40 Bewertungen, Bad Marienberg = Begriff mit 58 Impressionen bei uns). Mit v5 liegt Carcura bei Keramik über Hennef (bis 649,90 €) und Moll (819 €) – das muss die Seite mit Ablauf, Halle, Nachkontrolle und Beweisen tragen.

### Überregionale Muster (nur Prinzipien)

| Anbieter | Prinzip, das übertragbar ist |
|---|---|
| FahrzeugPerfektion (Pfaffen-Schwabenheim) | Dauer je Paket neben dem Preis („ab 139 €, ca. 3 h“); Bewertungszahl **mit Stand-Datum**; Halle/Versicherung als Vertrauenspunkt |
| PolishBaby (Heidenheim) | 3 Keramik-Pakete (149 / 399 / 699 €) mit klar wachsendem Umfang; Ablauf mit Lackanalyse vor dem Preis; Übergabe mit Pflegeanleitung |
| Cara-Ceramic | Pakete nach Standzeit gestaffelt; Mehraufwand offen als Stundensatz – macht „ab“ glaubwürdig |
| Glanzfuchs (Steffeln) | Preisseite mit Spannen je Größe („ab 250–350 €“) statt einer Zahl |

Nicht übertragbar: Garantien über Jahre und Lackschichtdickenmessung (Projektregel: keine Garantie, Messung nicht erwähnen).

---

## 4. Keyword-Zuordnung

Volle Matrix je URL: `marketing/keyword-mapping.csv`. Prüfung der Masterprompt-Liste:

| Begriff | Suchvolumen DE/Monat | GSC 90 Tage | Ziel-URL | Bewertung |
|---|---|---|---|---|
| fahrzeugaufbereitung westerwald | **70** (Keyword Planner, 14.12.) | 404 Impr., beste Pos. 14 | / | Hauptbegriff, Kannibalisierung lösen |
| fahrzeugaufbereitung altenkirchen | nicht belegt | Variante „autoaufbereitung altenkirchen“ 31 Impr., Pos. 1 | / (+ Ortsseite) | gut, über GBP |
| autoaufbereitung altenkirchen | **30** (KP) | s. o. | / | – |
| fahrzeugaufbereitung walterschen | nicht belegt | 0 Impr. | / | Ortsname in Title genügt |
| innenreinigung auto westerwald | nicht belegt | 0 | /auto-innenreinigung/ | Begriff kaum gesucht; besser „auto innenreinigung“ + Ort im Text |
| autopolitur westerwald | nicht belegt | 0 | /autopolitur/ | – |
| lackaufbereitung altenkirchen | nicht belegt | „lackaufbereitung“ 5 Impr. (GBP) | /autopolitur/ | als Zweitbegriff |
| keramikversiegelung westerwald | nicht belegt (KP ohne Wert) | 167 Impr., Pos. 23–30 | /keramikversiegelung/ | höchstes Potenzial nach Hauptbegriff |
| tierhaarentfernung auto | **40** (KP) | 0 | /tierhaare-auto-entfernen/ | Indexierung prüfen |
| polsterreinigung auto | **720** (KP); „… in der nähe“ 90; „… kosten“ 70 | 0 | /autositz-reinigen-flecken/ | größte belegte Nachfrage im Set; Seite umbenennen |
| fahrzeugaufbereitung händler | nicht belegt | 0 | /firmenkunde/ | B2B über Akquise, nicht über SEO |
| firmenfahrzeug aufbereitung | nicht belegt | 0 („fuhrparkpflege“ 12 Impr.) | /firmenkunde/ | – |

Die Volumen im Masterplan (z. B. „auto innenreinigung kosten 590“) nennen keine Quelle → im Relaunch nur nach erneutem Keyword-Planner-Abruf (ab 15.12. wieder möglich) verwenden.

**Zuordnungsregel für den Relaunch:** Regionsbegriff nur auf „/“. Ortsseiten: Ort + Abholung, kein „Westerwald“ im Title. Leistungsseiten: Leistung + „Kosten/Preis“, Ort nur im Text.

---

## 5. Preise: Vergleich und Preispsychologie

Volle Tabelle: `marketing/preisvergleich.csv` (Spalten Masterprompt veraltet · live 2026 · v5 ab 05.01.2027).

**Kernabweichungen:**

| Leistung | Masterprompt (veraltet) | live heute | v5 verbindlich |
|---|---|---|---|
| Politur 1-st. | 200 € | ab 349 € | ab 480 / 570 € |
| Politur 2-st. | 300 € | ab 549 € | ab 750 / 890 € |
| Keramik | 400 € | ab 700 € | ab 990 / 1.190 € |
| Abo Basic / Care / Protect / Weekly | 120 / 230 / 280 / 450 € | 120 / 230 / 265 / 399–439 € | Außen 100 · Innen 130 · I+A 200 · Keramik 120 · Keramik+Innen 230 € (je 1×/Monat) |
| Innen / I+A | – | ab 90 / 145 € | ab 180 / 270 € |
| Händler I+A | – | „keine Preisliste“ (bezahlt: 140–150 €) | 100 € / mit Politur 200 € |

Kritik am Masterprompt: Die Politur-/Keramikpreise dort liegen sogar unter der eigenen v5-Regel „keine Keramik unter 600 €“ und entsprechen eher alten Sonderpreisen (Juli 200 €, Keramik 350 €). Die Abo-Werte sind die live-Abos 2026 mit zwei Rundungsfehlern (Protect 280 statt 265, Weekly 450 statt 399/439). → Für den Relaunch nicht verwenden.

**Lücken in v5, die die Website braucht (offen – Nutzer bestätigen):** Leasingrückgabe-Paket (live 229 €), Einzelpreise Polster/Tierhaare/Ozon ohne Innenreinigung, Anzahlungsregel, Spezialreinigung, Hinweis „hält bis zu 12 Monate“ (erst nach Herstellerabgleich).

**Preispsychologie – Vorschläge, keine neuen Preise:**

1. **Anker oben, Einstieg sichtbar:** In der Preisübersicht „Innen + Außen komplett 270 €“ in die Mitte als „am häufigsten gebucht“ (nur wenn das Auftragsbuch es bestätigt), links Außen 130 €, rechts Komplett + Politur 650 €. Der teure Nachbar lässt die Mitte vernünftig wirken.
2. **Größenwahl einmal, oben:** Ein Schalter „Klein bis Mittel · Groß (SUV, Van) · Wohnmobil“ über allen Preisen (Demo existiert), Standard Klein bis Mittel. Bei Wäsche/Innen sichtbar machen: „gleicher Preis für jeden PKW“ – das ist ein Argument, kein Kleingedrucktes.
3. **Pakete als Gut-Besser-Best je Ziel:** Alltag (Außen / Innen / Innen + Außen), Lack (Politur 1-st. / 2-st. / Komplett + Politur), Schutz (Keramik / Keramik + 2-st. Politur). Höchstens drei Karten pro Reihe.
4. **Dauer neben jedem Preis** (FahrzeugPerfektion-Prinzip): erklärt den Preissprung von 145 auf 270 €. Dauern nur nach Bestätigung durch Alex/Richy (heute nur Annahmen in v5).
5. **Abo-Darstellung:** Monatspreis groß, daneben „einzeln 270 €“ (aus v5) als sichtbare Ersparnis; Mindestlaufzeit (3 Monate) klein, aber gut lesbar; keine Gesamtbeträge über Laufzeit als Hauptzahl. Fünf Abos statt sechzehn.
6. **Keramik-Begründung statt Rabatt:** Nach Ende der Waschset-Aktion keinen Dauerrabatt; stattdessen Inklusivliste (Wäsche, Kneten, Politur, 3 Tage Halle, Nachkontrolle). Waschset-Wert nur mit belegter Zahl (Masterplan: 62 €).
7. **Preiserhöhung kommunizieren:** Stichtag nennen, laufende Termine und Gutscheine zum alten Preis (steht in v5) – auf der Gutscheinseite sichtbar machen.
8. **PAngV:** v5-Preise sind „ab“-Preise mit Größenklasse; die Klasse muss beim Preis stehen, nicht nur im Schalter (E, keine Rechtsberatung).

---

## 6. Kundenführung

### 6.1 Ziel: Anfrage in höchstens 2 Klicks

| Einstieg | Klick 1 | Klick 2 |
|---|---|---|
| Startseite (Handy) | Weiche „Was soll gemacht werden?“: Innen · Außen · Fleck/Tierhaare/Geruch · Lack & Keramik · Wohnmobil · Händler | Leistungsseite mit Preis → Schnellanfrage oder WhatsApp mit vorausgefülltem Text |
| Leistungsseite (Anzeige/Google) | – | Schnellanfrage im ersten Bildschirm oder WhatsApp |
| Händler | Nav „Händler & Firmen“ | B2B-Kurzformular |

### 6.2 CTA-System

| Weg | Wo | Regel |
|---|---|---|
| **WhatsApp** (Hauptweg Privat) | Hero, jede Preiskarte, feste Handyleiste | Text je Seite vorausgefüllt („Hallo Carcura, Polsterreinigung, mein Auto: …“) → Herkunft sichtbar; „Foto schicken“ als Verb |
| **Telefon** | Handyleiste, Kontaktblock, Händlerseite oben | Erreichbarkeit nennen (Mo–Do 17–22, Fr 14–21, Sa 8–20) – passt zu „nebenbei“ und weckt keine falsche Erwartung |
| **Schnellanfrage** | jede Leistungsseite, vorausgewählt | 3 Felder: Leistung (vorausgewählt), Fahrzeug, Telefon/WhatsApp-Nummer; Foto optional. Langformular mit 53 Feldern nur noch für „mehrere Leistungen“ |

Messung: ein Ereignis je Weg und Ort (vorhandene `cx_*`-Ereignisse reichen), „Anfrage abgeschickt“ als Schlüsselereignis statt Klick-Ereignis. Quelle im Auftragsbuch bei jedem Auftrag eintragen (heute 9 von 12 leer).

### 6.3 B2B-Anfrageweg

1. Händlerseite oben: Telefon (Sie-Ansprache) + **Kurzformular**: Firma, Ansprechpartner, Fahrzeuge pro Monat (Auswahl 1–3 / 4–9 / 10+), Leistung (ohne/mit Politur, Wohnmobil, Fuhrpark), Abholung ja/nein.
2. Angebot „Probefahrzeug“ bleibt (stark, schon live).
3. Zielgruppen-Blöcke: Autohaus/Gebrauchtwagen · Vermieter/Leasingrückläufer · Flotte/Gewerbe (Stundensatz, vor Ort möglich) · Wohnmobilhandel/-vermietung (Halle 4 × 7 m) · Fahrschulen.
4. Beweis: Referenz nur mit schriftlicher Zustimmung (Autohaus, Fahrschule) – heute keine.
5. Preise öffentlich ja/nein: offene Entscheidung (s. Fragen). Ohne Preis mindestens „Rahmen pro Fahrzeug nach Umfang, Mengenbonus ab 10 Fahrzeugen“.

### 6.4 Kundenbindung

| Baustein | Stand | Vorschlag |
|---|---|---|
| Abos | live 16 Tarife / 12 Monate | v5: 5 Abos, 3 Monate, Kündigungsbutton (Seite /kuendigen/ existiert); Abo bei Übergabe anbieten, nicht auf der Startseite verkaufen |
| Keramik-Nachpflege | live: Keramik-Pflege 79 € alle 2 Monate, Nachkontrolle nach 6 Monaten | v5: Keramik-Abo 120 €; Nachkontrolle als Termin bei Übergabe gleich eintragen; v5-PDF nennt „Nachkontrolle nach 12 Monaten“ als Voraussetzung fürs obere Segment → Widerspruch zu live „6 Monaten“ klären |
| Treuekarte | Plugin im Test, nicht verlinkt; Aktion „2 Geschenk-Stempel“ bis 28.02.2027 | Nach Freigabe: QR auf Übergabekarte, Link in WhatsApp-Abschluss, Footer-Link; Regeln (5 Stempel = 50 €) vor Start bestätigen |
| Gutschein | live, v5-Beträge fehlen | Werte auf v5, Einlösung alter Gutscheine zum alten Preis nennen |
| Bewertungen | 20 Google-Bewertungen | Bewertungslink nach jedem Auftrag (Masterplan-Ziel ≥ 25 bis Januar); eine zentrale Zahl mit Stand-Datum |

---

## 7. Backlink-Plan (seriös, lokal)

**Verband:** BFA-Mitgliedschaft ist vom Nutzer bestätigt und live belegt: Footer-Badge auf carcura.info, Mitgliedsprofil https://bundesverbandfahrzeugaufbereitung.de/mitglieder/carcura/ verlinkt auf https://carcura.info/ (Link ohne nofollow, G 14.12.). Im Impressum steht die Mitgliedschaft nicht (G) – ergänzen. Badge nur das offizielle (`bfa-mitglied-2027.webp`).

| Prio | Quelle | Art | Aufwand | Status |
|---|---|---|---|---|
| 1 | BFA-Profil | Verband | erledigt | Profiltext/Leistungen auf v5 aktualisieren |
| 1 | OpenStreetMap-Eintrag (Shop „car_repair“/„car_wash“ mit website) | Datenbasis für autoaufbereitung.net u. a. – dort fehlt Altenkirchen | 15 min | offen |
| 1 | autoaufbereitung.net, fahrzeugaufbereitung-in-meiner-naehe.de, aufbereiter.org, waschwerkstatt.de | Branchenverzeichnisse (kostenlos) | je 15 min | laut EINTRAEGE.md offen / vorhanden |
| 1 | werkenntdenbesten.de, kennstdueinen.de | Bewertungsportale (Plett: 72 Bewertungen dort) | 30 min | offen |
| 2 | Partner: Nanolex, HF Reifenservice (Partnerseite verlinkt sie) | Gegenlink anfragen | Mail | offen |
| 2 | XPERTCOAT | Verarbeiter-/Händlerliste, falls vorhanden | Mail | nicht belegt – prüfen |
| 2 | Gemeinde Walterschen / VG Altenkirchen-Flammersfeld, Wirtschaftsförderung Kreis Altenkirchen | Gewerbeverzeichnis | Formular | nicht geprüft |
| 2 | Lokalpresse (z. B. AK-Kurier, WW-Kurier) | Bericht „Zwei Westerwälder starten Aufbereitung nebenbei“, Wohnmobil-Keramik in der Halle | Pressetext | offen, E |
| 3 | Kunden-B2B (Autohaus, Fahrschule) | „Unser Aufbereiter“-Link | nach Zustimmung | offen |
| 3 | Vereine/Sponsoring in Walterschen/Altenkirchen | Sponsorenseite | Geld/Leistung | nur nach Freigabe |

Nicht machen: Backlink-Pakete, PBN-Angebote (Spam-Netz bereits sichtbar, EINTRAEGE.md), Disavow ohne manuelle Maßnahme.

---

## 8. Textbausteine (ghost-Stil, „ab“-Preise v5, nie „inkl. MwSt.“)

Preise gelten ab 05.01.2027. Vor dem Stichtag zeigt die Website die 2026-Preise.

### Startseite – Hero, 3 Varianten

**A · Alltag zuerst (Empfehlung für 85 % Handy-Besucher)**
> **Fahrzeugaufbereitung im Westerwald.**
> Von Hand, in unserer Halle in Walterschen bei Altenkirchen.
> Innen ab 180 € · Innen + außen ab 270 € · Keramik ab 990 €
> Schick uns zwei Fotos. Den Preis bekommst du vor dem Termin.
> [Foto per WhatsApp] [Preis anfragen] · 0170 6669516

**B · Problem zuerst**
> **Hundehaare, Flecken, Geruch? Kriegen wir raus.**
> Innenreinigung komplett ab 180 €, Polster dazu ab 70 €.
> Wir holen dein Auto im Umkreis von 10 km kostenlos ab.
> [Foto vom Fleck schicken] [Alle Preise]

**C · Lack zuerst**
> **Dein Lack kann mehr.**
> Politur ab 480 €, Keramikversiegelung ab 990 €. Drei Tage in unserer Halle, Nachkontrolle inklusive.
> [Lack-Foto schicken] [So läuft die Keramik ab]

Unter jedem Hero: „★ 4,8 aus 20 Google-Bewertungen · Stand [Datum]“ und BFA-Badge (Zahl vor Go-live am Profil prüfen).

### Händlerseite – Hero (Sie)

**Mit Preis (nur nach Entscheidung, s. Fragen):**
> **Verkaufsfertig zurück auf Ihren Hof.**
> Innen und außen ab 100 € pro Fahrzeug, mit Politur ab 200 €. Ab zehn Fahrzeugen im Monat schreiben wir Ihnen 10 % gut.
> Wir holen ab, bereiten in unserer Halle in Walterschen auf und bringen zurück.
> [Probefahrzeug vereinbaren] · 0170 6669516

**Ohne Preis:**
> **Verkaufsfertig zurück auf Ihren Hof.**
> Gebrauchtwagen, Inzahlungnahmen, Leasingrückläufer und Wohnmobile. Ein fester Preis pro Fahrzeug, je nach Umfang, mit Mengenbonus.
> Starten Sie mit einem Probefahrzeug.
> [Probefahrzeug vereinbaren] · 0170 6669516

### Leistungsbeschreibungen (Muster)

**Innen komplett · ab 180 €**
> Wir saugen bis in jede Fuge: Sitze, Teppich, Kofferraum. Armaturen, Mittelkonsole und Lüftungsdüsen werden sauber, Türverkleidungen, Türtaschen und Gurte auch. Kunststoff bekommt Pflege, Scheiben und Spiegel innen sind streifenfrei, die Fußmatten gewaschen. Leichte Flecken im Polster nehmen wir gleich mit.
> Ein Preis für jeden PKW, vom Polo bis zum SUV.
> Dazu buchbar: Polster shampoonieren +70 €, Tierhaare +40 €, Leder +50 €, Ozon gegen Geruch +50 €.
> Dauer: [offen – bestätigen].

**Polsterreinigung & Flecken · einzelner Sitz ab 60 €**
> Kaffee, Saft, Kinderkekse: Die meisten Flecken bekommen wir mit Sprühextraktion raus. Ob einer ganz verschwindet, hängt von Stoff, Alter und Ursache ab. Das sagen wir dir ehrlich, nachdem wir ein Foto gesehen haben.
> Einzelner Sitz ab 60 €, Fleck und Geruch zusammen ab 140 €. Zur Innenreinigung kostet die Polsterreinigung 70 € extra.
> Notfall wie Erbrochenes: ab 200 €, mit Desinfektion und Ozon. Melde dich direkt, wir schauen, wie schnell es geht.

**Keramikversiegelung · ab 990 € (Klein bis Mittel) / ab 1.190 € (Groß)**
> Erst waschen und kneten, dann einstufig polieren, dann versiegeln. Wir arbeiten mit XPERTCOAT HYBRID. Der Hersteller gibt bis zu 5 Jahre oder 70.000 km an, je nach Pflege und Waschgewohnheit.
> Dein Auto bleibt meist drei Tage in der Halle, die ersten 12 Stunden härtet die Keramik dort aus. Bei der Übergabe bekommst du die Pflegeanleitung, nach [6 oder 12 – bestätigen] Monaten schauen wir kostenlos nach.
> Sind Waschkratzer tief drin, empfehlen wir die zweistufige Politur: Keramik dann ab 1.290 €.
> Ab 500 € bitten wir um 50 % Anzahlung.

---

## Bewertung aus Marketingsicht (0–100)

| Kriterium | Punkte | Art | Begründung |
|---|---|---|---|
| Vertrauen | **58** | Einschätzung | + echte Zitate mit Fahrzeug und Monat, Inhaber mit Foto, eigene Halle, BFA live mit Profil-Link, ehrliche Grenzen („nicht jeder Fleck“). − Bewertungszahl dreifach verschieden (18/19/20, G), 20 Bewertungen gegen 40 (Glanzleistung) bzw. 72 (Plett, Portal), Galerie nur 3 Paare (G), unbelegter Aktionswert „fast 100 €“, keine B2B-Referenz. |
| Nutzerfreundlichkeit | **55** | Einschätzung auf Messbasis | + Preis-Chips, Handyleiste, klare Sprache. − Startseite 1.414 Wörter und Keramik-Aktion vor den Alltagspreisen; Formular mit 53 Ankreuzfeldern, als Einstieg 79 % Absprung (G); 16 Abo-Tarife; Einstieg Startseite Absprung 58 % (G). |
| Conversion-Potenzial | **45** | teils gemessen | gemessen: 3 abgeschickte Formulare seit 17.11., Paid Social 23 % Engagement / 25 s, Problemseiten ohne Besucher, 76 % aller Besuche nur über die Startseite. Einschätzung: Preise offen + WhatsApp-Kultur sind ein echter Vorteil gegenüber allen lokalen Wettbewerbern; Hebel liegt in Weiche + Schnellanfrage. Messung selbst ist seit Nov. lückenhaft. |
| Kundenbindung | **35** | Einschätzung | Abos und Keramik-Pflege existieren, aber versteckt und mit 12 Monaten Bindung; Treuekarte nicht live; keine Pflege-Erinnerung; Quelle/Wiederkehr im Auftragsbuch nicht erfasst. |
| B2B-Verkaufsfähigkeit | **40** | Einschätzung | + eigene Seite, Sie-Ansprache, Probefahrzeug, Ablauf. − kein Formular, keine Preise/Rahmen, keine Referenz, Vermieter/Wohnmobilhandel/Fahrschulen fehlen, Flotten ohne Stundensatz; realer Händlerkunde (4 Fzg. im Dez., G) zeigt Bedarf. |

---

## Offene Fragen an den Nutzer

1. **Händlerpreis:** Der aktive Händler zahlt 140–150 €, v5 sagt 100 €. Gilt 100 € wirklich für alle Händler, auch rückwirkend für ihn? Und sollen Händlerpreise öffentlich auf der Website stehen?
2. **Keramik-Nachkontrolle:** live „nach 6 Monaten“, v5-PDF „nach 12 Monaten“ – was gilt ab 2027?
3. **Leasingrückgabe-Paket** (live 229 €) fehlt in v5: streichen oder neuer Preis?
4. **Dauer je Paket** für die Preisanzeige bestätigen (v5 enthält nur Annahmen).
5. **`cc_anfrage`**: Was löst dieses GA4-Ereignis aus? Und: Lief Meta-Werbung im Nov./Dez. (GA4 zeigt 0 Paid-Social-Besuche seit Ende Oktober)?
6. Referenzen: Dürfen Autohaus und Fahrschule namentlich genannt werden?
7. Waschset-Wert: 62 € (Masterplan) oder „fast 100 €“ (live)? Bis 31.12. korrigieren.
8. Treuekarte: Regeln (1 Stempel ab 90 € – nach v5 ab welchem Betrag?) und Startdatum.
