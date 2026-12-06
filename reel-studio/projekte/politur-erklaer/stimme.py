"""Sprecher „Kumpel“ (Qwen3-TTS Base, Klon der eigenen entworfenen Stimme), Satz für Satz.
1) <qwen-venv>/bin/python stimme.py erzeugen [fassungen=3] [zeilen]→ kandidaten/<zeile>_<n>.wav
2) <qwen-venv>/bin/python stimme.py waehlen                  → stimme.wav + woerter.json (genau ein Eintrag je Skriptwort)"""
import difflib, json, re, subprocess, sys
from pathlib import Path
import numpy as np

HIER = Path(__file__).resolve().parent
REF = HIER.parent / "keramik-story/ausgabe/stimmproben/ref_kumpel.wav"
KAND = HIER / "kandidaten"
ZEILEN = [z.strip() for z in (HIER / "skript.txt").read_text(encoding="utf-8").splitlines() if z.strip()]
PAUSE = {1: .55, 6: .25, 7: .7, 12: .6, 13: .55}      # Pause nach Zeile (Index ab 0), sonst STANDARD
STANDARD, VORLAUF, SR = .32, .35, 24000


def norm(w):
    return re.sub(r"[^a-zäöüß0-9]", "", w.lower())


def laden(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def schneiden(a):                                   # Stille vorn/hinten weg (Energie), Wortanfänge bleiben ganz
    fr = int(.02 * SR); e = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2)) for i in range(0, len(a) - fr, fr)])
    db = 20 * np.log10(e + 1e-9); an = np.where(db > db.max() - 38)[0]
    s, t = max(0, an[0] * fr - int(.06 * SR)), min(len(a), (an[-1] + 1) * fr + int(.14 * SR))
    return a[s:t]


if sys.argv[1] == "erzeugen":
    import soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    nur = {int(v) for v in sys.argv[3].split(",")} if len(sys.argv) > 3 else None   # nur diese Zeilen (Index ab 0)
    torch.set_num_threads(4); KAND.mkdir(exist_ok=True)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    p = m.create_voice_clone_prompt(ref_audio=str(REF), ref_text=REF.with_suffix(".txt").read_text(encoding="utf-8").strip())
    for k in range(n):
        for i, z in enumerate(ZEILEN):
            ziel = KAND / f"{i:02d}_{k}.wav"
            if ziel.exists() or (nur and i not in nur):
                continue
            torch.manual_seed(100 * k + i)
            w, sr = m.generate_voice_clone(text=z, language="German", voice_clone_prompt=p)
            sf.write(str(ziel), w[0], sr); print(ziel.name, round(len(w[0]) / sr, 1), "s", flush=True)
    print("FERTIG")
else:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    gesamt, woerter, t = [np.zeros(int(VORLAUF * SR), np.float32)], [], VORLAUF
    for i, z in enumerate(ZEILEN):
        soll = [norm(w) for w in z.split() if norm(w)]
        beste = None
        for f in sorted(KAND.glob(f"{i:02d}_*.wav")):
            a = schneiden(laden(f))
            a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
            segs, _ = m.transcribe(a16, language="de", word_timestamps=True, beam_size=5)
            ww = [(norm(x.word), x.start, x.end, x.probability) for s in segs for x in s.words if norm(x.word)]
            sm = difflib.SequenceMatcher(a=soll, b=[w[0] for w in ww], autojunk=False)
            genau = sum(b.size for b in sm.get_matching_blocks()) / max(len(soll), len(ww))
            wert = (round(genau, 2), np.mean([w[3] for w in ww]) if ww else 0)
            print(f.name, wert[0], round(wert[1], 2), round(len(a) / SR, 1), "s |", " ".join(w[0] for w in ww))
            if beste is None or wert > beste[0]:
                beste = (wert, a, ww, sm)
        _, a, ww, sm = beste
        zeit = [None] * len(soll)                    # Skriptwort → Zeit (Treffer direkt, Rest verteilt)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                zeit[blk.a + k] = (ww[blk.b + k][1], ww[blk.b + k][2])
        dauer = len(a) / SR
        k, n = 0, len(soll)
        while k < n:                                 # Lücken gleichmäßig zwischen den Nachbarn verteilen
            if zeit[k] is not None:
                k += 1; continue
            j = k
            while j < n and zeit[j] is None:
                j += 1
            vor = zeit[k - 1][1] if k else 0; nach = zeit[j][0] if j < n else dauer; st = (nach - vor) / (j - k)
            for q in range(k, j):
                zeit[q] = (vor + st * (q - k), vor + st * (q - k + 1))
            k = j
        woerter += [[soll[k], round(t + s, 3), round(t + e, 3)] for k, (s, e) in enumerate(zeit)]
        gesamt.append(a); t += dauer
        p = PAUSE.get(i, STANDARD); gesamt.append(np.zeros(int(p * SR), np.float32)); t += p
    roh = np.concatenate(gesamt)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af",
                    "highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=150:makeup=2",
                    "-ar", "48000", str(HIER / "stimme.wav")], input=roh.tobytes(), check=True)
    json.dump({"dauer": round(t, 2), "woerter": woerter}, open(HIER / "woerter.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("stimme.wav", round(t, 1), "s,", len(woerter), "Wörter")
