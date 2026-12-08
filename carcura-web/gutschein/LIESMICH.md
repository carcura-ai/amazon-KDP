# Carcura-Gutschein (PDF für WhatsApp)

```
python3 gutschein.py --fuer "Max" --leistung "Basic Innen & Außen"
python3 gutschein.py --fuer "Lisa" --betrag 150 --von "Tom" --text "Frohe Weihnachten!"
python3 gutschein.py --fuer "Papa" --leistung "Keramikversiegelung" --waschset   # Weihnachts-Aktion bis 31.12.2026
```
- Ausgabe: `ausgabe/Carcura-Gutschein-CC-2026-001.pdf` (+ PNG-Vorschau). Ordner wird nicht committet (Namen).
- Nummern laufen fortlaufend in `nummern.csv` (Nr., Datum, Wert – ohne Namen). `--test` erzeugt ein Muster ohne Nummer.
- Gültigkeit automatisch: 3 Jahre ab Ende des Kaufjahres (§ 195, § 199 BGB).
- Ablauf: Zahlung per Rechnung (Lexware, `tools/lexware.py`) oder vor Ort mit Karte → PDF per WhatsApp schicken → Nummer beim Einlösen abhaken.
- Schriften: Clash Display / Satoshi (Fontshare, ITF Free Font License, siehe LICENSE-*.txt).
