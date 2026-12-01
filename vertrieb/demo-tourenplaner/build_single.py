"""Baut Demo-Tourenplaner.html: eine einzige Datei mit Karte, PLZ-Liste und Leaflet.
Doppelklick genügt, kein Server und kein Internet nötig (Schrift fällt offline auf Systemschrift zurück).
Aufruf: python3 build_single.py <Pfad zu leaflet.min.js 1.9.4>
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(HERE, "index.html"), encoding="utf-8").read()
leaflet = open(sys.argv[1], encoding="utf-8").read()
geo = open(os.path.join(HERE, "geo.json"), encoding="utf-8").read()
plz = open(os.path.join(HERE, "plz.csv"), encoding="utf-8").read()

safe = lambda t: t.replace("</", "<\\/")
tag = [l for l in html.splitlines() if "leaflet.min.js" in l and "<script" in l]
assert len(tag) == 1
embed = (f"<script>/* Leaflet 1.9.4 – BSD-2-Clause, (c) Volodymyr Agafonkin, CloudMade */\n{safe(leaflet)}</script>\n"
         f"<script>window.EMBED_GEO={safe(geo)};window.EMBED_PLZ={safe(json.dumps(plz, ensure_ascii=False))};</script>")
out = html.replace(tag[0], embed)
path = os.path.join(HERE, "Demo-Tourenplaner.html")
open(path, "w", encoding="utf-8").write(out)
print(path, os.path.getsize(path) // 1024, "KB")
