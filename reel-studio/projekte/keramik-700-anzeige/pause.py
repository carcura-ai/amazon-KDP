"""Stille-Moment (Regel aus Referenz DhBYLz3oBG6: „eine Stelle bekommt Stille“): 0,5 s Pause nach „Bauteil.“ vor „Mit Keramik“.
Aufruf: python3 pause.py → ausgabe/stimme_final.wav + stimme_final.woerter.json"""
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile

AUS = Path(__file__).resolve().parent / "ausgabe"
AB, LAENGE = 18.50, 0.50
sr, a = wavfile.read(AUS / "stimme.wav")
k = int(AB * sr)
a = np.concatenate([a[:k], np.zeros((int(LAENGE * sr),) + a.shape[1:], a.dtype), a[k:]])
wavfile.write(AUS / "stimme_final.wav", sr, a)
w = json.load(open(AUS / "stimme.woerter.json", encoding="utf-8"))
for x in w:
    if x["von"] >= AB:
        x["von"] += LAENGE; x["bis"] += LAENGE
json.dump(w, open(AUS / "stimme_final.woerter.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(a) / sr, "s")
