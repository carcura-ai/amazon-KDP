"""Englische Dialogzeilen lokal mit Kokoro erzeugen (0 EUR, offline nach erstem Modell-Download).
Aufruf: python tools/stimmen.py daten/folge01_spare_key.json out/ton
Schreibt je Zeile <id>.wav (24 kHz, mono, Stille an den Rändern abgeschnitten) und zeilen.json mit Dauern."""
import json, sys, pathlib
import numpy as np, soundfile as sf
from kokoro import KPipeline

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
pipe = KPipeline(lang_code="a")
SR = 24000
meta = []
for z in cfg["zeilen"]:
    b = cfg["besetzung"][z["figur"]]
    audio = np.concatenate([a.numpy() if hasattr(a, "numpy") else np.asarray(a)
                            for _, _, a in pipe(z.get("tts", z["text"]), voice=b["voice"], speed=b["speed"])])
    env = np.abs(audio) > 0.01
    i0 = max(0, int(np.argmax(env)) - int(0.03 * SR))
    i1 = min(len(audio), len(audio) - int(np.argmax(env[::-1])) + int(0.06 * SR))
    audio = audio[i0:i1]
    sf.write(out / f"{z['id']}.wav", audio, SR)
    meta.append({**z, "datei": f"{z['id']}.wav", "dauer": round(len(audio) / SR, 3)})
    print(z["id"], round(len(audio) / SR, 2), "s")
json.dump(meta, open(out / "zeilen.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
