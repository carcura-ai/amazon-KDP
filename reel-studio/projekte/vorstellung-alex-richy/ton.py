"""Ton für das Vorstellungsvideo „Alex & Richy“: nur Musik + Stimme, keine Einzel-Effekte (Nutzer 18.12.: „Beat statt Effekte“).
Musik: „Red Eyed Beast“ von SkyeJordan (ccmixter.org/files/SkyeJordan/64884), CC BY 3.0 – Namensnennung in der Beschreibung Pflicht.
Schnitt: ein 808-Schlag aus dem Song unter jeder der 4 Fragen (im Beatabstand) → Stille → Drop (Song ab 19,21 s) genau auf „Problem.“,
läuft unter der Stimme weiter (abgesenkt), blendet am Logo aus.
Aufruf: python3 ton.py → ausgabe/ton.wav (−14 LUFS)"""
import json
import subprocess
from pathlib import Path

HIER = Path(__file__).resolve().parent
AUS = HIER / "ausgabe"
SONG = HIER / "musik" / "red_eyed_beast.mp3"
V = 3.55                       # Stimme ab hier (= V in vorstellung.html)
DROP = 2.565                   # Video-Zeit des Drops (= DROP in vorstellung.html)
SCHLAG, SONG_DROP = 16.80, 19.21          # Einsatz eines 808-Schlags, Einsatz des Drops (Pegel gemessen)
STILLE_AB = 2.22                           # Kasten wird Kreis → Musik bricht ab
w = json.load(open(AUS / "stimme.woerter.json", encoding="utf-8"))
ENDE = w[-1]["bis"] + V
DAUER = ENDE + 3.1
ms = int(V * 1000)

def lauf(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)

# Teil A: derselbe 808-Schlag aus dem Song (ab 16,80 s) unter jeder Frage, jeweils bis kurz vor die nächste
FRAGEN = [.15, .753, 1.357, 1.961]
for j, z in enumerate(FRAGEN):
    d = (FRAGEN[j + 1] if j + 1 < len(FRAGEN) else STILLE_AB) - z
    lauf(["-ss", str(SCHLAG), "-t", f"{d:.3f}", "-i", str(SONG), "-af",
          f"aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={d - .05:.3f}:d=0.05,adelay={int(z * 1000)}|{int(z * 1000)}",
          "-ar", "48000", str(AUS / f"schlag_{j}.wav")])
lauf([*sum([["-i", str(AUS / f"schlag_{j}.wav")] for j in range(4)], []), "-filter_complex",
      "amix=inputs=4:normalize=0:duration=longest", str(AUS / "musik_a.wav")])
# Teil B: Drop bis zum Ende, Ausblende über die letzten 2,2 s
lb = DAUER - DROP
lauf(["-ss", str(SONG_DROP), "-t", f"{lb:.3f}", "-i", str(SONG), "-af",
      f"aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={lb - 2.2:.3f}:d=2.2,adelay={int(DROP * 1000)}|{int(DROP * 1000)}",
      "-ar", "48000", str(AUS / "musik_b.wav")])
# Stimme verzögert und auf volle Länge
lauf(["-i", str(AUS / "stimme.mp3"), "-af",
      f"aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-2,aresample=48000,adelay={ms}|{ms},apad=whole_dur={DAUER:.3f}",
      "-ar", "48000", str(AUS / "stimme_lang.wav")])
# Mix: Einstieg voll laut, unter der Stimme abgesenkt (Sidechain), alles auf −14 LUFS
kette = ("[1]volume=0.55[b];[0][b]amix=inputs=2:normalize=0:duration=longest[m0];[m0]volume=0.5[m];[2]asplit=2[v][sc];"
         "[m][sc]sidechaincompress=threshold=0.02:ratio=10:attack=10:release=350[md];"
         f"[v][md]amix=inputs=2:normalize=0:duration=longest,atrim=0:{DAUER:.3f},loudnorm=I=-14:TP=-1.5:LRA=9[a]")
lauf(["-i", str(AUS / "musik_a.wav"), "-i", str(AUS / "musik_b.wav"), "-i", str(AUS / "stimme_lang.wav"),
      "-filter_complex", kette, "-map", "[a]", "-ar", "48000", str(AUS / "ton.wav")])
print(f"ton.wav fertig ({DAUER:.2f} s)")
