"""Hörprobe C: Chatterbox Multilingual (Resemble AI, MIT) – Stimme von Probe B, natürlichere Betonung."""
import sys, torch, torchaudio
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); from text import PROBE
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
H = Path(__file__).parent; P = H / "proben"; ref = sys.argv[1]
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for n, (ex, cfg) in enumerate([(0.5, 0.5), (0.65, 0.4)]):
    torch.manual_seed(3 + n)
    w = m.generate(PROBE, language_id="de", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg)
    torchaudio.save(str(P / f"C_{n}.wav"), w, m.sr); print("C", n, round(w.shape[-1] / m.sr, 1), flush=True)
