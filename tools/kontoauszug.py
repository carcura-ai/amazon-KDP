#!/usr/bin/env python3
"""Umsatz-PDF der VR-Bank auswerten (Daten bleiben außerhalb des Repos).
  kontoauszug.py <pdf> eingaenge|ausgaben [von] [bis]   Liste, Datum TT.MM.JJJJ
  kontoauszug.py <pdf> suche <text>                     Buchungen mit Text (Name/Zweck)
  kontoauszug.py <pdf> empfaenger                       Ausgaben je Empfänger summiert
Prüft immer: Startsaldo + Buchungen = Endsaldo.
"""
import re, subprocess, sys, datetime, collections

def lesen(pdf):
    txt = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout
    L = [l.replace("\x0c", "").rstrip() for l in txt.splitlines() if l.strip()]
    tx, cur = [], None
    for i, l in enumerate(L):
        m = re.match(r"^(\S.*?)\s{3,}([+-][\d.]+,\d\d) EUR$", l)
        if m and "saldo" not in l and i + 1 < len(L) and re.search(r"\d\d\.\d\d\.\d{4}", L[i + 1]):
            cur = {"name": m.group(1).strip(), "amt": float(m.group(2).replace(".", "").replace(",", ".")),
                   "date": datetime.datetime.strptime(re.findall(r"\d\d\.\d\d\.\d{4}", L[i + 1])[0], "%d.%m.%Y"), "zweck": ""}
            tx.append(cur); continue
        if cur and not re.search(r"Seite \d+ von|Wir machen den Weg|saldo", l) and not re.match(r"^[A-Z]{2}\d\d", l.strip()):
            cur["zweck"] += " " + re.sub(r"\s+", " ", l.strip())
    salden = [float(x.replace(".", "").replace(",", ".")) for x in re.findall(r"\((?:Start|End)saldo\) ([+-][\d.]+,\d\d)", txt)]
    return tx, salden

def zeile(t):
    print(f'{t["date"]:%d.%m.%Y}  {t["amt"]:>9.2f}  {t["name"][:28]:<28}  {t["zweck"].strip()[:70]}')

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tx, salden = lesen(sys.argv[1]); cmd, a = sys.argv[2], sys.argv[3:]
    if len(salden) == 2:
        end, start = salden  # PDF: Endsaldo oben, Startsaldo unten
        ok = abs(start + sum(t["amt"] for t in tx) - end) < 0.01
        print(f"{len(tx)} Buchungen · Abgleich Saldo: {'ok' if ok else 'FEHLER – Auslesen prüfen'}")
    tx.sort(key=lambda t: t["date"])
    d = lambda s: datetime.datetime.strptime(s, "%d.%m.%Y")
    if cmd in ("eingaenge", "ausgaben"):
        sel = [t for t in tx if (t["amt"] > 0) == (cmd == "eingaenge")
               and (not a or t["date"] >= d(a[0])) and (len(a) < 2 or t["date"] <= d(a[1]))]
        for t in sel: zeile(t)
        print(f"{len(sel)} Stück, Summe {sum(t['amt'] for t in sel):.2f} €")
    elif cmd == "suche" and a:
        q = " ".join(a).lower(); sel = [t for t in tx if q in (t["name"] + t["zweck"]).lower()]
        for t in sel: zeile(t)
        print(f"{len(sel)} Treffer, Summe {sum(t['amt'] for t in sel):.2f} €")
    elif cmd == "empfaenger":
        c = collections.defaultdict(list)
        for t in tx:
            if t["amt"] < 0: c[t["name"][:30]].append(t["amt"])
        for k, v in sorted(c.items(), key=lambda x: sum(x[1])): print(f"{sum(v):>9.2f}  {len(v):>3}×  {k}")
    else:
        print(__doc__)
