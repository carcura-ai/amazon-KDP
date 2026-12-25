# Wochenablauf Lichtfigur-Kanal (Auftrag Alex, 25.12.2026)

Ein Video pro Tag, gebaut einmal pro Woche als Paket (sonntags 11:41 Uhr, geplante Aufgabe). Konto: **`countthezeros`** (von Alex am 25.12.2026 per Screenshot bestätigt). Nur auf dieses Konto posten. Stand 25.12., 01:39 Uhr: 2 Beiträge, 0 Follower, 916 Aufrufe in 30 Tagen. Online: 02 (Free) und 10 ($765), beide am 25.12. Vorrat: 03 bis 09.

1. **Zahlen holen** (Windsor, Connector `instagram`, nur das Konto dieses Kanals, nie Carcura). Je Reel, das mindestens 48 Std. online ist: Aufrufe, erreichte Konten, durchschnittliche Wiedergabedauer, geteilt, gespeichert, neue Follower. Nicht verfügbare Werte als „nicht abrufbar“ nennen, nie schätzen.
2. **Auswerten:** Rang nach (a) Wiedergabedauer ÷ Videolänge, (b) Teilen + Speichern je 1.000 Aufrufe, (c) Aufrufe. Mit dem Median des Kanals vergleichen, auf gleiches Alter achten. Unter 8 Videos nur Hinweise, keine Schlüsse. Merkmale je Video: Thema, Hook-Art, Länge, Uhrzeit.
3. **Anpassen:** 4 Videos nach dem Muster der Gewinner, 2 Abwandlungen, 1 Experiment. Pro Woche höchstens ein Merkmal bewusst testen. Schwächstes Viertel zweimal in Folge = Muster streichen. Eintrag in `AUSWERTUNG.md`: Zahlen, Folgerung, Änderung.
4. **Bauen:** nur bis 7 ungepostete Videos bereitliegen. Fakten mit mindestens einer belastbaren Quelle. ElevenLabs vorher prüfen (`/v1/user/subscription`; rund 800 Zeichen je Video, Starter 40.000/Monat).
5. **Prüfen:** Länge, 1080×1920/60, Schwarzbilder, −14 LUFS, Sprachcheck, Kontaktbogen, Fakten mit Quelle. Beschreibung mit höchstens 5 Hashtags. Fertige Videos nach `vorrat/` und mit Datum in `postplan.json`, jedes Video zusätzlich per SendUserFile an Alex (Sicherung, der Container kann verloren gehen).

**FREIGABE (Alex, 25.12.2026): „du darfst jz alles automatisch machen und anpassen ohne mich zu fragen gebe mir nur manchmal Feedback“.** Bauen, posten und anpassen läuft ohne Rückfrage, nur für dieses Konto und dieses Format. Nicht umfasst: Geld ausgeben (Tarife, Werbung), Kommentare/Nachrichten an Dritte, andere Konten, Löschen von Beiträgen. Rückmeldung an Alex: einmal pro Woche kurz, sonst nur bei Fehlern.

**SPERRE (Alex, 25.12.2026): Nie auf das Carcura-Konto posten.** Die Videos gehören nur auf das extra Konto. Vor jedem Upload Kontonamen über Windsor abfragen und mit dem von Alex genannten Namen vergleichen. Stimmt er nicht genau oder ist er unbekannt: nicht hochladen, Alex fragen.

6. **Hochladen, täglich 20:47 Uhr** (geplante Aufgabe): `python3 posten.py` → Kontoname prüfen → letzte Beiträge lesen (nicht doppelt posten) → Upload → `create_video_post` mit Beschreibung, `thumb_offset`, `is_ai_generated: true` → nachlesen, ob online → `posten.py fertig <ordner> <media_id>` → committen. Nach einem unklaren Fehler erst nachlesen, dann höchstens einmal wiederholen. Fehlt die Datei (Container neu): aus dem Projektordner nicht mit neuer Stimme raten, sondern Alex um die Datei bitten.

## Musik
**Fester Sound für jedes Video (Alex, 25.12.2026: „Erstes Lied“): Reihenmusik** (`kit/reihen-musik.mp3`, 92 BPM, liegt nicht im Repo, Alex hat die Datei). Kein Wechsel. C1 und C2 sind nur Reserve. Die Songs aus den Referenz-Reels („two faced“, „Solace“, „FUNK ZAFIRA“) werden nicht heruntergeladen oder eingebaut: keine Lizenz dafür. Wer sie will, wählt sie beim Posten in Instagram.

## Technik (am 25.12.2026 getestet)
- Windsor: Connector `instagram`, Konto `countthezeros`, ID 17841479802568577. Verbunden, Lesen geht (`media_views`, `media_reach`, `media_reel_avg_watch_time` in Millisekunden, `media_saved`, `media_shares`). Follower je Reel gibt es nicht.
- Upload: `upload_files` (Aktion `upload_video`) liefert einen Link, dann `curl -F 'file=@video.mp4;type=video/mp4' <Link>` ergibt die `video_url` (30 Min. gültig). Damit `create_video_post` mit `caption` und `is_ai_generated: true`. Der Upload-Test lief, das Veröffentlichen selbst ist noch nicht getestet.
- Aufrufwerte direkt nach dem Posten sind verzögert (0 Aufrufe trotz Wiedergabedauer), deshalb erst ab 48 Std. werten.
