#!/usr/bin/env python3
"""Carcura-Voiceover mit der festen Stimme (ElevenLabs, „Alexander – Deep TV Narrator“).
  stimme.py "<text>" <ziel.mp3> [--modell eleven_v4|eleven_multilingual_v2] [--tempo 1.0]
  stimme.py --datei text.txt <ziel.mp3> ...
  stimme.py --kontingent                      verbrauchte / freie Zeichen
Schreibt neben <ziel.mp3> eine <ziel>.woerter.json (Wort-Zeitstempel für Untertitel).
Schlüssel: kommt als Umgebungs-Geheimnis über den Proxy (Header xi-api-key), nie in Dateien.
"""
import base64, json, pathlib, sys, urllib.request

STIMME = json.loads((pathlib.Path(__file__).parent.parent / "reel-studio/brand/stimme.json").read_text())
API = "https://api.elevenlabs.io/v1"
KOPF = {"xi-api-key": "proxy", "Content-Type": "application/json"}  # Platzhalter; der Proxy setzt den echten Schlüssel


def anfrage(pfad, daten=None):
    req = urllib.request.Request(API + pfad, data=json.dumps(daten).encode() if daten else None, headers=KOPF)
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def kontingent():
    s = anfrage("/user/subscription")
    print(f"{s['tier']}: {s['character_count']} / {s['character_limit']} Zeichen verbraucht")


def vertonen(text, ziel, modell, tempo):
    einst = dict(STIMME["einstellungen"])
    if tempo:
        einst["speed"] = tempo
    d = anfrage(f"/text-to-speech/{STIMME['voice_id']}/with-timestamps?output_format={STIMME['format']}",
                {"text": text, "model_id": modell, "language_code": "de", "voice_settings": einst})
    ziel = pathlib.Path(ziel)
    ziel.write_bytes(base64.b64decode(d["audio_base64"]))
    a = d["alignment"]
    woerter, w, start = [], "", None
    for z, t0, t1 in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if z.isspace():
            if w:
                woerter.append({"wort": w, "von": start, "bis": ende})
            w, start = "", None
            continue
        if not w:
            start = t0
        w, ende = w + z, t1
    if w:
        woerter.append({"wort": w, "von": start, "bis": ende})
    ziel.with_suffix(".woerter.json").write_text(json.dumps(woerter, ensure_ascii=False, indent=1))
    print(f"{ziel} ({len(text)} Zeichen, {woerter[-1]['bis']:.1f} s, {len(woerter)} Wörter)")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        sys.exit(__doc__)
    if a[0] == "--kontingent":
        kontingent(); sys.exit()
    modell = a[a.index("--modell") + 1] if "--modell" in a else STIMME["modell"]
    tempo = float(a[a.index("--tempo") + 1]) if "--tempo" in a else None
    if a[0] == "--datei":
        text, ziel = pathlib.Path(a[1]).read_text().strip(), a[2]
    else:
        text, ziel = a[0], a[1]
    vertonen(text, ziel, modell, tempo)
