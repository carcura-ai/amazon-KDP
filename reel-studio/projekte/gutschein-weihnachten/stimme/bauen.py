"""Fassung mit Stimme 2: Zeitblock B an die Sprechzeiten anpassen, rendern, Stimme + leise Musik + Akzente mischen.
  python3 stimme/bauen.py zeit      → animation/index-stimme.html, stimme/platz.json (wo welcher Satz liegt)
  python3 stimme/bauen.py ton       → stimme/ton.wav (fertige Mischung, -14 LUFS)
Danach: node scripts/render.mjs video animation/index-stimme.html ausgabe/gutschein-weihnachten-stimme.mp4 --fps 30 --scale 1 --audio stimme/ton.wav
"""
import json, re, subprocess, sys
from pathlib import Path
P = Path(__file__).resolve().parent.parent; S = P / "stimme"
ALT = dict(band=0.05, hookOut=1.55, cardOpen=1.45, cardOpenEnd=2.25, glanzIn=2.15, sheen=3.43, squash=3.93, grow=4.08, growEnd=4.83,
           img=[4.08, 5.05, 6.03, 7.0], shrink=7.65, shrinkEnd=8.35, rows=8.3, wasch=9.6, team=10.905, teamEnd=11.55,
           btn=12.855, btnEnd=13.5, logo=12.98, last=13.5, btnText=13.55, btnSheen=13.83, END=14.6)
TEMPO = 1.08   # Stimme 8 % schneller (atempo, Tonhöhe bleibt)
ANKER = [0, 1.45, 4.08, 7.65, 10.905, 12.855, 14.6]
def zeit():
    plan = json.loads((S / "zeitplan.json").read_text()); d = [p["dauer"] / TEMPO for p in plan]
    # neue Szenenlängen: nie kürzer als bisher, aber lang genug für die Sätze
    L = [max(1.45, 0.12 + d[0] + 0.12),
         max(2.63, 0.55 + d[1] + 0.15 + d[2] + 0.3),
         max(3.57, 0.10 + d[3] + 0.3),
         max(3.255, 0.40 + d[4] + 0.4),
         max(1.95, 0.20 + d[5] + 0.25),
         max(1.745, 0.35 + d[6] + 0.15 + d[7] + 0.75)]
    neu = [0]
    for l in L: neu.append(neu[-1] + l)
    def m(t):
        for k in range(6):
            if t <= ANKER[k + 1] + 1e-9: return neu[k] + (t - ANKER[k]) / (ANKER[k + 1] - ANKER[k]) * (neu[k + 1] - neu[k])
        return neu[6]
    B = {k: ([round(m(x), 3) for x in v] if isinstance(v, list) else round(m(v), 3)) for k, v in ALT.items()}
    B["END"] = round(neu[6], 3)
    platz = [0.12, neu[1] + 0.55, None, neu[2] + 0.10, neu[3] + 0.40, neu[4] + 0.20, neu[5] + 0.35, None]
    platz[2] = platz[1] + d[1] + 0.15; platz[7] = platz[6] + d[6] + 0.15
    B["glanzIn"] = round(platz[1] - 0.05, 3); B["hookOut"] = round(max(B["hookOut"], platz[0] + d[0] + 0.1), 3)
    # Bildwechsel genau auf die gesprochenen Wörter (innen, Politur, Keramik)
    w3 = [(re.sub(r"[^a-zäöü]", "", w.lower()), s / TEMPO) for w, s, e in plan[3]["woerter"]]
    for i, ziel in [(1, "innen"), (2, "politur"), (3, "keramik")]:
        hit = [s for w, s in w3 if w.startswith(ziel[:5])]
        if hit: B["img"][i] = round(platz[3] + hit[0] - 0.06, 3)
    # Button-Verwandlung im Originaltempo, Text sofort auf dem fertigen Button (sonst steht die gelbe Pille leer)
    B["btnEnd"] = round(B["btn"] + 0.645, 3); B["logo"] = round(B["btn"] + 0.125, 3)
    B["last"] = round(max(platz[6] - 0.05, B["btnEnd"]), 3); B["btnText"] = round(B["btnEnd"] + 0.05, 3); B["btnSheen"] = round(platz[7] + 0.3, 3)
    html = (P / "animation" / "index.html").read_text()
    a = html.index("const B = {"); e = html.index("};", a) + 2
    neu_b = "const B = " + json.dumps(B) + ";  // angepasst an die Stimme (stimme/bauen.py)"
    (P / "animation" / "index-stimme.html").write_text(html[:a] + neu_b + html[e:])
    (S / "platz.json").write_text(json.dumps({"saetze": [round(x, 3) for x in platz], "B": B, "ende": round(neu[6], 3)}, indent=1))
    print("Länge neu", round(neu[6], 2), "s; Sätze bei", [round(x, 2) for x in platz]); print(B)
def sh(*a): subprocess.run(list(a), check=True)
def ton():
    pl = json.loads((S / "platz.json").read_text()); ende = pl["ende"]
    # 1) Stimme an ihre Plätze
    ins, flt = [], []
    for i, t in enumerate(pl["saetze"]):
        ins += ["-i", str(S / f"s_{i}.wav")]; ms = int(t * 1000); flt.append(f"[{i}]atempo={TEMPO},adelay={ms}|{ms},apad=whole_dur={ende}[v{i}]")
    n = len(pl["saetze"])
    sh("ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt) + ";" + "".join(f"[v{i}]" for i in range(n)) +
       f"amix=inputs={n}:normalize=0,atrim=0:{ende},aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-15:TP=-2[o]", "-map", "[o]", str(S / "stimme.wav"))
    # 2) Akzente auf die neuen Ereignisse
    sh("node", str(P / "scripts/render.mjs"), "events", str(P / "animation/index-stimme.html"), str(S / "events.json"))
    cues = [{"event": "sheen", "file": "shimmer", "db": -24}, {"event": "grow", "file": "Whoosh 1", "db": -25},
            {"event": "btn", "file": "Whoosh 2", "db": -25}, {"event": "btnSheen", "file": "shimmer", "db": -24}]
    (S / "cues.json").write_text(json.dumps(cues))
    sh("python3", str(P / "scripts/mix.py"), str(S / "cues.json"), str(S / "sfx.wav"), "--lib", str(P / "sounds"), "--events", str(S / "events.json"), "--len", str(ende))
    # 3) Musik leise darunter (ab 29,45 s wie bisher), am Ende ausblenden; dann alles auf -14 LUFS
    sh("ffmpeg", "-v", "error", "-y", "-ss", "29.45", "-t", str(ende), "-i", str(P / "musik/december_nights.mp3"),
       "-af", f"aresample=48000,loudnorm=I=-33:TP=-9,afade=t=in:d=0.3,afade=t=out:st={ende - 1.2}:d=1.2", "-ac", "2", str(S / "musik_leise.wav"))
    sh("ffmpeg", "-v", "error", "-y", "-i", str(S / "stimme.wav"), "-i", str(S / "musik_leise.wav"), "-i", str(S / "sfx.wav"), "-filter_complex",
       f"[0][1][2]amix=inputs=3:normalize=0,atrim=0:{ende},loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[o]", "-map", "[o]", str(S / "ton.wav"))
    print("ton.wav fertig")
if __name__ == "__main__": {"zeit": zeit, "ton": ton}[sys.argv[1]]()
