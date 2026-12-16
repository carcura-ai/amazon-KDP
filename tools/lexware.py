#!/usr/bin/env python3
"""Kompakte Lexware-Abfragen (Schlüssel injiziert der Proxy, nie im Code).
  lexware.py offen | bezahlt | alle          Rechnungen als Kurztabelle
  lexware.py ausgaben                        Ausgabenbelege nach Kategorie
  lexware.py upload <pdf> [<pdf> ...]        PDFs als Beleg hochladen (nur AUSGABEN: Lexware legt Uploads
                                             als Ausgabe an. Flatpay-/Kartenbelege sind Einnahmen -> nicht
                                             hochladen, Alex erfasst sie in der App als „Einnahme“)
  lexware.py positionen                      Rechnungspositionen (ohne Storno), ohne Kundennamen
"""
import json, subprocess, sys, time, collections
API = "https://api.lexware.io/v1/"

def get(path):
    out = subprocess.run(["curl", "-s", API + path, "-H", "Accept: application/json"],
                         capture_output=True, text=True).stdout
    time.sleep(0.55)  # Rate-Limit ~2/s
    return json.loads(out)

def rechnungen(status):
    rows = get(f"voucherlist?voucherType=invoice&voucherStatus={status}&size=100").get("content", [])
    for v in sorted(rows, key=lambda v: v["voucherNumber"]):
        print(f'{v["voucherNumber"]}  {v["voucherDate"][:10]}  {v["totalAmount"]:>9.2f}  {v["voucherStatus"]:<8} {(v.get("contactName") or "")[:30]}')
    print(f'{len(rows)} Rechnungen, Summe {sum(v["totalAmount"] for v in rows):.2f} €')

def ausgaben():
    cats = {c["id"]: c["name"] for c in get("posting-categories?type=outgo")}
    rows = get("voucherlist?voucherType=purchaseinvoice,purchasecreditnote&voucherStatus=paid,open,unchecked&size=100").get("content", [])
    agg = collections.defaultdict(lambda: [0, 0.0])
    for v in rows:
        for it in get("vouchers/" + v["id"]).get("voucherItems", []):
            a = agg[cats.get(it["categoryId"], "?")]; a[0] += 1; a[1] += it["amount"]
    for k, (n, s) in sorted(agg.items(), key=lambda x: -x[1][1]):
        print(f"{s:>9.2f}  {n:>3}×  {k}")
    print(f"{len(rows)} Belege, Summe {sum(s for _, s in agg.values()):.2f} €")

def positionen():
    rows = get("voucherlist?voucherType=invoice&voucherStatus=open,paid&size=100").get("content", [])
    for v in sorted(rows, key=lambda v: v["voucherNumber"]):
        inv = get("invoices/" + v["id"])
        for it in inv.get("lineItems", []):
            if it.get("type") == "text": continue
            p = (it.get("unitPrice") or {}).get("netAmount") or (it.get("unitPrice") or {}).get("grossAmount") or 0
            print(f'{v["voucherNumber"]}  {v["voucherDate"][:10]}  {it.get("quantity", 0):>5g} {it.get("unitName") or "":<8} {p:>8.2f}  {(it.get("name") or "")[:70]}')

def upload(files):
    for f in files:
        code = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", "POST", API + "files",
                               "-H", "Accept: application/json", "-F", f"file=@{f};type=application/pdf",
                               "-F", "type=voucher"], capture_output=True, text=True).stdout
        print(code, f); time.sleep(0.7)

if __name__ == "__main__":
    cmd, args = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if cmd in ("offen", "bezahlt"):
        rechnungen("open" if cmd == "offen" else "paid")
    elif cmd == "alle":
        rechnungen("open,paid,voided")
    elif cmd == "ausgaben":
        ausgaben()
    elif cmd == "positionen":
        positionen()
    elif cmd == "upload" and args:
        upload(args)
    else:
        print(__doc__)
