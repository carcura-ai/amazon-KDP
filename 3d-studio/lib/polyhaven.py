"""Poly Haven (CC0) Assets laden: Modelle (glTF), Texturen (jpg), HDRIs (hdr).
Aufruf: python3 -I polyhaven.py <zielordner> model:old_tyre tex:concrete_floor_worn_001 hdri:abandoned_garage [--res 1k]"""
import json, os, sys, urllib.request

API = "https://api.polyhaven.com/files/"

UA = {"User-Agent": "carcura-3d-studio/1.0"}

def oeffne(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA))

def hole(url, ziel):
    if os.path.exists(ziel):
        return
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    with oeffne(url) as r, open(ziel, "wb") as f:
        f.write(r.read())

def lade(ziel, art, name, res):
    d = json.load(oeffne(API + name))
    if art == "model":
        g = d["gltf"][res]["gltf"]
        hole(g["url"], f"{ziel}/{name}/{name}.gltf")
        for pfad, f in g["include"].items():
            hole(f["url"], f"{ziel}/{name}/{pfad}")
    elif art == "tex":
        for karte in ("Diffuse", "nor_gl", "Rough", "AO", "arm"):
            if karte in d and res in d[karte]:
                f = d[karte][res].get("jpg") or d[karte][res].get("png")
                hole(f["url"], f"{ziel}/{name}/{name}_{karte}.jpg")
    elif art == "hdri":
        hole(d["hdri"][res]["hdr"]["url"], f"{ziel}/{name}.hdr")
    print("ok", art, name)

if __name__ == "__main__":
    args = sys.argv[1:]
    res = "1k"
    if "--res" in args:
        i = args.index("--res"); res = args[i + 1]; del args[i:i + 2]
    ziel = args[0]
    for a in args[1:]:
        art, name = a.split(":")
        lade(ziel, art, name, res)
