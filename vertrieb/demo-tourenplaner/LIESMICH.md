# Demo-Tourenplaner (VELUSJET-Demobus)

Interaktive Deutschlandkarte: Kunden-ID + PLZ + Dringlichkeit („Will Demo“ / „Backup – eilt nicht“)
+ Notiz eintragen. Die Seite bündelt die Kunden zu Tourvorschlägen und bewertet jede Tour nach
**Fahrzeit je Demo** (Ziel ≤ 1:30 h). Nach dem Besuch: „Besucht – entfernen“.
Datensparsam: keine Namen, Adressen oder Telefonnummern – die stehen im Kundenprogramm unter der ID.

- `index.html` – die Seite (Leaflet 1.9.4 von cdnjs, Grundkarte ohne Kachel-Server)
- `geo.json` – Grundkarte: Nachbarländer, Bundesländer, Autobahnen, Flüsse, Seen, Städte
- `plz.csv` – `plz;lat;lon;bundesland;ort1|ort2` (10.815 PLZ)
- `build_data.py` – erzeugt beide Dateien neu

Veröffentlicht als privates Claude-Artifact mit gemeinsamer Datenbank
(`kunden/id_<Kunden-ID>`: kid, plz, ort, bl, lat, lon, art, notiz, erstellt; `einstellungen/plan`). Ohne Claude läuft die Seite lokal im Browser
und speichert nur auf dem Gerät.

## Annahmen

- Basis: PLZ 57482 Wenden (änderbar unter „Basis und Annahmen“)
- Fahrzeit = Luftlinie × 1,3 ÷ 90 km/h + 15 Min. je Etappe (Bus inkl. Puffer)
- Tour: Stopps höchstens 60 Min. auseinander, in fernen Regionen bis 30 % der Anfahrt
- Tag = 10 h inkl. 1,5 h je Demo; Touren über 2 Tage werden geteilt

## Daten neu erzeugen

```bash
pip install pyshp
python3 build_data.py <Ordner mit entpacktem DE.zip und Natural-Earth-10m-Dateien>
```

Quellen: GeoNames-Postleitzahlen (CC BY 4.0), Natural Earth 10m (gemeinfrei).
