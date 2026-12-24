#!/usr/bin/env python3
"""Textebene für den Carcura-Weihnachtsgruß 2026 (Story 9:16). Wörter erscheinen auf dem gesprochenen Wort (voice/words.json + VO).
Alles Wichtige zwischen 14 % und 60 % der Höhe. Aufruf:
  python3 -I text.py <bilder-ordner> <fonts-ordner> <logo.png> <ausgabe-ordner>      (f_0001.png … → f_0001.jpg …)
  python3 -I text.py --still <bild.png> <t> <fonts-ordner> <logo.png> <ausgabe.jpg>"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
FPS, VO = 30, 0.8                                          # Stimme beginnt bei 0,8 s
W_ = json.load(open(os.path.join(HIER, "voice", "words.json")))
ws = lambda i: W_[i]["s"] + VO
GELB, WEISS, GRAU = (232, 243, 32), (255, 255, 255), (174, 178, 185)
AUS = ws(17) - 0.45                                        # Textblock weicht dem Logo kurz vor „Alex“

def eo(u): u = min(max(u, 0.0), 1.0); return 1 - (1 - u) ** 4      # schnell, dann langsam

def wort(lay, draw_txt, t0, t, font, farbe, xy, schatten=True):
    """ein Wort gleitet 28 px von unten herein und blendet auf (0,45 s)"""
    u = eo((t - t0) / 0.45)
    if u <= 0: return
    x, y = xy; y += (1 - u) * 28
    a = int(255 * u)
    if schatten:
        sh = Image.new("RGBA", lay.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x, y + 4), draw_txt, font=font, fill=(0, 0, 0, int(a * 0.75)))
        lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(lay).text((x, y), draw_txt, font=font, fill=(*farbe, a))

def zeile(lay, woerter, t, font, farbe, y, luecke):
    """zentrierte Zeile aus (text, t0)-Paaren"""
    d = ImageDraw.Draw(lay)
    breiten = [d.textlength(w, font=font) for w, _ in woerter]
    x = (lay.width - (sum(breiten) + luecke * (len(woerter) - 1))) / 2
    for (w, t0), b in zip(woerter, breiten):
        wort(lay, w, t0, t, font, farbe, (x, y)); x += b + luecke

def compose(img, t, F, logo):
    img = img.convert("RGBA"); Wd, Hd = img.size; k = Wd / 1080
    # ruhige Abdunklung oben, damit Text auf jedem Hintergrund steht
    g = Image.new("L", (1, Hd))
    for yy in range(Hd): g.putpixel((0, yy), int(185 * max(0.0, 1 - yy / (0.45 * Hd)) ** 1.3))
    schw = Image.new("RGBA", img.size, (0, 0, 0, 255)); schw.putalpha(g.resize(img.size)); img.alpha_composite(schw)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gross = ImageFont.truetype(os.path.join(F, "ClashDisplay-Semibold.ttf"), int(124 * k))
    klein = ImageFont.truetype(os.path.join(F, "Satoshi-Bold.ttf"), int(50 * k))
    mini = ImageFont.truetype(os.path.join(F, "Satoshi-Medium.ttf"), int(24 * k))
    weg = eo((t - AUS) / 0.4)
    if weg < 1:
        block = Image.new("RGBA", img.size, (0, 0, 0, 0))
        zeile(block, [("Frohe", ws(0))], t, gross, GELB, 0.15 * Hd, 0)
        zeile(block, [("Weihnachten", ws(1))], t, gross, GELB, 0.15 * Hd + 128 * k, 0)
        zeile(block, [("Danke", ws(2)), ("für", ws(3)), ("euer", ws(4)), ("Vertrauen", ws(5)), ("2026", ws(8))], t, klein, WEISS, 0.15 * Hd + 300 * k, 14 * k)
        if weg > 0:
            a = block.getchannel("A").point(lambda v: int(v * (1 - weg))); block.putalpha(a)
            block = block.transform(block.size, Image.AFFINE, (1, 0, 0, 0, 1, 40 * weg * k))
        lay.alpha_composite(block)
    if t > AUS + 0.15:                                      # Logo + Absender
        u = eo((t - AUS - 0.15) / 0.6)
        lw = int(560 * k * (0.94 + 0.06 * u)); lh = int(logo.height * lw / logo.width)
        lg = logo.resize((lw, lh), Image.LANCZOS); a = lg.getchannel("A").point(lambda v: int(v * u)); lg.putalpha(a)
        lay.alpha_composite(lg, (int((Wd - lw) / 2), int(0.15 * Hd + (1 - u) * 20 * k)))
        y2 = 0.15 * Hd + lh + 26 * k
        zeile(lay, [("Alex", ws(17)), ("&", ws(18)), ("Richy", ws(19))], t, klein, WEISS, y2, 14 * k)
        zeile(lay, [("Schöne", ws(17) + 0.5), ("Feiertage!", ws(17) + 0.62)], t, klein, GELB, y2 + 62 * k, 14 * k)
        zeile(lay, [("Musik: „Jingle Bells Calm“ – Kevin MacLeod (incompetech.com), CC BY 4.0", ws(21))], t, mini, GRAU, 0.80 * Hd, 0)
        zeile(lay, [("3D-Auto: lionsharp / Sketchfab, CC BY-SA 4.0", ws(21) + 0.1)], t, mini, GRAU, 0.80 * Hd + 32 * k, 0)
    img.alpha_composite(lay)
    return img.convert("RGB")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "--still":
        bild, t, F, logo, aus = a[1], float(a[2]), a[3], Image.open(a[4]).convert("RGBA"), a[5]
        compose(Image.open(bild), t, F, logo).save(aus, quality=92)
    else:
        ein, F, logo, aus = a[0], a[1], Image.open(a[2]).convert("RGBA"), a[3]
        os.makedirs(aus, exist_ok=True)
        for n in sorted(os.listdir(ein)):
            if not n.endswith(".png"): continue
            ziel = os.path.join(aus, n[:-4] + ".jpg")
            if os.path.exists(ziel): continue
            fr = int(n[2:6]); compose(Image.open(os.path.join(ein, n)), (fr - 1) / FPS, F, logo).save(ziel, quality=93)
