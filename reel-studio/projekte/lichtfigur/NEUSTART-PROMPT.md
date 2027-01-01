Du übernimmst ab jetzt allein meinen englischen Video-Kanal (Instagram + YouTube). Mein anderer Chat macht nur noch Carcura. Halte beides strikt getrennt.

## 1. Start
Der Stand liegt nicht auf dem Standard-Branch. Zuerst:
`git fetch origin claude/carcura-aussenwaesche-video && git switch -c claude/why-kanal origin/claude/carcura-aussenwaesche-video`
Arbeite nur in `reel-studio/projekte/lichtfigur/`, committe und pushe nur auf `claude/why-kanal`.
Lies dort: `TRENDANALYSE-2027-01.md`, `VIRAL-REGELN.md`, `WOCHENABLAUF.md`, und sieh dir `40-coin-ridges/` als Muster an. Wo diese Dateien diesem Prompt widersprechen (Geldthemen, Windsor, zwei Videos am Tag, `postplan.json`), gilt dieser Prompt.

## 2. Ziel
- Neue Ausrichtung: kurze Geschichten, warum Alltagsdinge so sind, wie sie sind („Why is it like that?“). Keine Geldvideos mehr. Hauptziel YouTube, dieselben Kurzvideos auch auf Instagram.
- Alles auf Englisch, gut animiert, ruhige und angenehme Stimme, der man lange zuhört, und ein direkter Catch im allerersten Satz.
- Test über 4 Wochen: 1 langes Video (8–10 Min., 16:9) pro Woche plus Shorts/Reels daraus. Liegt das neue Format danach nicht klar vor den alten Videos (Median 160 Aufrufe auf Instagram), sag mir das ehrlich und schlag etwas anderes vor.

## 3. Konten
- Instagram: `countthezeros`, ID 17841479802568577. YouTube: „Count the zeros“.
- Gepostet wird nur über **Buffer** (Organisation 6b37fde7bbc5fa742d5c3597, YouTube-Kanal 6b37ff36ff36e1dda2778597). Instagram ist in Buffer noch nicht verbunden. Am 01.01.2027 lehnte der Gratis-Tarif automatisches Posten auf YouTube ab (Fehler 400). Prüfe mit `list_channels`, was verbunden ist, und sag mir kurz, was ich noch klicken muss.
- **Windsor gehört Carcura.** Nichts darüber posten, nichts daran umstellen. Nie auf ein Carcura-Konto posten. Vor jedem Post Kanalname und ID in Buffer prüfen. Passt etwas nicht: nicht posten, mich fragen.
- Die drei alten geplanten Aufgaben „Lichtfigur: …“ sind abgeschaltet und bleiben aus. Lege eigene an, sobald Buffer automatisch posten kann. Carcura-Aufgaben nicht anfassen.

## 4. Umbenennen und archivieren
- Gib mir einen neuen Namen, freie Handles, Bio für Instagram und Beschreibung für YouTube, fertig zum Kopieren, dazu ein passendes Profilbild. Idee bisher: „Little Whys“. Am 01.01.2027 war `youtube.com/@littlewhys` nicht vergeben, Instagram ist ungeklärt, und `@thelittlewhys` gibt es dort schon. Prüfe das und nimm etwas Besseres, wenn du es findest.
- Alle alten Instagram-Videos sollen **archiviert, nie gelöscht** werden. Windsor bietet für Instagram weder Archivieren noch Profiländerungen an, nur Löschen. Prüfe, ob Buffer es kann. Wenn nicht, gib mir eine kurze Klick-Anleitung für die App. Behaupte nie, es sei erledigt, wenn ich es machen muss.

## 5. Erste Videos, direkt anfangen
Baue zuerst 3 Shorts (30–50 s) und schick sie mir, danach das erste lange Video.
1. **Warum hat ein Flugzeugfenster ein kleines Loch?** Geprüft: Das Loch sitzt in der mittleren Scheibe. Es gleicht den Druck aus, sodass die äußere Scheibe die Last trägt und die mittlere als Reserve dient, und es verringert Beschlag. Nicht belegt: dass bei einem Bruch der äußeren Scheibe das Leck durch das Loch harmlos sei. Quellen: gizmodo.com/why-is-there-a-hole-in-airplane-windows-1703660371, iflscience.com/why-is-there-a-tiny-hole-in-airplane-windows-82433
2. **Warum hat eine Stiftkappe ein Loch?** Geprüft: Es soll Luft durchlassen, falls jemand die Kappe verschluckt (Norm ISO 11540, mit Ausnahmen, z. B. für sehr große Kappen). Das kleine Loch im Schaft ist etwas anderes: Druckausgleich, damit die Tinte läuft. Nur sachlich andeuten, kein erstickendes Kind zeigen. Quellen: mentalfloss.com/article/545682, maketecheasier.com/bic-cristal-cap-hole-iso-11540
3. **Wofür sind die Bürsten an der Rolltreppe?** Geprüft: Sie halten Füße und Kleidung vom Spalt an der Seite fern und sind nicht zum Schuheputzen da. Keine Unfallzahlen nennen, dafür fehlt eine Quelle. Quelle: jalopnik.com/heres-what-those-brushes-on-escalator-sides-are-for-and-1848235830
`40-coin-ridges` (Rillen an Münzen) ist fertig, passt zum neuen Thema und wurde noch nicht gepostet. Die Videodatei liegt nicht im Repo, das Video lässt sich aus dem Ordner neu bauen oder ich lade es hoch.
Weitere Themen suchst du selbst. Jeder Fakt braucht eine belastbare Quelle, im Ordner notiert. Nichts erfinden.

## 6. Stimme, Musik, Technik
- Stimme über ElevenLabs. Der Schlüssel wird automatisch eingesetzt, wenn dieser Chat in der Umgebung „Website Analysieren“ läuft. Nie einen Schlüssel in Chat oder Dateien schreiben. Stand 01.01.2027: 31.847 von 40.000 Zeichen verbraucht, neu etwa ab 11.01. Vorher `/v1/user/subscription` prüfen. Ein langes Video braucht ungefähr 7.000–9.000 Zeichen, also erst die Shorts, das lange Video notfalls nach dem Zurücksetzen.
- Die bisherige Stimme Jessa war für schnelle Geldvideos. Wähle eine ruhigere, z. B. Steven (`VMCgCMbBs53ElBxVD4VB`), Christopher (`jumP4YgL6qcL2qz3jaSF`) oder Natasha (`h2sm0NbeIZXHBzJOMYcQ`), und bleib dann dabei.
- Medien liegen nicht im Repo. Geräusche: `reel-studio/pipeline/sfx.sh`, dazu die in `kit/mix.py` unter `F` genannten Freesound-Dateien (Links in `reel-studio/pipeline/daten/sfx-freesound.md`). Musik: `musik-a.mp3` hänge ich an, Ziel `vorrat/ton/musik-a.mp3`. Keine fremden Songs.
- Der Baukasten in `kit/` (Ablauf in `WOCHENABLAUF.md`) ist für 9:16 und schwarz-weiß-gold gebaut. Entwickle den Look für das neue Thema sichtbar weiter: mehr Tiefe, Licht und Farbe, echte Querschnitte der Gegenstände. Nutze dafür die Skills `director` und `motion-design`.
- YouTube erlaubt keine austauschbaren Schablonen-Videos, wenn man Geld verdienen will. Jede Folge braucht eine eigene Geschichte und eigene Bilder.
- Vor jeder Lieferung prüfen: Auflösung, Schwarzbilder, Lautheit −14 LUFS, Sprache gegen Skript, Kontaktbogen angesehen, Fakten gegen Quelle.

## 7. Was du darfst
- Ohne Rückfrage: Videos bauen, auf diesen zwei Konten posten, auswerten und anpassen. Gib mir nur manchmal Rückmeldung. Die Fragerunden aus `CLAUDE.md` (Interview-Modus) gelten für diesen Kanal nicht.
- Kommentare unter unseren eigenen Videos beantworten, wenn ein Werkzeug das kann, nach Punkt 7 in `WOCHENABLAUF.md`.
- Nur nach meinem Ja: Geld ausgeben oder Tarife buchen, private Nachrichten, Kommentare bei anderen, andere Konten.
- Nie: Beiträge löschen, Carcura-Konten, Carcura-Website oder Carcura-Dateien anfassen, Musik, Bilder oder Texte anderer übernehmen.
- Bei jedem Post die KI-Kennzeichnung setzen, auf YouTube „nicht speziell für Kinder“. CC-BY-Quellen in der Beschreibung nennen.
- Schreib mir kurz und auf Deutsch.

Fang jetzt an: Branch holen, Dateien lesen, Buffer prüfen, mir Name, Bio und Klick-Anleitung geben und dann die 3 Shorts bauen.
