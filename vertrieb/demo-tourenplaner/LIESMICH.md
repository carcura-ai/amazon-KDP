# Demo-Tourenplaner (VELUSJET-Demobus)

Interaktive Deutschlandkarte: Kunden-ID + PLZ + Dringlichkeit („Will Demo“ / „Backup – eilt nicht“)
+ Notiz eintragen. Die Seite bündelt die Kunden zu Tourvorschlägen und bewertet jede Tour nach
**Fahrzeit je Demo** (Ziel ≤ 1:30 h). Nach dem Besuch: „Besucht – entfernen“.
Datensparsam: keine Namen, Adressen oder Telefonnummern – die stehen im Kundenprogramm unter der ID.

- `index.html` – Quelle der Seite (Leaflet 1.9.4 von cdnjs, Grundkarte ohne Kachel-Server, keine Google Fonts)
- `geo.json` – Grundkarte: Nachbarländer, Bundesländer, Autobahnen, Flüsse, Seen, Städte
- `plz.csv` – `plz;lat;lon;bundesland;ort1|ort2` (10.815 PLZ)
- `build_data.py` – erzeugt beide Dateien neu

## Einfachste Nutzung: eine Datei

`Demo-Tourenplaner.html` (gebaut mit `build_single.py`) enthält Karte, PLZ-Liste und Leaflet.
Doppelklick → läuft im Browser, auch offline. Die Liste liegt im Browser des Geräts;
„Liste als Datei sichern“ / „Liste aus Datei laden“ zum Sichern und Weitergeben.

## Auf dem Carcura-Server (gemeinsame Liste)

Adresse: **https://app.carcura.info/touren/** – PIN je Gerät einmal eingeben, alle sehen dieselbe Liste
(Abgleich spätestens alle 30 Sekunden).

- `server/server.mjs` – kleiner Node-Server ohne Zusatzpakete: liefert `server/index.html` aus und speichert
  die Liste in `/opt/touren-daten/liste/kunden.json`. Zugriff nur mit PIN, 10 Fehlversuche je IP → 15 Min. Sperre.
- `server/docker-compose.yml` – Container `touren` im Netz des Managers (`deploy_default`).
- `server/touren-einrichten.sh` – einrichten/aktualisieren, trägt `handle_path /touren/*` im gemeinsamen
  Caddy (`carcura-assistent/deploy/gemeinsam/Caddyfile`) ein und lädt Caddy neu.

Einrichten oder aktualisieren (auf dem Server als root, eine Zeile):

```bash
curl -fsSL https://raw.githubusercontent.com/carcura-ai/amazon-KDP/claude/modest-curie-5ms2t7/vertrieb/demo-tourenplaner/server/touren-einrichten.sh -o /root/touren-einrichten.sh && bash /root/touren-einrichten.sh
```

PIN ändern: `/opt/touren-daten/pin.env` bearbeiten, Skript erneut ausführen.
Nach jeder Änderung an `index.html`: `python3 build_single.py <leaflet.min.js>` baut beide Einzeldateien neu.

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
