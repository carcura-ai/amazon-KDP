"""Baut zwei Einzeldateien aus index.html (Leaflet, Karte und PLZ-Liste eingebettet):
- Demo-Tourenplaner.html    Doppelklick, Liste bleibt im Browser des Geräts
- server/index.html         für den eigenen Server, gemeinsame Liste über /api mit PIN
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
single = html.replace(tag[0], embed)
assert "const API_URL='';" in single

for path, text in ((os.path.join(HERE, "Demo-Tourenplaner.html"), single),
                   (os.path.join(HERE, "server", "index.html"), single.replace("const API_URL='';", "const API_URL='api';"))):
    open(path, "w", encoding="utf-8").write(text)
    print(path, os.path.getsize(path) // 1024, "KB")
