"""Lippen-Synchronpruefung: Mundoeffnung (aus der Blender-Datei) gegen Tonhuellkurve der Dialogspur je Figur.
Findet den Versatz per Kreuzkorrelation; Gegenprobe mit kuenstlich um +0,5 s verzoegerter Spur.
Aufruf: blender -b <datei.blend> --python tools/lippen_check.py -- <mix.wav-Pfad ohne Endung>"""
import bpy, sys, json, numpy as np, subprocess, tempfile, os
basis = sys.argv[sys.argv.index("--") + 1]
sc = bpy.context.scene; fps = sc.render.fps; n = sc.frame_end
def mund(name):
    o = bpy.data.objects[f"{name}_mund"]; b = None; v = []
    for f in range(1, n + 1):
        sc.frame_set(f); v.append(o.scale.z)
    v = np.array(v); return v - v.min()
def huelle(wav):
    tmp = tempfile.mktemp(suffix=".raw")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "4800", "-f", "f32le", tmp], check=True)
    a = np.fromfile(tmp, dtype=np.float32); os.remove(tmp)
    k = 4800 // fps; m = len(a) // k
    return np.sqrt((a[: m * k].reshape(m, k) ** 2).mean(1))[:n]
def versatz(m, h, max_f=24):
    m = (m - m.mean()) / (m.std() + 1e-9); h = (h - h.mean()) / (h.std() + 1e-9)
    best = max(range(-max_f, max_f + 1), key=lambda L: np.dot(m[max(0, -L): len(m) - max(0, L)], h[max(0, L): len(h) - max(0, -L)]))
    return best
erg = {}
for fig in ("glitch", "dad"):
    m = mund(fig); h = huelle(f"{basis}_{fig}.wav"); h = np.pad(h, (0, max(0, len(m) - len(h))))[: len(m)]
    v0 = versatz(m, h); h_spaet = np.concatenate([np.zeros(12), h[:-12]])
    v1 = versatz(m, h_spaet)
    # stummer Zuhoerer: Mundbewegung waehrend der Sprechfenster der anderen Figur
    andere = huelle(f"{basis}_{'dad' if fig == 'glitch' else 'glitch'}.wav"); andere = np.pad(andere, (0, max(0, len(m) - len(andere))))[: len(m)]
    still = float(np.ptp(m[andere > 0.02])) if (andere > 0.02).any() else 0.0
    erg[fig] = {"versatz_frames": int(v0), "gegenprobe_+0.5s_frames": int(v1), "mund_bewegung_waehrend_partner_spricht": round(still, 4)}
print("LIPPEN", json.dumps(erg))
