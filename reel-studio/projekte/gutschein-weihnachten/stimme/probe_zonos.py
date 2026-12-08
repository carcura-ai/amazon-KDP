"""Hörprobe Z: Zonos v0.1 (Zyphra, Apache-2.0), Stimme aus der deutschen Vorlage (Thorsten-Voice, CC0)."""
import torch, soundfile as sf
from pathlib import Path
from zonos.model import Zonos
from zonos.conditioning import make_cond_dict
H = Path(__file__).parent; P = H / "proben2"; P.mkdir(exist_ok=True); torch.set_num_threads(4)
TEXT = "Noch kein Geschenk für ihn? Schenk ihm Glanz. Einen Gutschein von Karkura, ab neunundsechzig Euro. Auch last minute, als PDF per WhatsApp."
m = Zonos.from_pretrained("Zyphra/Zonos-v0.1-transformer", device="cpu")
a, sr = sf.read(str(H / "ref_thorsten.wav"), dtype="float32"); w = torch.from_numpy(a).unsqueeze(0); spk = m.make_speaker_embedding(w, sr)
for n in range(2):
    torch.manual_seed(31 + n)
    c = m.prepare_conditioning(make_cond_dict(text=TEXT, speaker=spk, language="de", speaking_rate=13.0 + n))
    codes = m.generate(c)
    out = m.autoencoder.decode(codes).cpu()
    sf.write(str(P / f"Z_{n}.wav"), out[0].squeeze(0).numpy(), m.autoencoder.sampling_rate); print("Z", n, flush=True)
