#!/usr/bin/env python3
"""Umsatz je Monat aus Lexware (Ausgangsrechnungen minus Gutschriften, ohne Entwürfe und Storno).
  umsatz.py            Kurztabelle
  umsatz.py --json     JSON für das Umsatz-Widget (data.json): {stand, monate: [{m, sum}] der letzten 12 Monate}
Schlüssel injiziert der Proxy. Keine Kundennamen in der Ausgabe.
"""
import json, sys, datetime, collections
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from lexware import get

TYPES = {"invoice": 1, "salesinvoice": 1, "creditnote": -1, "salescreditnote": -1}
STATUS = ["open", "paid", "paidoff", "overdue"]  # kombinierte Listen liefern 0 Treffer, daher einzeln

def belege():
    seen = {}
    for t, sign in TYPES.items():
        for s in STATUS:
            page = 0
            while True:
                r = get(f"voucherlist?voucherType={t}&voucherStatus={s}&size=250&page={page}")
                for v in r.get("content", []):
                    seen[v["id"]] = (v["voucherDate"][:7], sign * float(v.get("totalAmount") or 0))
                if r.get("last", True):
                    break
                page += 1
    return seen.values()

def monate():
    sums = collections.defaultdict(float)
    for m, amount in belege():
        sums[m] += amount
    today = datetime.date.today()
    out = []
    for i in range(11, -1, -1):
        y, mo = divmod(today.year * 12 + today.month - 1 - i, 12)
        key = f"{y}-{mo + 1:02d}"
        out.append({"m": key, "sum": round(sums.get(key, 0.0), 2)})
    return out

if __name__ == "__main__":
    rows = monate()
    if "--json" in sys.argv:
        print(json.dumps({"stand": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), "monate": rows}, ensure_ascii=False))
    else:
        for r in rows:
            print(f"{r['m']}  {r['sum']:>9.2f} €")
        print(f"Jahr {datetime.date.today().year}: {sum(r['sum'] for r in rows if r['m'].startswith(str(datetime.date.today().year))):.2f} €")
