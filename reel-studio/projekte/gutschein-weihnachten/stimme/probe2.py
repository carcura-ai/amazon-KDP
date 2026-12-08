"""Hörproben mit deutscher Muttersprachler-Vorlage (Thorsten-Voice, CC0): Q = Qwen3-TTS Base, C = Chatterbox Multilingual.
  <qwen-venv>/bin/python probe2.py Q    |    <cbox-venv>/bin/python probe2.py C"""
import sys
from pathlib import Path
H = Path(__file__).parent; P = H / "proben2"; P.mkdir(exist_ok=True)
TEXT = "Noch kein Geschenk für ihn? Schenk ihm Glanz. Einen Gutschein von Karkura, ab neunundsechzig Euro. Auch last minute, als PDF per WhatsApp."
REF, REFTXT = str(H / "ref_thorsten.wav"), (H / "ref_thorsten.txt").read_text().strip()
if sys.argv[1] == "Q":
    import soundfile as sf, torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(4)
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    p = m.create_voice_clone_prompt(ref_audio=REF, ref_text=REFTXT)
    for n in range(2):
        torch.manual_seed(21 + n); w, sr = m.generate_voice_clone(text=TEXT, language="German", voice_clone_prompt=p)
        sf.write(str(P / f"Q_{n}.wav"), w[0], sr); print("Q", n, flush=True)
else:
    import torch, torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for n, (ex, cfg) in enumerate([(0.5, 0.5), (0.4, 0.3), (0.6, 0.5)]):
        torch.manual_seed(5 + n); w = m.generate(TEXT, language_id="de", audio_prompt_path=REF, exaggeration=ex, cfg_weight=cfg)
        torchaudio.save(str(P / f"C_{n}.wav"), w, m.sr); print("C", n, flush=True)
