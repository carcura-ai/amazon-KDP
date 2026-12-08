"""Hörproben A (Kumpel, bisherige Stimme) und B (neu entworfener Premium-Sprecher) mit Qwen3-TTS (Apache-2.0)."""
import sys, soundfile as sf, torch
from pathlib import Path
from qwen_tts import Qwen3TTSModel
sys.path.insert(0, str(Path(__file__).parent)); from text import PROBE
H = Path(__file__).parent; P = H / "proben"; P.mkdir(exist_ok=True); torch.set_num_threads(4)
STIMME_B = ("A deep, warm and velvety male voice in his mid thirties, speaking flawless standard German (Hochdeutsch) "
            "from Germany, no dialect, no Austrian or Swiss accent. Premium car-commercial voice-over: calm, confident, "
            "intimate and close to the microphone, rich low tones, a gentle smile, natural pauses, emphasis on key words. "
            "Festive but never cheesy.")
was = sys.argv[1]
if was == "B":
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    for n in range(3):
        torch.manual_seed(11 + n)
        w, sr = m.generate_voice_design(text=PROBE, instruct=STIMME_B, language="German")
        sf.write(str(P / f"B_{n}.wav"), w[0], sr); print("B", n, round(len(w[0]) / sr, 1), flush=True)
else:
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    p = m.create_voice_clone_prompt(ref_audio=str(H / "ref_kumpel.wav"), ref_text=(H / "ref_kumpel.txt").read_text().strip())
    torch.manual_seed(5)
    w, sr = m.generate_voice_clone(text=PROBE, language="German", voice_clone_prompt=p)
    sf.write(str(P / "A_0.wav"), w[0], sr); print("A", round(len(w[0]) / sr, 1), flush=True)
