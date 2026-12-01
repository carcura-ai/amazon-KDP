# Demo-Tourenplaner (VELUSJET-Demobus)

Interaktive Deutschlandkarte: Kunden-ID + PLZ + Dringlichkeit („Will Demo“ / „Backup – eilt nicht“)
+ Notiz eintragen. Die Seite bündelt die Kunden zu Tourvorschlägen und bewertet jede Tour nach
**Fahrzeit je Demo** (Ziel ≤ 1:30 h). Nach dem Besuch: „Besucht – entfernen“.
Datensparsam: keine Namen, Adressen oder Telefonnummern – die stehen im Kundenprogramm unter der ID.

- `index.html` – die Seite (Leaflet 1.9.4 von cdnjs, Grundkarte ohne Kachel-Server)
- `geo.json` – Grundkarte: Nachbarländer, Bundesländer, Autobahnen, Flüsse, Seen, Städte
- `plz.csv` – `plz;lat;lon;bundesland;ort1|ort2` (10.815 PLZ)
- `build_data.py` – erzeugt beide Dateien neu

## Einfachste Nutzung: eine Datei

`Demo-Tourenplaner.html` (gebaut mit `build_single.py`) enthält Karte, PLZ-Liste und Leaflet.
Doppelklick → läuft im Browser, auch offline. Die Liste liegt im Browser des Geräts;
„Liste als Datei sichern“ / „Liste aus Datei laden“ zum Sichern und Weitergeben.

## Website und gemeinsame Liste

- **Website:** GitHub Pages aus dem Zweig `gh-pages` (nur die drei Dateien dieses Ordners + `.nojekyll`):
  https://carcura-ai.github.io/amazon-KDP/ – einmalig aktivieren unter
  GitHub → Repo → Settings → Pages → „Deploy from a branch“ → `gh-pages` / `(root)` → Save.
- **Gemeinsame Liste:** Google-Tabelle + Apps Script (`google-apps-script.gs`). Die Seite fragt einmal
  je Gerät nach der PIN. Ohne eingetragene `SHEET_URL` speichert die Seite nur auf dem Gerät.
- Als Claude-Artifact geöffnet nutzt dieselbe Seite die Artifact-Datenbank (`kunden/id_<Kunden-ID>`).

### Google-Tabelle einrichten (einmalig, ca. 5 Minuten)

1. Neue Google-Tabelle anlegen, z. B. „Demo-Tourenplaner“.
2. Erweiterungen → Apps Script → Inhalt von `google-apps-script.gs` einfügen.
3. In Zeile `const PIN = 'HIER-EURE-PIN';` eine eigene PIN eintragen (mind. 8 Zeichen) → Speichern.
4. Bereitstellen → Neue Bereitstellung → Typ „Web-App“ → Ausführen als „Ich“ → Zugriff „Jeder“ →
   Bereitstellen → Zugriff erlauben → Web-App-URL (endet auf `/exec`) kopieren.
5. URL in `index.html` bei `const SHEET_URL='';` eintragen und auf `gh-pages` veröffentlichen.

Spätere Änderungen am Skript: Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version „Neu“
(sonst bleibt die alte Version aktiv und die URL ändert sich nicht).

## Annahmen

- Basis: PLZ 57482 Wenden (änderbar unter „Einstellungen“)
- Fahrzeit = Luftlinie × 1,3 ÷ 90 km/h + 15 Min. je Etappe (Bus inkl. Puffer)
- Tour: Stopps höchstens 60 Min. auseinander, in fernen Regionen bis 30 % der Anfahrt
- Tag = 10 h inkl. 1,5 h je Demo; Touren über 2 Tage werden geteilt

## Daten neu erzeugen

```bash
pip install pyshp
python3 build_data.py <Ordner mit entpacktem DE.zip und Natural-Earth-10m-Dateien>
```

Quellen: GeoNames-Postleitzahlen (CC BY 4.0), Natural Earth 10m (gemeinfrei).
