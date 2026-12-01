"""Finale MP4: gerenderte Frames + Mix + englische Pixel-Untertitel (VT323, dunkle Kontur).
Aufruf: python tools/schnitt.py out/f01/plan.json out/f01/frames out/f01/mix.wav <ziel.mp4>"""
import json, sys, os, subprocess
plan_p, frames, mix, ziel = sys.argv[1:5]
plan = json.load(open(plan_p, encoding="utf-8"))
HIER = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.abspath(os.path.join(HIER, "..", "..", "..", "..", "brand", "fonts"))

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 0", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
       "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, "
       "MarginR, MarginV, Encoding",
       "Style: Sub,VT323,78,&H00FFFFFF,&H00FFFFFF,&H00141414,&H80000000,0,0,0,0,100,100,1,0,1,5,2,2,90,90,430,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
zeilen = sorted(plan["start"].items(), key=lambda x: x[1])
for i, (zid, t0) in enumerate(zeilen):
    z = plan["zeilen"][zid]
    ende = t0 + z["dauer"] + 0.45
    if i + 1 < len(zeilen): ende = min(ende, zeilen[i + 1][1] - 0.05)
    oben = "{\\an8}" if zid in plan.get("untertitel_oben", []) else ""   # oben, wo unten Bildinhalt (Shirt-Druck) liegt
    ass.append(f"Dialogue: 0,{ts(max(0, t0 - 0.05))},{ts(ende)},Sub,,0,0,{160 if oben else 0},,{oben}{z['text']}")
ass_p = os.path.join(os.path.dirname(plan_p), "untertitel.ass")
open(ass_p, "w", encoding="utf-8").write("\n".join(ass) + "\n")
fps = plan["fps"]
vf = f"scale=1080:1920:flags=lanczos,subtitles='{ass_p}':fontsdir='{FONTS}',format=yuv420p"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(frames, "%04d.png"),
                "-i", mix, "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-r", str(fps),
                "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", ziel], check=True)
print("MP4:", ziel)
