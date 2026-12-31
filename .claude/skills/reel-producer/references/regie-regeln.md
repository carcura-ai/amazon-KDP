# Regie-Regeln (der Geschmack des Nutzers – die „25 %“)

Prinzip aus der Referenz (miftahul_islam_efaz): Der Skill ist der Regisseur. Jede Rueckmeldung des Nutzers wird **sofort**
hier als Regel eingetragen (mit Datum) und gilt ab dann fuer jedes Video. Vor jedem Regie-Durchgang diese Liste pruefen.

## Musik und Ton
1. **Nie ohne Musik.** Ohne Sprache traegt Musik das Video; bei Sprache leise darunter (Ducking). (20.10.2026)
   **Ausnahme ASMR:** Hat der Nutzer mit Mikro aufgenommen und sagt „keine Musik“, traegt der Originalton das Video –
   nur dezente Sounds auf Einblendungen, Clip-Ton ohne Knackser (Ein-/Ausblenden), Pegel je Clip angleichen. (20.10.2026)
   Klarstellung Nutzer: **Soundeffekte ausdruecklich erwuenscht** (Uebergaenge, Einblendungen, Akzente) – nur keine durchgehende Musik. (20.10.2026)
   **Ausnahme Nutzer-Musik:** Sagt der Nutzer „Musik lege ich selbst an“ → `"lautheit": false` (nur Effekt-Spur, Spitzen −6 dB,
   zusaetzlich Fassung ohne Ton). In Anzeigen nur lizenzierte Musik (Meta Sound Collection), nie Instagram-Bibliothek. (21.10.2026)
2. **Musik cool: Phonk, Trap, Rap, Cloud** – Stil der Playlist „526“, keine Bibliotheks-Pop-Musik. (20.10.2026)
3. Jeder Uebergang und jede Einblendung bekommt einen passenden Sound; Whooshes nie lauter als vol 0.3. (20.10.2026)
4. Lautheit −14 LUFS, render.sh muss „Ton-Check ok“ melden. (20.10.2026)

## Bild und Text
5. Untertitel immer, fehlerfrei; Zahlen bleiben beim Wort („Tag 1“). (20.10.2026)
6. Kein Text darf angeschnitten sein – bei breiten Schriften (Clash Display) Groesse reduzieren. (20.10.2026)
7. Text hinter dem Auto muss lesbar bleiben: nur die Unterkante verschwindet hinter dem Objekt. (20.10.2026)
8. Effekte, 3D und Sticker nur, wo sie eine Aussage verstaerken – hochwertig, modern, nie billig. (20.10.2026)
9. Kennzeichen von Kundenautos unkenntlich oder nicht im Bild. (20.10.2026)

## Schnitt und Dramaturgie
10. Hook in 0–2 s, visuelle Reels 10–15 s, Sprecher-/Story-Reels 30–45 s. (20.10.2026)
11. Montagen im Beat schneiden; Uebergaenge (Glitch/Whip/Zoom) nur an Kapitelwechseln. (20.10.2026)
12. **Ende einen Beat laenger halten** (`"ende_halten": true`); Ende moeglichst als Loop zum Anfang. (20.10.2026)
12a. **Nur sehr gute Ausschnitte:** man sieht genau, was gemacht wird; nie Kamera aufbauen/verstellen, Gesicht, leere Wand.
    POV mit zu viel Wand auf Haende/Auto zuschneiden (`ausschnitte.sh`), schiefe/kopfueber Clips drehen. (20.10.2026)

## Angebot und CTA
13. Ein CTA pro Video: organisch Kommentar-Stichwort, in Anzeigen WhatsApp-Button. (20.10.2026)
14. Preise = Website (`brand/MARKE.md`), als Endpreis – Kleinunternehmer, nie „inkl. MwSt.“. (20.10.2026)

## Arbeitsweise
15. Wenig Credits: Kontaktbogen statt Einzelbilder, hoechstens zwei Regie-Runden, Wissen aus `references/` statt neuer Recherche. (20.10.2026)
16. Ehrlich bleiben: nichts als erledigt melden, was nicht gemessen/gesehen wurde; was ich nicht hoeren kann, bewertet der Nutzer. (20.10.2026)

## Regel „2 + 2 statt 4“ (Nutzer am 10.12.2026, nach Referenz DgfBP-qBLPc, Andrew Stanton)
- Nie das Ergebnis behaupten („wir arbeiten gründlich“, „Liebe zum Detail“, „Premium-Qualität“) – das kann jeder sagen.
- Stattdessen zwei überprüfbare Hinweise geben, der Zuschauer rechnet die 4 selbst aus:
  „Der Tesla stand vier Tage bei uns in der Halle.“ + Vorher-Nachher der Griffmulde ohne Kommentar.
- **Nicht übertreiben** (Nutzer am 11.12.2026): Hinweise nüchtern und wörtlich wahr, keine zugespitzten Szenen
  („nur mit der Lampe abgesucht“, „keiner hat ihn angefasst“). Lieber ein schlichter Fakt als ein dramatisierter.
- Pro Video mindestens ein 2+2-Satz im Sprechtext oder als Texttafel; Hinweise müssen wahr sein (Auftragsbuch, Fotos, Zeiten).
- Bild zeigt den Hinweis (Lampe am Lack, Griffmulde vorher/nachher), Text sagt nicht dazu, was man denken soll.

## Regel: Video und Anzeige aus einem Guss (Nutzer am 11.12.2026)
- Vor jedem Werbe-Video zuerst die Anzeige denken: Ziel (WhatsApp/Chat/Formular), Button-Wortlaut, Platzierung.
- Endkarte nennt **denselben Wortlaut wie der Button** (z. B. „WhatsApp-Nachricht“) und zeigt, wo er sitzt („Button unten antippen“ + Pfeil).
- Sichere Zone für Feed (4:5-Anschnitt) + Stories (Button unten): alle Texte zwischen 16 % und 76 % der Höhe.
  **Ausnahme Formular-Anzeigen (Lead Ads) in Stories: nur 14 % bis 60 %** – siehe Regel „Formular-Karte in Stories“.
- Keine Aussagen, die der Nutzer nicht will (hier: „stand vier Tage in der Halle“ gestrichen). Ergebnis lieber direkt und schlicht sagen („sieht wieder viel besser aus“).
- Echte Fahrzeuge in Animationen nach Seitenprofil nachzeichnen, nicht als Fantasie-Auto (wirkt sonst klobig).
- Haltbarkeitsangaben (Keramik usw.) nur mit Quelle und „laut Hersteller“: XPERTCOAT HYBRID = bis zu 5 Jahre / 70.000 km (Website). Zusatzangebot vor den einen Aufruf setzen, nie zwei Aufrufe.

## Regel: „Halle“ nicht erwähnen (Nutzer am 11.12.2026)
- In Videos (Sprechertext, Bildtexte, Endkarten) nie „in der Halle“, „aus der Halle“ o. Ä. schreiben. Wo sonst sollte gearbeitet werden – das ist kein Mehrwert.
- Stattdessen direkt zur Sache, z. B. „Es gibt Neuigkeiten.“

## Regel: Formular-Karte in Stories (Screenshots Alex, 12.12.2026)
Bei Formular-Anzeigen (Lead Ads) blendet Instagram in Stories die **erste Formularfrage als weiße Karte** ein
(schwarzer Kopf „WAS SOLL GEMACHT WERDEN?“ + Antwortknöpfe). Sie deckt etwa **62 % bis 92 %** der Höhe ab, darüber
oben ~13 % Profilzeile, darunter „Nachricht senden …“ und „Anzeige“.
- Alles Wichtige (Texte, Untertitel, Auto, Endkarte) zwischen **14 % und 60 %**. Auto in Bodennähe höher setzen, sonst verschwinden die Räder.
- **Kein eigener CTA-Knopf im Video** („ANGEBOT ANFORDERN“): In Stories gibt es diesen Button nicht, die Formularkarte ist der CTA.
  Sprechertext neutral: „Tipp unten auf deine Antwort“ bzw. „Tipp unten und sichere dir deinen Termin“ – passt zu Feed-Button und Story-Karte.
- Die erste Formularfrage ist Teil der Anzeige: kurz, in Großbuchstaben lesbar, max. 3 Antworten (Text ≤ 20 Zeichen).
- **Nachmessung 14.12.2026 (Screenshot Alex, Anzeige Stickman „Politur + Keramik“ verdeckt):** Karte = **64–92 % Höhe, 16,5–83,5 % Breite**
  (1080×1920: x 178–902, y 1230–1770). Oben zusätzlich bis ~10 % Profilzeile und Meta-Hinweis „In Kürze siehst du mehr Werbung …“.
  Fehler damals: Schriftzug unten bei ~74 % und Auto bei 55–65 % → von der Karte verdeckt. Anzeige wurde deshalb gestoppt.
- **Pflicht-Prüfschritt vor Freigabe:** 3 Standbilder (Anfang, Mitte, Endkarte) mit halbtransparent eingezeichneter Karte
  (weißes Rechteck, schwarzer Kopf) und Linien bei 14 % / 60 % rendern und dem Nutzer zeigen. Ohne diesen Schritt keine Anzeige hochladen.
- Gilt auch für Chat-Anzeigen mit Antippfragen und für Videos, die später als Anzeige laufen könnten: im Zweifel immer so gestalten.
- Endkarte: Logo + Ort oben (14–35 %), Nutzen-Satz (35–55 %), Pfeil nach unten auf die Karte bei ~58 %.
- **Story mit Link-Sticker (Nutzer, 12.12.2026):** Der Link kommt als Sticker in die Story, nicht in die Bio. Zone **y 1450–1650 (75–86 %) das ganze Video frei** halten,
  darüber „Hier tippen ↓“. Sprechertext „Tipp unten auf den Link …“, nie „Link in der Bio“ bei Story-Videos.
- **Screenshots nie verzerren (Nutzer, 12.12.2026):** Bildschirm-Seitenverhältnis immer aus den echten Bildmaßen nehmen (Treuekarte: 780×1328, war fälschlich 780/1688 → 27 % gestreckt). Vor dem Render Bildmaße prüfen.

## Ton-Endprüfung am fertigen Video (Nutzer, 14.12.2026)
- Fehler: ElevenLabs-Stimme kommt mit 44,1 kHz, Musik/Effekte mit 48 kHz. Im ffmpeg-Mix (loudnorm + sidechaincompress + amix) wurde die Stimme
  dadurch um ~8 % zu früh abgeschnitten → das Datum am Ende fehlte in drei Fassungen, obwohl die Stimmdatei richtig war.
- Regel: Stimme vor und nach `loudnorm` mit `aresample=48000` auf die Rate der Musik bringen.
- Pflicht vor jeder Lieferung: das **fertige MP4** komplett transkribieren (faster-whisper) und mit dem Sprechertext vergleichen,
  besonders die letzten Sätze (Preis, Datum, CTA). Nie nur die Stimmdatei prüfen.

## Aus video-shotcraft gelernt (14.12.2026, nur Wissen, Repo nicht installiert)
- Wichtige Info und Logo nach dem Landen **mindestens 1 s stehen lassen**, bevor es weitergeht.
- Tempo aus Beschleunigung, nicht aus Dauer-Schnelligkeit; Gruppenbewegung mit Physik-Bild (Fallen, Abprallen), am Ende 0,5 s Pause.
- Im Zweifel langsamer: Hauptbewegung eines Motivs ≥ 3 s.
- Ganzes Bild auf den Takt bewegen (Wackeln, Blitz) **höchstens 3-mal pro Video**, sonst nur einzelne Elemente.
- Glanz-/Lichtstreifen sparsam: pro Einstellung höchstens einmal, nur auf dem Hauptmotiv.
- Zum Einstieg **ein** Hauptmotiv mit vollständiger Bewegung statt vieler gleichzeitig.
- Ton: Geräusch zur Bewegung vor Deko-Sound; Wiederholungen mit zwei Varianten im Wechsel und abnehmender Lautstärke; Effekte erst festlegen, wenn das Bild fertig ist, bei jeder Zeitänderung neu setzen.
- Vor Lieferung selbst Standbilder prüfen (nie dem Nutzer die erste Kontrolle überlassen).

## Regel „Regie vor dem ersten Bild“ (Nutzer am 17.12.2026, nach Referenz DhBYLz3oBG6)
Vor jeder Animation diese vier Punkte je Szene festlegen (im Code als Kommentar notieren), sonst wählt man überall die sichere, langweilige Lösung:
1. **Bewegung:** Ein- und Ausfedern, nie gleichförmig. Vor großen Sprüngen kurz ausholen (Zahl taucht ab, bevor sie hochzählt; Lupe weicht vor dem Einschlag zurück).
   Nach dem Stopp schwingen Teile nach (Auto nickt nach dem Bremsen, Zahl/Logo schießen kurz über und setzen sich).
2. **Licht:** genau ein heller Punkt je Einstellung, der Rest fällt ab. Der Lichtfokus wandert mit dem Thema; was nicht mehr dran ist, wird dunkler (300 € tritt zurück, wenn 800 € kommt).
3. **Kamera:** je Szene Startpunkt, Endpunkt und Grund (aufziehen = Zusammenhang zeigen, heranfahren = ins Detail, Neigen = „es wird schlimmer“). Inhalte bleiben auch im Zoom zwischen 14 % und 60 %.
4. **Ton:** jede große Bewegung hat ein Geräusch. **Eine** Stelle bekommt Stille (0,5–0,7 s, Musik und Effekte aus), direkt vor der Wende, danach ein Einschlag.
Prüfen: einmal ohne Ton ansehen (versteht man es?), einmal nur hören (trägt der Ton?).

## Regel „Eine Kundenfrage je Reel“ (Nutzer am 31.12.2026, nach Referenzen DhnBN3WN24Q und Dhn0mWvhGx1)
- Ein Reel beantwortet genau **eine** Frage, die Kunden wirklich stellen („Geht der Hundegeruch wieder raus?“). Frage im ersten Bild, Antwort am Ende, kein zweites Thema.
- Vergleiche als Rangliste: Sieger bis zum Schluss verdeckt, je Platz ein Bild. Nur mit eigenen, belegbaren Ergebnissen.
- Die Regeln zu sicherer Zone und Formular-Karte gehen vor.
