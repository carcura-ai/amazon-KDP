"""Bausteine für die Preisseiten ab 05.01.2027 (Preisliste v5, vom Nutzer am 13.12.2026 freigegeben)."""
from urllib.parse import quote

# Ein Preis für jeden PKW
AUSSEN, INNEN, IA = 130, 180, 270
SCHEINWERFER, MOTORRAUM = 90, 90
# Nach Größe: (Klein bis Mittel, Groß, Wohnmobil oder None = nach Fotos)
KOMPLETT_POLITUR = (650, 750, 1020)
POLITUR1 = (480, 570, 750)
POLITUR2 = (750, 890, None)
KERAMIK = (990, 1190, 1790)
KERAMIK2 = (1290, 1490, None)
FELGEN_K = (230, 250, None)
SCHEIBEN_K = (120, 140, None)
# Zusätze zur Innenreinigung und Einzelleistungen
POLSTER, TIERHAARE, OZON, LEDER, LEDERVERS = 70, 40, 50, 50, 40
SITZ, FLECK_GERUCH, NOTFALL = 60, 140, 200
# Abos, 1 Termin pro Monat
ABOS = [("Außen-Abo", "Jeden Monat Außenreinigung mit Sprühversiegelung.", 100),
        ("Innen-Abo", "Jeden Monat Innenreinigung.", 130),
        ("Innen + Außen-Abo", "Jeden Monat Innen- und Außenreinigung.", 200),
        ("Keramik-Abo", "Keramikgerechte Wäsche jeden Monat, Booster alle 3 Monate, Nachkontrolle nach 6 Monaten. Nur für Fahrzeuge mit unserer Keramik.", 120),
        ("Keramik-Abo + Innen", "Keramik-Abo und dazu jeden Monat Innenreinigung.", 230)]
# Wohnmobil nach Länge (bis 7 m, über 7 m) – Nutzer 14.12.2026
WOMO = [("Handwäsche außen inkl. Sprühversiegelung", (200, 200)),
        ("Innenreinigung", (320, 370)),
        ("Innen- und Außenreinigung", (480, 540)),
        ("Hochglanzpolitur + Versiegelung", (750, 960)),
        ("Innen, außen + Politur", (1020, 1230)),
        ("Keramik inkl. Politur", (1790, 2290))]


def eur(n):
    return f"{n:,}".replace(",", ".") + "&nbsp;€"


def ab(n):
    return "ab " + eur(n)


def gr(t, ab_=True):
    """Preis nach Fahrzeuggröße; ohne Auswahl zeigt das Plugin keinen Preis."""
    k, g, w = t
    return (f'<span class="ccp-p" data-k="{k}" data-g="{g}"' + (f' data-w="{w}"' if w else '')
            + (' data-ab="1"' if ab_ else '') + '>' + ab(k) + '</span>')


def anfrage(leistung):
    return "/anfragen/?leistung=" + quote(ohne_komplett(leistung), safe="")


def pill(leistung, preis_html, ort):
    return (f'<a class="cc-sv__pill" href="{anfrage(leistung)}" data-cc-track="anfrage" '
            f'data-cc-location="{ort}">{preis_html}</a>')


def item(name, kurz, punkte, notiz, leistung, preis_html, ort, tag=""):
    # Die ersten 3 Punkte stehen immer sichtbar da, der Rest klappt auf (Nutzer 14.12.2026: zu leer zu / erschlägt offen).
    hl = "".join(f"<li>{p}</li>" for p in punkte[:3])
    rest = punkte[3:]
    hl = f'<ul class="cc-sv__hl">{hl}</ul>' if hl else ''
    note = f'<p class="cc-sv__det-note">{notiz}</p>' if notiz else ''
    if rest:
        li = "".join(f"<li>{p}</li>" for p in rest)
        det = (f'<details class="cc-sv__det"><summary>+ {len(rest)} {"weitere Punkte" if len(rest) > 1 else "weiterer Punkt"}</summary>'
               f'<ul>{li}</ul>{note}</details>')
    elif note and punkte:
        det = f'<details class="cc-sv__det"><summary>Gut zu wissen</summary>{note}</details>'
    else:
        det = ''
    det = hl + det
    t = f'<span class="cc-sv__tag">{tag}</span>' if tag else ''
    return (f'        <div class="cc-sv__item"><div><b>{name}{t}</b><span>{kurz}</span>{det}</div>'
            f'<div class="cc-sv__pricecol">{pill(leistung, preis_html, ort)}</div></div>\n')


AUSSEN_PUNKTE = ["Vorwäsche mit Schaum, Handwäsche mit zwei Eimern", "Felgen innen und außen, Reifen, Radschrauben",
                 "Radhausschalen", "Einstiege, Tür- und Kofferraumfalze, Tankdeckel", "Insekten und Teer",
                 "Scheiben außen und Spiegel", "Trocknen mit Tuch und Luft", "<b>Sprühversiegelung</b> für Glanz und Schutz"]
INNEN_PUNKTE = ["Saugen bis in jede Fuge: Sitze, Teppich, Kofferraum", "Armaturen, Mittelkonsole und Lüftungsdüsen",
                "Türverkleidungen, Türtaschen und Gurte", "Kunststoffpflege", "Scheiben und Spiegel innen",
                "Fußmatten gereinigt", "Leichte Flecken im Polster"]


import json as _json
import html as _html
import re as _re

SERVICES = [  # Name, Beschreibung, Ab-Preis (kleinste Klasse), Anfrage-Name
    ("Außen komplett", "Handwäsche von Hand mit Sprühversiegelung, ein Preis für jeden PKW.", AUSSEN, "Außen komplett"),
    ("Innen komplett", "Der ganze Innenraum gründlich gereinigt, ein Preis für jeden PKW.", INNEN, "Innen komplett"),
    ("Innen & Außen komplett", "Innenraum und Handwäsche mit Sprühversiegelung in einem Termin.", IA, "Innen & Außen komplett"),
    ("Komplett + Politur", "Innen & Außen komplett plus 1-stufige Politur.", KOMPLETT_POLITUR[0], "Komplett + Politur"),
    ("1-stufige Politur", "Mehr Glanz, weniger Swirls – inklusive Wäsche und Kneten.", POLITUR1[0], "1-stufige Politur"),
    ("2-stufige Politur", "Lackkorrektur bei Waschkratzern, Swirls und Hologrammen.", POLITUR2[0], "2-stufige Politur"),
    ("Keramikversiegelung", "XPERTCOAT HYBRID inkl. Wäsche, Kneten und 1-stufiger Politur.", KERAMIK[0], "Keramikversiegelung"),
    ("Keramik mit 2-stufiger Politur", "Keramikversiegelung mit Lackkorrektur.", KERAMIK2[0], "Keramik mit 2-stufiger Politur"),
    ("Felgen-Keramik", "Keramikversiegelung auf allen vier Felgen.", FELGEN_K[0], "Felgen-Keramik"),
    ("Scheiben-Keramik", "Keramikversiegelung auf allen Scheiben.", SCHEIBEN_K[0], "Scheiben-Keramik"),
    ("Scheinwerfer aufbereiten", "Beide Scheinwerfer geschliffen, poliert und UV-versiegelt.", SCHEINWERFER, "Scheinwerfer aufbereiten"),
    ("Einzelner Sitz / Fleck", "Ein Sitz oder eine Fleckenstelle mit Sprühextraktion.", SITZ, "Einzelner Sitz"),
    ("Fleck + Geruch", "Polster-Tiefenreinigung und Ozonbehandlung.", FLECK_GERUCH, "Fleck + Geruch"),
    ("Notfall-Reinigung", "Nach Erbrochenem oder ausgelaufenen Getränken, mit Desinfektion und Ozon.", NOTFALL, "Notfall-Reinigung"),
    ("Motorraum", "Motorraum schonend gereinigt und gepflegt.", MOTORRAUM, "Motorraum"),
    ("Wohnmobil Innen & Außen komplett", "Wohnmobil innen und außen komplett, Preis nach Länge.", WOMO[2][1][0], "Wohnmobil Innen & Außen komplett"),
    ("Wohnmobil-Keramik", "Keramikversiegelung inkl. Politur für Wohnmobile, Preis nach Länge.", WOMO[5][1][0], "Wohnmobil-Keramik"),
] + [(n, t, p, "Abo: " + n) for n, t, p in ABOS]


def itemlist_jsonld(services, name="Leistungen und Preise der Carcura Autoaufbereitung"):
    items = []
    for i, (n, d, p, anf) in enumerate(services, 1):
        items.append({"@type": "ListItem", "position": i, "item": {
            "@type": "Service", "name": n, "description": d, "provider": {"@id": "https://carcura.info/#business"},
            "areaServed": {"@type": "AdministrativeArea", "name": "Westerwald"},
            "offers": {"@type": "Offer", "priceCurrency": "EUR", "price": str(p), "url": "https://carcura.info" + anfrage(anf),
                       "priceSpecification": {"@type": "PriceSpecification", "minPrice": str(p), "priceCurrency": "EUR", "valueAddedTaxIncluded": True}}}})
    return {"@context": "https://schema.org", "@type": "ItemList", "name": name,
            "itemListOrder": "https://schema.org/ItemListUnordered", "numberOfItems": len(items), "itemListElement": items}


def _text(h):
    h = _re.sub(r'<span class="ccp-p"[^>]*data-k="(\d+)"[^>]*>.*?</span>', lambda m: "ab " + eur(int(m.group(1))), h, flags=_re.S)
    t = _html.unescape(_re.sub(r"<[^>]+>", "", h))
    return _re.sub(r"\s+", " ", t).strip()


def faq_aus_html(c):
    """FAQPage-Daten aus den sichtbaren <details>-Fragen (cc-faq) lesen."""
    i = c.find('class="cc-faq"')
    if i < 0:
        return None
    j = c.find("</div>", c.rfind("</details>", 0, c.find("<!--", i) if c.find("<!--", i) > 0 else len(c)))
    q = []
    for m in _re.finditer(r"<summary>(.*?)</summary>\s*<p class=\"cc-faq__a\">(.*?)</p>", c[i:], _re.S):
        q.append({"@type": "Question", "name": _text(m.group(1)), "acceptedAnswer": {"@type": "Answer", "text": _text(m.group(2))}})
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": q}


def ersetze_jsonld(c, typ, daten):
    """Ersetzt den JSON-LD-Block des Typs (ItemList, FAQPage …); genau einer muss vorhanden sein."""
    treffer = []
    for m in _re.finditer(r'(<script type="application/ld\+json">)(.*?)(</script>)', c, _re.S):
        try:
            d = _json.loads(m.group(2))
        except ValueError:
            continue
        if d.get("@type") == typ:
            treffer.append(m)
    assert len(treffer) == 1, (typ, len(treffer))
    m = treffer[0]
    return c[:m.start(2)] + _json.dumps(daten, ensure_ascii=False) + c[m.end(2):]


def farbskript_fix(c):
    """Das Farbskript der Seite färbt jeden span in .cc-sv__item grau – Preisfelder ausnehmen."""
    alt = '".cc-sv__note, .cc-sv__pcap p, .cc-sv__item > div span"'
    return c.replace(alt, '".cc-sv__note, .cc-sv__pcap p, .cc-sv__item > div span:not(.ccp-p)"')


# Nutzer 14.12.2026: Das Wort „komplett“ entfällt überall.
_OHNE_KOMPLETT = [
    ("Paket Innen und Außen komplett", "Paket Innen- und Außenreinigung"),
    ("Innen &amp; Außen komplett", "Innen- und Außenreinigung"), ("Innen & Außen komplett", "Innen- und Außenreinigung"),
    ("Innen &amp; außen komplett", "Innen- und Außenreinigung"), ("Innen + Außen komplett", "Innen- und Außenreinigung"),
    ("Innen und Außen komplett", "Innen- und Außenreinigung"), ("innen und außen komplett", "Innen- und Außenreinigung"),
    ("innen &amp; außen komplett", "innen und außen"), ("innen & außen komplett", "innen und außen"),
    ("Innen komplett", "Innenreinigung"), ("innen komplett", "Innenreinigung"),
    ("Außen komplett", "Außenreinigung"), ("außen komplett", "Außenreinigung"),
    ("Komplett + Politur", "Innen, außen + Politur"), ("komplett mit Politur", "innen, außen + Politur"),
]


def ohne_komplett(t):
    for a, b in _OHNE_KOMPLETT:
        t = t.replace(a, b)
    return t


# Anfrage-Links auf die Leistungsnamen im neuen Formular (/anfragen/) umstellen, sonst greift die Vorauswahl nicht.
LINK_MAP = {
    "Basic Innen & Außen": ["Innen- und Außenreinigung"], "Innenraumreinigung Normal": ["Innenreinigung"],
    "Scheinwerfer aufbereiten": ["Scheinwerferaufbereitung"], "Notfall-Reinigung": ["Notfall: Erbrochenes"],
    "Polster-Tiefenreinigung": ["Polster- & Sitzreinigung (Tiefenreinigung)"], "Schonende Handwäsche": ["Außenreinigung"],
    "Motorraum": ["Andere Wünsche"], "Keramik-Pflege": ["Abo: Keramik-Abo (1x/Monat)"],
    "Verkaufs- & Leasingrückgabe-Paket": ["Leasingrückgabe & Verkauf"], "Wohnmobil-Keramik": ["Andere Wünsche"],
    "Innen, außen + Politur": ["Innen- und Außenreinigung", "1-stufige Politur"],
    "Keramik mit 2-stufiger Politur": ["Keramikversiegelung", "2-stufige Politur"],
    "Hol- und Bringservice": ["Hol- & Bringservice"],
}
_LINK_RE = __import__("re").compile(r'(anfragen/\?leistung=)([^"&\s<]+)')


def _link_neu(m):
    from urllib.parse import unquote_plus
    alt = unquote_plus(m.group(2))
    if alt not in LINK_MAP:
        return m.group(0)
    return m.group(1) + "&leistung=".join(quote(x, safe="") for x in LINK_MAP[alt])


def links_fix(t):
    return _LINK_RE.sub(_link_neu, t)


def links_regeln(t):
    """Feste Ersetzungsregeln [alt, neu, anzahl, 0] für alle umzustellenden Anfrage-Links in t."""
    out = {}
    for m in _LINK_RE.finditer(t):
        neu = _link_neu(m)
        if neu != m.group(0):
            out[m.group(0)] = neu
    return [[a, b, t.count(a), 0] for a, b in out.items()]
