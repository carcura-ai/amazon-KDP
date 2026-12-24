#!/usr/bin/env python3
"""Titelbild Dunkle Akte 11. Text liegt im mittleren 3:4-Ausschnitt (Profilraster). Aufruf: python3 -I cover.py <standbild.jpg> <schrift.ttf> <ausgabe.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
src, font, out = sys.argv[1:4]
im = ImageEnhance.Contrast(ImageEnhance.Brightness(Image.open(src).convert('RGB').resize((1080, 1920))).enhance(1.12)).enhance(1.1)
d = ImageDraw.Draw(im)
def bar(txt, y, size, bg, fg):
    f = ImageFont.truetype(font, size); x0, y0, x1, y1 = d.textbbox((0, 0), txt, font=f); w, h = x1 - x0, y1 - y0
    d.rectangle([540 - w / 2 - 34, y, 540 + w / 2 + 34, y + h + 48], fill=bg); d.text((540 - w / 2 - x0, y + 24 - y0), txt, font=f, fill=fg); return y + h + 48
y = bar('4 STUNDEN', 1170, 190, '#FFD21E', '#111111')
y = bar('SCHIESSEN SIE DARAUF', y + 14, 92, '#C8281E', '#FFFFFF')
bar('DUNKLE AKTE 11', 280, 64, '#111111', '#FFFFFF')
im.save(out, quality=93)
