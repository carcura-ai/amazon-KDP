"""Leises UNLOOPD-Lounge-Stueck lokal erzeugen (E-Piano, gezupfter Bass, Besen) – 0 EUR, eigene Komposition.
Standalone: python tools/musik.py <ausgabe.wav> [sekunden]   (braucht fluidsynth + GM-Soundfont)
Als Modul: erzeuge(sekunden, sr) -> numpy-Array (nutzt fertige Datei bestand/UNLOOPD_Lounge_lokal.ogg, falls vorhanden)."""
import os, sys, struct, subprocess, tempfile, shutil
HIER = os.path.dirname(os.path.abspath(__file__))
FERTIG = os.path.join(HIER, "..", "..", "bestand", "UNLOOPD_Lounge_lokal.ogg")
BPM = 78
# ii-V-I-vi in D-Dur, weiche Voicings (MIDI-Noten)
AKKORDE = [([52, 55, 59, 62, 66], 40),   # Em9
           ([55, 59, 61, 64, 66], 45),   # A13
           ([54, 57, 61, 64, 69], 38),   # Dmaj9
           ([50, 54, 57, 61, 64], 47)]   # Bm9

def _var(n):
    b = [n & 0x7F]; n >>= 7
    while n: b.insert(0, (n & 0x7F) | 0x80); n >>= 7
    return bytes(b)

def midi(sekunden):
    tpq = 480; ev = []          # (tick, bytes)
    takt = 4 * tpq; takte = int(sekunden * BPM / 60 / 4) + 2
    ev += [(0, bytes([0xC0, 4])), (0, bytes([0xC1, 32])), (0, bytes([0xB0, 7, 92])), (0, bytes([0xB1, 7, 100])),
           (0, bytes([0xB0, 91, 70])), (0, bytes([0xB1, 91, 30])), (0, bytes([0xB9, 7, 70])), (0, bytes([0xB9, 91, 50]))]
    for t in range(takte):
        noten, bass = AKKORDE[t % 4]; s = t * takt
        for k, n in enumerate(noten):                      # Akkord leicht gebrochen, Antizipation auf "4und"
            ev.append((s + k * 18, bytes([0x90, n, 46 - k * 2]))); ev.append((s + 2 * tpq - 40, bytes([0x80, n, 0])))
            ev.append((s + int(3.5 * tpq) + k * 12, bytes([0x90, n, 38 - k * 2]))); ev.append((s + takt - 30, bytes([0x80, n, 0])))
        for b, (pos, n) in enumerate(((0, bass), (2 * tpq, bass + 7), (3 * tpq, bass + 5), (int(3.5 * tpq), bass + 6))):
            ev.append((s + pos, bytes([0x91, n, 78 if b == 0 else 62]))); ev.append((s + pos + 400, bytes([0x81, n, 0])))
        for q in range(4):                                  # Besen: Snare leise auf 2/4, Hi-Hat im Swing
            for p, vel in ((0, 34), (320, 22)):
                ev.append((s + q * tpq + p, bytes([0x99, 42, vel]))); ev.append((s + q * tpq + p + 60, bytes([0x89, 42, 0])))
            if q in (1, 3): ev.append((s + q * tpq, bytes([0x99, 38, 26]))); ev.append((s + q * tpq + 90, bytes([0x89, 38, 0])))
    ev.sort(key=lambda e: e[0])
    trk = b""; last = 0
    trk += _var(0) + bytes([0xFF, 0x51, 0x03]) + struct.pack(">I", int(60e6 / BPM))[1:]
    for tick, b in ev: trk += _var(tick - last) + b; last = tick
    trk += _var(0) + bytes([0xFF, 0x2F, 0x00])
    return b"MThd" + struct.pack(">IHHH", 6, 0, 1, tpq) + b"MTrk" + struct.pack(">I", len(trk)) + trk

def soundfont():
    for p in ("/usr/share/sounds/sf2/FluidR3_GM.sf2", "/usr/share/soundfonts/FluidR3_GM.sf2",
              os.path.join(HIER, "FluidR3_GM.sf2")):
        if os.path.exists(p): return p
    raise SystemExit("GM-Soundfont fehlt")

def render(ziel, sekunden):
    mid = tempfile.mktemp(suffix=".mid"); open(mid, "wb").write(midi(sekunden))
    subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", "48000", "-F", ziel, soundfont(), mid], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.remove(mid)

def erzeuge(sekunden, sr):
    import numpy as np, soundfile as sf
    q = FERTIG if os.path.exists(FERTIG) else None
    tmp = tempfile.mktemp(suffix=".wav")
    if q is None:
        roh = tempfile.mktemp(suffix=".wav"); render(roh, sekunden); q = roh
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", q, "-ac", "1", "-ar", str(sr), tmp], check=True)
    a, _ = sf.read(tmp); os.remove(tmp); return a

if __name__ == "__main__":
    ziel = sys.argv[1]; sek = float(sys.argv[2]) if len(sys.argv) > 2 else 40
    roh = tempfile.mktemp(suffix=".wav"); render(roh, sek)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", roh, "-af", "afade=t=out:st=%.1f:d=2" % (sek - 2),
                    "-c:a", "libvorbis", "-q:a", "5", ziel], check=True)
    print("Musik:", ziel)
