"""Stimme 2 („Premium“, von Alex gewählt 08.12.2026): Qwen3-TTS Base (Apache-2.0) klont die per Beschreibung entworfene Probe B_2
(eigene KI-Stimme, kein Klon einer echten Person). Jeder Satz mehrfach, die deutlichste Fassung gewinnt.
1) <qwen-venv>/bin/python stimme.py erzeugen [fassungen]   2) python3 stimme.py waehlen
"""
import difflib, json, os, re, subprocess, sys
from pathlib import Path
H = Path(__file__).resolve().parent; REF = os.environ.get("REF", "premium"); KAND = H / ("kand" if REF == "premium" else f"kand_{REF}"); sys.path.insert(0, str(H)); from text import SAETZE
def norm(w): return re.sub(r"[^a-zäöüß0-9]", "", w.lower())
GLEICH = {"carcura": "karkura", "kakura": "karkura", "karkora": "karkura", "richy": "richi", "ritschi": "richi", "richie": "richi",
          "lastminute": "last minute", "neunundsechzig": "69", "pdf": "pdf", "pede": "pdf"}
def woerter(s):
    s = s.lower().replace("last-minute", "last minute").replace("lastminute", "last minute").replace("pe de eff", "pdf").replace("p.d.f.", "pdf")
    out = []
    for w in s.split():
        n = norm(w); n = GLEICH.get(n, n)
        out += n.split()
    return [w for w in out if w]
def erzeugen(n):
    import soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(4); KAND.mkdir(exist_ok=True)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    p = m.create_voice_clone_prompt(ref_audio=str(H / f"ref_{REF}.wav"), ref_text=(H / f"ref_{REF}.txt").read_text().strip())
    for k in range(n):
        for i, (sprech, _) in enumerate(SAETZE):
            z = KAND / f"{i}_{k}.wav"
            if z.exists() or (os.environ.get("NUR") and str(i) not in os.environ["NUR"].split(",")): continue
            torch.manual_seed(100 * k + 7 * i + 3)
            w, sr = m.generate_voice_clone(text=sprech, language="German", voice_clone_prompt=p)
            sf.write(str(z), w[0], sr); print("Satz", i, "Fassung", k, round(len(w[0]) / sr, 2), "s", flush=True)
    print("FERTIG", flush=True)
def waehlen():
    import numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel("mobiuslabsgmbh/faster-whisper-large-v3-turbo", device="cpu", compute_type="int8")
    plan = []
    for i, (_, soll) in enumerate(SAETZE):
        best = None
        for f in sorted(KAND.glob(f"{i}_*.wav")):
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
            a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
            segs, _ = m.transcribe(a, language="de", word_timestamps=True, beam_size=5, initial_prompt="Carcura, Alex und Richy, Walterschen, WhatsApp, PDF")
            erk = [(w.word.strip(), w.start, w.end, w.probability) for s in segs for w in s.words if norm(w.word)]
            gut = difflib.SequenceMatcher(a=woerter(soll), b=woerter(" ".join(w for w, *_ in erk)), autojunk=False).ratio()
            sicher = float(np.mean([p for *_, p in erk])) if erk else 0
            dauer = len(a) / 16000
            print(i, f.name, f"genau {gut:.3f} sicher {sicher:.3f} {dauer:.2f}s |", " ".join(w for w, *_ in erk), flush=True)
            import librosa  # Tonhöhe: zu hohe, aufgeregte Fassungen abwerten (Nutzer: natürlich, nicht schrill)
            f0, vo, _ = librosa.pyin(a, fmin=60, fmax=400, sr=16000); f0 = f0[vo]
            med, p90 = (np.percentile(f0, [50, 90]) if len(f0) else (0, 0))
            score = gut + 0.3 * sicher - 0.01 * max(0, med - 165) - 0.005 * max(0, p90 - 260)
            print("   Tonhöhe", round(med), round(p90), "Wertung", round(score, 3), flush=True)
            if best is None or score > best[0]: best = (score, f, erk, gut, sicher)
        _, f, erk, gut, sicher = best
        out = H / f"s_{i}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.06",
                        "-ar", "48000", "-ac", "1", str(out)], check=True)
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout)
        off = erk[0][1] if erk else 0
        plan.append({"i": i, "datei": out.name, "quelle": f.name, "dauer": round(d, 3), "genau": round(gut, 3), "sicher": round(sicher, 3),
                     "woerter": [[w, round(max(0, s - off), 3), round(max(0, e - off), 3)] for w, s, e, _ in erk]})
    (H / "zeitplan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding="utf-8")
    print("GEWAEHLT", [(p["quelle"], p["genau"], p["dauer"]) for p in plan])
if __name__ == "__main__":
    erzeugen(int(sys.argv[2]) if len(sys.argv) > 2 else 4) if sys.argv[1] == "erzeugen" else waehlen()
