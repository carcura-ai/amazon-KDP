"""Erzeugt geo.json (Grundkarte) und plz.json (PLZ -> Ort + Koordinaten).

Quellen (im Ordner DL, siehe LIESMICH.md):
- GeoNames Postleitzahlen DE (CC BY 4.0): https://download.geonames.org/export/zip/DE.zip
- Natural Earth 10m (gemeinfrei): admin_0_countries, admin_1_states_provinces,
  roads, rivers_lake_centerlines, lakes
Aufruf: python3 build_data.py <DL-Ordner>
"""
import json, sys, os, collections
import shapefile  # pip install pyshp

DL = sys.argv[1]
OUT = os.path.dirname(os.path.abspath(__file__))
BB = (4.6, 46.6, 16.4, 55.6)  # lon_min, lat_min, lon_max, lat_max
CLIP = (-8, 40, 32, 61)  # Rahmen fuer Nachbarlaender (groesser als der sichtbare Bereich)


def dp(pts, tol):
    """Douglas-Peucker-Vereinfachung."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        L = (dx * dx + dy * dy) or 1e-12
        best, idx = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
            qx, qy = ax + t * dx - px, ay + t * dy - py
            d = qx * qx + qy * qy
            if d > best:
                best, idx = d, i
        if best > tol * tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def r3(pts):
    out = []
    for x, y in pts:
        p = [round(x, 3), round(y, 3)]
        if not out or out[-1] != p:
            out.append(p)
    return out


def inbb(b, m=0):
    return not (b[2] < BB[0] - m or b[0] > BB[2] + m or b[3] < BB[1] - m or b[1] > BB[3] + m)


def parts(shape):
    idx = list(shape.parts) + [len(shape.points)]
    return [shape.points[idx[i]:idx[i + 1]] for i in range(len(idx) - 1)]


def polys(path, flt, tol, minpts=4):
    feats = []
    r = shapefile.Reader(path)
    for sr in r.iterShapeRecords():
        rec = sr.record.as_dict()
        b = sr.shape.bbox
        if not flt(rec) or b[2] < CLIP[0] or b[0] > CLIP[2] or b[3] < CLIP[1] or b[1] > CLIP[3]:
            continue
        rings = [r3(dp(clip(p), tol)) for p in parts(sr.shape)]
        rings = [x for x in rings if len(x) >= minpts]
        if rings:
            feats.append({"type": "Feature", "properties": {},
                          "geometry": {"type": "MultiPolygon", "coordinates": [[x] for x in rings]}})
    return feats


def clip(pts):
    """Sutherland-Hodgman: Polygon auf den Kartenrahmen (+1 Grad) zuschneiden."""
    x0, y0, x1, y1 = CLIP
    edges = [(lambda p: p[0] >= x0, lambda a, b: (x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0]))),
             (lambda p: p[0] <= x1, lambda a, b: (x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0]))),
             (lambda p: p[1] >= y0, lambda a, b: (a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0)),
             (lambda p: p[1] <= y1, lambda a, b: (a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1))]
    out = list(pts)
    for inside, cut in edges:
        if not out:
            break
        src, out = out, []
        for i, cur in enumerate(src):
            prev = src[i - 1]
            if inside(cur):
                if not inside(prev):
                    out.append(cut(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(cut(prev, cur))
    return out


def lines(path, flt, tol):
    coords = []
    r = shapefile.Reader(path)
    for sr in r.iterShapeRecords():
        if not inbb(sr.shape.bbox) or not flt(sr.record.as_dict()):
            continue
        for p in parts(sr.shape):
            q = r3(dp(p, tol))
            if len(q) >= 2:
                coords.append(q)
    return {"type": "Feature", "properties": {}, "geometry": {"type": "MultiLineString", "coordinates": coords}}


ne = lambda n: os.path.join(DL, n, n)
countries = polys(ne("ne_10m_admin_0_countries"), lambda r: r["ADM0_A3"] != "DEU", 0.03)
germany = polys(ne("ne_10m_admin_0_countries"), lambda r: r["ADM0_A3"] == "DEU", 0.006)
states = polys(ne("ne_10m_admin_1_states_provinces"), lambda r: r["adm0_a3"] == "DEU", 0.008)
lakes = polys(ne("ne_10m_lakes"), lambda r: True, 0.01)
hw = lines(ne("ne_10m_roads"), lambda r: r["type"] == "Major Highway", 0.006)
hw2 = lines(ne("ne_10m_roads"), lambda r: r["type"] == "Secondary Highway", 0.008)
rivers = lines(ne("ne_10m_rivers_lake_centerlines"), lambda r: (r.get("scalerank") or 99) <= 7, 0.01)

# Postleitzahlen
plz = collections.defaultdict(list)
places = collections.defaultdict(list)
for line in open(os.path.join(DL, "DE", "DE.txt"), encoding="utf-8"):
    f = line.rstrip("\n").split("\t")
    code, ort, land, lat, lon = f[1], f[2], f[4], float(f[9]), float(f[10])
    w = ort.split(" ")
    if len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]:
        ort = " ".join(w[:len(w) // 2])  # GeoNames-Doppelung „Goslar Goslar“ → „Goslar“
    e = [ort, round(lat, 3), round(lon, 3), land]
    if all(x[0] != ort for x in plz[code]):
        plz[code].append(e)
    places[ort].append((lat, lon))

# Staedte fuer die Beschriftung (Rang 1 = immer sichtbar, 2 = ab Zoom 7, 3 = ab Zoom 8)
CITIES = {1: "Berlin Hamburg München Köln Frankfurt am Main Stuttgart Düsseldorf Leipzig Dresden Hannover Nürnberg Bremen",
          2: "Dortmund Essen Münster Bielefeld Kassel Erfurt Magdeburg Rostock Kiel Freiburg im Breisgau Karlsruhe Mannheim Saarbrücken Koblenz Würzburg Regensburg Augsburg Ulm Passau Osnabrück Braunschweig Göttingen Chemnitz Aachen Trier Siegen Bonn Mainz Wiesbaden Lübeck Schwerin Potsdam Cottbus Oldenburg Flensburg Ingolstadt Fulda",
          3: "Paderborn Hamm Wuppertal Duisburg Gießen Marburg Olpe Wenden Limburg an der Lahn Bad Kreuznach Kaiserslautern Heidelberg Heilbronn Pforzheim Konstanz Kempten Rosenheim Bamberg Bayreuth Hof Jena Gera Zwickau Halle Dessau Wolfsburg Celle Lüneburg Hildesheim Detmold Gütersloh Krefeld Mönchengladbach Neuwied Altenkirchen Gummersbach Lüdenscheid Arnsberg Meschede Wetzlar Darmstadt Landshut Straubing Lindau (Bodensee) Stralsund Neubrandenburg Greifswald Görlitz Bautzen Plauen Suhl Coburg Schweinfurt Aschaffenburg Hanau Offenburg Villingen-Schwenningen Ravensburg Memmingen Erlangen Amberg Weiden Emden Wilhelmshaven Cuxhaven Stade Bremerhaven Husum Neumünster Uelzen Stendal Salzgitter Goslar Nordhausen Eisenach Bad Hersfeld Frankfurt (Oder)"}
MULTI = {"Bad Kreuznach", "Bad Hersfeld", "Frankfurt am Main", "Frankfurt (Oder)", "Freiburg im Breisgau", "Limburg an der Lahn", "Kempten", "Halle", "Lindau (Bodensee)", "Weiden"}
cities = []
for rank, s in CITIES.items():
    names, cur = [], s
    for m in sorted(MULTI, key=len, reverse=True):
        if m in cur:
            names.append(m); cur = cur.replace(m, " ")
    names += cur.split()
    for n in names:
        pts = places.get(n)
        if not pts:
            print("fehlt:", n); continue
        lat = sorted(p[0] for p in pts)[len(pts) // 2]; lon = sorted(p[1] for p in pts)[len(pts) // 2]
        short = {"Frankfurt am Main": "Frankfurt", "Freiburg im Breisgau": "Freiburg", "Limburg an der Lahn": "Limburg",
                 "Kempten": "Kempten", "Halle": "Halle", "Lindau (Bodensee)": "Lindau",
                 "Weiden": "Weiden", "Frankfurt (Oder)": "Frankfurt (Oder)"}.get(n, n)
        cities.append([short, round(lat, 3), round(lon, 3), rank])

fc = lambda f: {"type": "FeatureCollection", "features": f}
geo = {"countries": fc(countries), "germany": fc(germany), "states": fc(states), "lakes": fc(lakes),
       "hw": hw, "hw2": hw2, "rivers": rivers, "cities": cities}
json.dump(geo, open(os.path.join(OUT, "geo.json"), "w"), ensure_ascii=False, separators=(",", ":"))
# plz.csv: plz;lat;lon;bundesland;ort1|ort2|...  (Koordinate = Mittel der Orte)
with open(os.path.join(OUT, "plz.csv"), "w", encoding="utf-8") as fh:
    for code in sorted(plz):
        e = plz[code]
        lat = sum(x[1] for x in e) / len(e); lon = sum(x[2] for x in e) / len(e)
        fh.write(f"{code};{lat:.3f};{lon:.3f};{e[0][3]};{'|'.join(x[0] for x in e)}\n")
for f in ("geo.json", "plz.csv"):
    print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "KB")
print("PLZ:", len(plz), "Städte:", len(cities), "Autobahn-Linien:", len(hw["geometry"]["coordinates"]))
