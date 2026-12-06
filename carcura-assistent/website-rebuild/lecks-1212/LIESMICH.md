# Website-Lecks schließen (06.12.2026, live, Freigabe des Nutzers)

Anlass: Referenz-Reel „97 quiet exits“ (Lernprotokoll reel-studio). Prüfung am iPhone 13 und Desktop 1440 px.

| Leck | Änderung | Wo |
|---|---|---|
| Cookie-Banner verdeckte am Handy 2/3 des ersten Bildschirms | Kompakt: Text 12 px mit Scrollbereich, Akzeptieren und Ablehnen gleich groß nebeneinander, Einstellungen darunter. Jetzt 46 % statt ca. 2/3 | Zusätzliches CSS (Kubio), Revision 1962 |
| Überschrift nannte nur die Branche | H1 „Dein Auto wie neu.“ + „Fahrzeugaufbereitung im Westerwald“; Oberzeile „Fahrzeugaufbereitung · Walterschen bei Altenkirchen“; Untertitel statisch (Wechselwort entfernt, Skript prüft `if(rot)`) | Template-Teil 28 (`kubio//front-header`) |
| Preis erst auf Bildschirm 3–4 | Preis-Chips im Startbereich: Innen ab 90 €, Innen + außen ab 145 €, Politur ab 349 € | Teil 28 |
| Aktion schob die Preise nach unten | `#aktion` wird per Skript (`#cx-lecks-js`) hinter die erste Preisliste verschoben; Bühne am Handy 16/10 (`#cx-lecks`) | Teil 28, vor `<section id="anfahrt">` |
| Knopf „Preis per WhatsApp“ | Alle WhatsApp-Knöpfe heißen „Termin per WhatsApp“ (Startseite, 22 Seiten, Block 1062 Schnellanfrage). Unverändert: Gutschein-Knöpfe, „Schreib uns deinen Betrag“, Symbolleiste „WhatsApp“ | Seiten 1864, 1263, 1261, 1260, 1259, 1117, 1048, 843, 415, 1115, 1114, 1113, 1116, 780, 779, 1679, 1335, 1334, 382, 134, 777, 311, 1655 |
| Bewertungszahl veraltet | 18 → 19 auf der Startseite (andere Seiten nennen noch 18) | Teil 28 |

Offen: Zwischenspeicher ignoriert fbclid/gclid nicht (`x-cache-status: MISS`, 0,8–1,0 s statt 0,5 s). Kein Cache-Plugin installiert,
Server-Cache des Hosters → nur im Hosting-Panel einstellbar.

Rückbau: `sicherung-live-vorher.html` (gerenderter Stand der Startseite), CSS-Revision vor 1962, Austausch-Regeln oben rückwärts anwenden.
