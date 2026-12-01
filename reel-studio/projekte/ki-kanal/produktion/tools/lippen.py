"""Rhubarb Lip Sync je Dialogzeile -> <id>.rhubarb.json (Mundformen A-H, X mit Zeiten).
Aufruf: python tools/lippen.py out/ton [pfad/zu/rhubarb(.exe)]"""
import json, sys, subprocess, pathlib, shutil, os
ton = pathlib.Path(sys.argv[1])
rh = sys.argv[2] if len(sys.argv) > 2 else (shutil.which("rhubarb") or os.environ.get("RHUBARB", "rhubarb"))
for z in json.load(open(ton / "zeilen.json", encoding="utf-8")):
    wav16 = ton / f"{z['id']}_16k.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ton / z["datei"]), "-ac", "1", "-ar", "16000",
                    "-sample_fmt", "s16", str(wav16)], check=True)
    txt = ton / f"{z['id']}.txt"; txt.write_text(z.get("tts", z["text"]), encoding="utf-8")
    out = ton / f"{z['id']}.rhubarb.json"
    subprocess.run([rh, "-q", "-f", "json", "--extendedShapes", "GHX", "-d", str(txt), "-o", str(out), str(wav16)], check=True)
    cues = json.load(open(out))["mouthCues"]
    print(z["id"], " ".join(f"{c['value']}@{c['start']:.2f}" for c in cues))
