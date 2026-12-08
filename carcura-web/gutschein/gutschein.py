#!/usr/bin/env python3
"""Carcura-Gutschein als PDF (+ PNG-Vorschau) erzeugen.

Beispiele:
  python3 gutschein.py --fuer "Max" --leistung "Basic Innen & Außen"
  python3 gutschein.py --fuer "Lisa" --betrag 150 --von "Tom" --text "Frohe Weihnachten!"
  python3 gutschein.py --fuer "Papa" --leistung "Keramikversiegelung" --waschset

Ausgabe: ausgabe/Carcura-Gutschein-<Nr>.pdf und .png (Ordner ist von git ausgeschlossen).
Nummern laufen in nummern.csv (nur Nr., Datum, Wert – keine Namen).
"""
import argparse, base64, csv, datetime, html, pathlib
import os, shutil, subprocess, tempfile

D = pathlib.Path(__file__).parent
OUT = D / "ausgabe"; OUT.mkdir(exist_ok=True)

def b64(name): return base64.b64encode((D / name).read_bytes()).decode()

def naechste_nr():
    f = D / "nummern.csv"; jahr = datetime.date.today().year
    rows = list(csv.reader(f.open())) if f.exists() else []
    n = sum(1 for r in rows if r and r[0].startswith(f"CC-{jahr}-")) + 1
    return f"CC-{jahr}-{n:03d}"

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--fuer", required=True); p.add_argument("--von", default="")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--leistung"); g.add_argument("--betrag", type=int)
    p.add_argument("--text", default=""); p.add_argument("--waschset", action="store_true")
    p.add_argument("--nr"); p.add_argument("--test", action="store_true", help="nicht in nummern.csv eintragen")
    a = p.parse_args()
    heute = datetime.date.today()
    nr = a.nr or ("CC-MUSTER" if a.test else naechste_nr())
    gueltig = f"31.12.{heute.year + 3}"  # gesetzlich 3 Jahre ab Ende des Kaufjahres
    wert = html.escape(a.leistung) if a.leistung else f"{a.betrag} €"
    extra = '<div class="extra">+ Nanolex-Waschset als Weihnachtsgeschenk</div>' if a.waschset else ""
    gruss = f'<div class="gruss">„{html.escape(a.text)}“</div>' if a.text else ""
    von = f'<div class="feld"><span>Von</span><b>{html.escape(a.von)}</b></div>' if a.von else ""
    doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Clash;src:url(data:font/woff2;base64,{b64('ClashDisplay-Semibold.woff2')})}}
@font-face{{font-family:Sat;src:url(data:font/woff2;base64,{b64('Satoshi-Medium.woff2')})}}
@font-face{{font-family:Sat;font-weight:700;src:url(data:font/woff2;base64,{b64('Satoshi-Bold.woff2')})}}
@page{{size:210mm 105mm;margin:0}}
*{{box-sizing:border-box;margin:0}}
body{{width:210mm;height:105mm;background:#09090A;color:#F5F5F5;font-family:Sat;overflow:hidden;position:relative}}
.glow{{position:absolute;right:-40mm;top:-50mm;width:150mm;height:150mm;border-radius:50%;
 background:radial-gradient(circle,rgba(232,243,32,.16),rgba(232,243,32,0) 65%)}}
.band{{position:absolute;left:142mm;top:0;bottom:0;width:7mm;background:#E8F320}}
.band2{{position:absolute;left:0;right:0;top:46mm;height:7mm;background:#E8F320;clip-path:inset(0 61mm 0 142mm)}}
.links{{position:absolute;left:12mm;top:11mm;width:124mm}}
.kicker{{font-size:9pt;letter-spacing:.32em;color:#AEB2B9;text-transform:uppercase}}
h1{{font-family:Clash;font-size:40pt;line-height:1;margin-top:3mm;letter-spacing:-.01em}}
.wert{{font-family:Clash;font-size:19pt;color:#E8F320;margin-top:4mm;line-height:1.1}}
.extra{{font-size:9.5pt;color:#E8F320;margin-top:1.5mm}}
.felder{{margin-top:5mm;display:flex;gap:8mm}}
.feld span{{display:block;font-size:7.5pt;letter-spacing:.2em;color:#AEB2B9;text-transform:uppercase}}
.feld b{{font-size:13pt}}
.gruss{{margin-top:3mm;font-size:10.5pt;color:#D8D8D8;font-style:italic}}
.rechts{{position:absolute;left:155mm;top:11mm;right:9mm;bottom:9mm;display:flex;flex-direction:column}}
.rechts img{{width:46mm}}
.info{{margin-top:auto;font-size:7.6pt;line-height:1.5;color:#AEB2B9}}
.info b{{color:#F5F5F5}}
.nr{{position:absolute;left:12mm;bottom:8mm;font-size:7.5pt;color:#AEB2B9;letter-spacing:.06em}}
</style></head><body><div class="glow"></div><div class="band"></div>
<div class="links"><div class="kicker">Geschenkgutschein</div><h1>Glanz<br>verschenkt.</h1>
<div class="wert">{wert}</div>{extra}
<div class="felder"><div class="feld"><span>Für</span><b>{html.escape(a.fuer)}</b></div>{von}</div>{gruss}</div>
<div class="rechts"><img src="data:image/png;base64,{b64('logo_weiss.png')}">
<div class="info"><b>Termin vereinbaren</b><br>WhatsApp/Tel. 0170 6669516<br>carcura.info<br><br>
Carcura GbR · Hauptstr. 7<br>57632 Walterschen<br><br>Gültig bis {gueltig}</div></div>
<div class="nr">Nr. {nr} · ausgestellt {heute:%d.%m.%Y} · nicht bar auszahlbar</div>
</body></html>"""
    pdf, png = OUT / f"Carcura-Gutschein-{nr}.pdf", OUT / f"Carcura-Gutschein-{nr}.png"
    chrome = os.environ.get("CHROME") or shutil.which("google-chrome") or "/opt/pw-browsers/chromium/chrome-linux64/chrome"
    with tempfile.TemporaryDirectory() as t:
        h = pathlib.Path(t) / "g.html"; h.write_text(doc, encoding="utf-8")
        base = [chrome, "--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=1500"]
        subprocess.run(base + ["--no-pdf-header-footer", f"--print-to-pdf={pdf}", h.as_uri()], check=True, capture_output=True)
        subprocess.run(base + ["--window-size=794,397", "--force-device-scale-factor=2", "--hide-scrollbars",
                               f"--screenshot={png}", h.as_uri()], check=True, capture_output=True)
    if not a.test and not a.nr:
        with (D / "nummern.csv").open("a", newline="") as f:
            csv.writer(f).writerow([nr, heute.isoformat(), a.leistung or f"{a.betrag} €"])
    print(pdf); print(png)

if __name__ == "__main__": main()
