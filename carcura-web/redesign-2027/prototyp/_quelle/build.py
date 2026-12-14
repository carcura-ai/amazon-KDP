#!/usr/bin/env python3
"""Baut den Carcura-Prototyp 2027 (statisches HTML) aus seiten.py.

Aufruf:  python3 carcura-web/redesign-2027/prototyp/_quelle/build.py
Ergebnis: prototyp/*.html, prototyp/assets/carcura.css (= design/tokens.css + _quelle/components.css)
Bilder werden nur per URL von carcura.info eingebunden, nichts wird kopiert.
"""
from html import escape
from pathlib import Path
import json
import re

Q = Path(__file__).resolve().parent
OUT = Q.parent
DESIGN = OUT.parent / "design"
LIVE = json.loads((Q / "live-texte.json").read_text(encoding="utf-8"))

U = "https://carcura.info/wp-content/uploads/"
TEL = "+491706669516"
TEL_TXT = "0170 6669516"
WA = "https://wa.me/491706669516?text="
MAIL = "carcura@web.de"
ADDR = "Carcura GbR · Hauptstr. 7 · 57632 Walterschen"
HOURS = "Mo–Do 17–22 Uhr · Fr 14–21 Uhr · Sa 8–20 Uhr, Besuch nach Terminabsprache"
BFA_IMG = U + "2026/12/bfa-mitglied-2027.webp"
BFA_ALT = "Carcura ist Mitglied im Bundesverband Fahrzeugaufbereitung & Detailing e.V. (BFA), Mitgliedsbadge 2027"
BFA_URL = "https://bundesverbandfahrzeugaufbereitung.de/"


def wa(text):
    from urllib.parse import quote
    return WA + quote(text)


# ---------------------------------------------------------------- Bilder (nur Live-URLs, die 200 liefern)
IMG = {
    "team": ("2026/10/carcura-team-alexander-richy.webp", "Alex und Richy von Carcura, Fahrzeugaufbereitung in Walterschen im Westerwald", 1136, 1280),
    "alex": ("2026/10/carcura-team-alexander-portrait.jpg", "Alexander Fuchs, Mitinhaber der Carcura GbR, in Walterschen", 900, 1200),
    "richy": ("2026/10/carcura-team-richy-portrait.jpg", "Richy Schumacher, Mitinhaber der Carcura GbR, in Walterschen", 900, 1200),
    "m2_front": ("2026/12/carcura-bmw-m2-front.webp", "BMW M2 G87 mit Vorwäsche-Schaum bei Carcura in Walterschen", 1080, 1918),
    "m2_heck": ("2026/12/carcura-bmw-m2-heck.webp", "Heck eines BMW M2 G87 beim Einschäumen, Handwäsche bei Carcura", 1080, 1918),
    "m2_seite": ("2026/12/carcura-bmw-m2-seite.webp", "BMW M2 G87 von der Seite mit Schaum und Felge, Außenwäsche in Walterschen", 1080, 1918),
    "m2_innen": ("2026/12/carcura-bmw-m2-innen.webp", "Cockpit und Lenkrad eines BMW M2 G87 nach der Innenreinigung bei Carcura", 1080, 1918),
    "tank_v": ("2026/11/carcura-tankklappe-vorher.webp", "Tankklappe eines Ford, vorher", 1080, 1918),
    "tank_n": ("2026/11/carcura-tankklappe-nachher.webp", "Tankklappe eines Ford, nachher", 1080, 1918),
    "ford_innen": ("2026/11/carcura-ford-innenraum-poster.jpg", "Innenraum eines Ford nach der Innenreinigung", 720, 1280),
    "audi_tt": ("2026/11/carcura-audi-tt-politur-keramik-walterschen.webp", "Audi TT nach Politur und Keramikversiegelung in Walterschen", 1080, 1919),
    "m2_v": ("2026/10/carcura-bmw-m2-front-vorher-hd.webp", "Front eines BMW M2 G87, vorher", 720, 1280),
    "m2_n": ("2026/10/carcura-bmw-m2-front-nachher-hd.webp", "Front eines BMW M2 G87, nachher", 720, 1280),
    "opel": ("2026/11/carcura-opel-heck-lack-poster.jpg", "Heck eines weißen Opel nach der Politur", 720, 1280),
    "weiss": ("2026/11/carcura-weisser-lack-halle-glanz.webp", "Glänzender weißer Lack nach der Politur", 1080, 1918),
    "ford_schaum": ("2026/11/carcura-ford-schaum-vorwaesche.webp", "Ford in Schaum bei der Vorwäsche", 1080, 1918),
    "cockpit": ("2026/10/carcura-innenreinigung-cockpit-hd.webp", "Cockpit nach der Innenreinigung", 721, 1280),
    "felge": ("2026/11/carcura-felge-felgenreiniger-schaum.webp", "Felge mit Felgenreiniger-Schaum", 1080, 1920),
    "schwarz": ("2026/10/carcura-schwarzer-lack-spiegelung-hd.webp", "Spiegelung im schwarzen Lack", 720, 1280),
    "a6": ("2026/10/carcura-audi-a6-westerwald-hd.webp", "Audi A6 nach der Aufbereitung im Westerwald", 720, 1280),
    "sitz_v": ("2026/10/img_1689.webp", "Sitzrahmen und Fußraum, vorher", 723, 1280),
    "sitz_n": ("2026/10/img_1690.webp", "Sitzrahmen und Fußraum, nachher", 721, 1280),
    "porsche": ("2026/06/IMG_1962-1-scaled.jpeg", "Porsche-Heck mit rosa Schaum bei der Vorwäsche", 1440, 2560),
    "bmw3": ("2026/10/carcura-video-poster.jpg", "Weißer BMW 3er nach der Aufbereitung bei Carcura", 720, 1280),
    "politur": ("2026/10/carcura-politur-schwarzer-lack-hd.webp", "Maschinenpolitur am schwarzen Lack eines BMW M2 G87 vor der Keramikversiegelung", 720, 1280),
    "abperl": ("2026/10/carcura-keramik-abperleffekt-hd.webp", "Wasser perlt nach der Keramikversiegelung vom Lack ab", 720, 1280),
    "niere_v": ("2026/10/635f7551-da78-4944-8c59-54b266326336-576x1024.jpeg", "BMW M2 G87 Frontniere vorher: Wasserflecken und Schmutz", 576, 1024),
    "niere_n": ("2026/10/9f8682c3-03c3-46ce-a152-94b734841ac2-576x1024.jpeg", "BMW M2 G87 Frontniere nachher: sauber, glänzend, ohne Wasserflecken", 576, 1024),
    "e300": ("2026/11/carcura-mercedes-e300-leasingrueckgabe-768x1024.jpg", "Schwarzer Mercedes E 300 de nach der Aufbereitung bei Carcura", 768, 1024),
}
LOGO = U + "2026/11/carcura-logo-weiss.webp"


def img(key, cls="", eager=False, sizes="(min-width: 900px) 40vw, 90vw"):
    src, alt, w, h = IMG[key]
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return f'<img src="{U}{src}" alt="{escape(alt)}" width="{w}" height="{h}" {load} decoding="async"{f" class={cls!r}" if cls else ""}>'


# ---------------------------------------------------------------- Preise v5 (PREISE-V5.txt, gültig ab 05.01.2027)
# km = Klein bis Mittel, gr = Groß (SUV, Van), wm = Wohnmobil (bis 7,5 m | über 7,5 m) oder Text
P = {
    "aussen": (130, 130, "200"),
    "innen": (180, 180, "320|370"),
    "ia": (270, 270, "480|540"),
    "kpol": (650, 750, "1020|1230"),
    "pol1": (480, 570, "750|960"),
    "pol2": (750, 890, "auf Anfrage"),
    "ker": (990, 1190, "1790|2290"),
    "ker2": (1290, 1490, "auf Anfrage"),
    "felgker": (230, 250, "auf Anfrage"),
    "scheibker": (120, 140, "auf Anfrage"),
    "scheinw": (90, 90, "auf Anfrage"),
    "polster": (70, 70, "auf Anfrage"),
    "tier": (40, 40, "auf Anfrage"),
    "ozon": (50, 50, "auf Anfrage"),
    "leder": (50, 50, "auf Anfrage"),
    "sitz": (60, 60, "auf Anfrage"),
    "fleckgeruch": (140, 140, "auf Anfrage"),
    "notfall": (200, 200, "auf Anfrage"),
    "lederversieg": (40, 40, "auf Anfrage"),
    "motor": (90, 90, "auf Anfrage"),
    "abo_a": (100, 100, "auf Anfrage"),
    "abo_i": (130, 130, "auf Anfrage"),
    "abo_ia": (200, 200, "auf Anfrage"),
    "abo_k": (120, 120, "auf Anfrage"),
    "abo_ki": (230, 230, "auf Anfrage"),
}


def fmt(v):
    return f"{int(v):,}".replace(",", ".") + " €"


def price(key=None, *, fixed=None, ab=True, suffix=""):
    """Preis-Element. Mit key reagiert es auf die Fahrzeugklasse (carcura.js)."""
    if fixed is not None:
        return f'<span class="price">{"<small>ab</small>" if ab else ""}<b class="num">{fixed}</b>{suffix}</span>'
    km, gr, wm = P[key]
    return (f'<span class="price"><small>ab</small><b><span class="price__val num" data-km="{km}" data-gr="{gr}" '
            f'data-wm="{wm}">{fmt(km)}</span></b>{suffix}</span>')


LEGAL = ("Endpreise. Als Kleinunternehmer nach § 19 UStG weisen wir keine Umsatzsteuer aus. "
         "Ab-Preise bei normaler Verschmutzung, gültig ab 05.01.2027. Den verbindlichen Preis nennen wir dir vor dem Termin, nach einer kostenlosen Besichtigung. "
         "Ab 500 € 50 % Anzahlung bei Terminbestätigung.")

INCL_AUSSEN = ["Vorwäsche mit Schaum, Handwäsche mit zwei Eimern", "Felgen innen und außen, Reifen, Radschrauben", "Radhausschalen",
               "Einstiege, Tür- und Kofferraumfalze, Tankdeckel", "Insekten und Teer", "Scheiben außen, Spiegel",
               "Trocknen mit Tuch und Luft", "Sprühversiegelung, 12 Monate Haltbarkeit"]
INCL_INNEN = ["Saugen bis in jede Fuge: Sitze, Teppich, Kofferraum", "Armaturen, Mittelkonsole, Lüftungsdüsen",
              "Türverkleidungen, Türtaschen, Gurte", "Kunststoffpflege", "Scheiben und Spiegel innen", "Fußmatten reinigen",
              "Leichte Flecken im Polster"]


# ---------------------------------------------------------------- Seitenregister
# (datei, navtitel, gruppe, stufe)  stufe: voll = ausgearbeitet, vorlage = Ableitung mit echtem Hauptinhalt
PAGES = []
def page(slug, title, group, level):
    def deco(fn):
        PAGES.append(dict(slug=slug, title=title, group=group, level=level, fn=fn))
        return fn
    return deco


# Reihenfolge nach Wichtigkeit (Wunsch Alex 14.12.): Anfragen ganz oben
NAV = [("anfragen", "Anfragen"), ("leistungen", "Leistungen & Preise"), ("firmenkunde", "Händler & Firmen"),
       ("wohnmobil-aufbereitung", "Wohnmobil"), ("hol-und-bringservice", "Hol- & Bringservice"), ("galerie", "Galerie"), ("ueber-uns", "Über uns")]


def href(slug):
    return f"{slug}.html"


ICON = {
    "wa": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 8.8c0 3 2.7 6 6 6.2l1.2-1.4-2-1-1 .9c-1-.5-2-1.5-2.5-2.5l.9-1-1-2z"/></svg>',
    "tel": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h3.2l1.6 4.2-2 1.3a11 11 0 0 0 7.2 7.2l1.3-2 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    "close": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    "drag": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>',
    "star": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
}


def stars():
    return f'<span class="stars" role="img" aria-label="5 von 5 Sternen">{ICON["star"] * 5}</span>'


# ---------------------------------------------------------------- Rahmen
def head(title, desc):
    return f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0d0e10">
<link rel="preload" href="fonts/archivo-wdth.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://carcura.info">
<link rel="stylesheet" href="assets/carcura.css">
<script>document.documentElement.classList.add('js')</script>
<script src="assets/carcura.js" defer></script>
</head>
"""


def proto_bar():
    return ('<div class="proto" role="note"><div class="wrap"><span>Prototyp Relaunch 2027 · nicht live · Preise Stand v5 (gültig ab 05.01.2027)</span>'
            '<a href="index.html">Alle Seiten im Überblick</a></div></div>')


def trustbar():
    return f"""<div class="trustbar"><div class="wrap trustbar__in">
<a href="{BFA_URL}" rel="noopener" target="_blank"><img src="{BFA_IMG}" alt="{escape(BFA_ALT)}" width="240" height="527" decoding="async">Mitglied im Bundesverband Fahrzeugaufbereitung &amp; Detailing e.V.</a>
<span class="sep" aria-hidden="true"></span><span>Walterschen bei Altenkirchen</span>
<span class="sep" aria-hidden="true"></span><span>Abholung bis 10 km kostenlos</span>
</div></div>"""


def header(active):
    links = "".join(
        f'<li><a href="{href(s)}"{" aria-current=" + chr(34) + "page" + chr(34) if s == active else ""}>{t}</a></li>' for s, t in NAV if s != "anfragen")  # Desktop: Anfragen ist der gelbe Knopf rechts
    more = [("auto-innenreinigung", "Innenreinigung"), ("autopolitur", "Politur"), ("keramikversiegelung", "Keramik"),
            ("scheinwerfer-aufbereiten", "Scheinwerfer"), ("tierhaare-auto-entfernen", "Tierhaare"), ("geruch-im-auto-entfernen", "Geruch"),
            ("autositz-reinigen-flecken", "Flecken"), ("spezialreinigung-auto", "Spezialreinigung"), ("leasingrueckgabe-aufbereitung", "Leasingrückgabe"),
            ("gutschein", "Gutschein"), ("partner", "Partner")]
    sheet_links = "".join(
        f'<li><a href="{href(s)}"{" aria-current=" + chr(34) + "page" + chr(34) if s == active else ""}>{t}<span aria-hidden="true">{ICON["arrow"][:0]}</span></a></li>'
        for s, t in NAV + [("start", "Startseite")])
    sheet_more = "".join(f'<a href="{href(s)}">{t}</a>' for s, t in more)
    return f"""<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="top"><div class="wrap top__in">
<a class="logo" href="start.html"><img src="{LOGO}" alt="Carcura Fahrzeugaufbereitung – zur Startseite" width="1200" height="600"></a>
<nav class="nav" aria-label="Hauptmenü"><ul>{links}</ul></nav>
<a class="btn btn--y top__cta" href="anfragen.html">Anfragen</a>
<button class="btn btn--ghost menu-btn" type="button" aria-expanded="false" aria-controls="menu">{ICON["menu"]}Menü</button>
</div></header>
<div class="sheet" id="menu" data-open="false" aria-hidden="true">
<button class="sheet__scrim" type="button" tabindex="-1" aria-label="Menü schließen" data-close-menu></button>
<div class="sheet__panel" role="dialog" aria-modal="true" aria-label="Menü">
<div class="sheet__head"><strong>Carcura</strong><button class="btn btn--ghost sheet__close" type="button" data-close-menu>{ICON["close"]}Schließen</button></div>
<nav aria-label="Menü mobil"><ul>{sheet_links}</ul></nav>
<p class="sheet__group">Einzelne Leistungen</p><div class="sheet__more">{sheet_more}</div>
<div class="btn-row" style="margin-top:24px"><a class="btn btn--y" href="{wa('Hallo Carcura, ich möchte einen Termin anfragen.')}">{ICON["wa"]}WhatsApp</a><a class="btn" href="tel:{TEL}">{ICON["tel"]}{TEL_TXT}</a></div>
</div></div>"""


ORTE = [("fahrzeugaufbereitung-altenkirchen", "Altenkirchen"), ("fahrzeugaufbereitung-asbach", "Asbach"),
        ("fahrzeugaufbereitung-hachenburg", "Hachenburg"), ("fahrzeugaufbereitung-neuwied", "Neuwied"),
        ("fahrzeugaufbereitung-wissen", "Wissen"), ("fahrzeugaufbereitung-waldbroel", "Waldbröl"),
        ("fahrzeugaufbereitung-westerwald", "Westerwald")]


def footer():
    col = lambda items: "<ul>" + "".join(f'<li><a href="{href(s)}">{t}</a></li>' for s, t in items) + "</ul>"
    leist = [("leistungen", "Alle Preise"), ("auto-innenreinigung", "Innenreinigung"), ("autopolitur", "Autopolitur"),
             ("keramikversiegelung", "Keramikversiegelung"), ("scheinwerfer-aufbereiten", "Scheinwerfer"),
             ("autositz-reinigen-flecken", "Flecken im Sitz"), ("tierhaare-auto-entfernen", "Tierhaare"),
             ("geruch-im-auto-entfernen", "Geruch entfernen"), ("spezialreinigung-auto", "Spezialreinigung"),
             ("leasingrueckgabe-aufbereitung", "Leasingrückgabe"), ("wohnmobil-aufbereitung", "Wohnmobil")]
    firma = [("ueber-uns", "Über uns"), ("galerie", "Galerie"), ("hol-und-bringservice", "Hol- & Bringservice"),
             ("firmenkunde", "Händler & Firmen"), ("partner", "Partner"), ("gutschein", "Gutschein"), ("treuekarte", "Treuekarte"),
             ("anfragen", "Anfragen")]
    return f"""<footer class="foot"><div class="wrap">
<div class="foot__grid">
<div class="foot__brand">
<img class="logo-f" src="{LOGO}" alt="Carcura Fahrzeugaufbereitung" width="1200" height="600" loading="lazy">
<address>{ADDR.replace(" · ", "<br>")}<br><a href="tel:{TEL}">+49 170 6669516</a><br><a href="mailto:{MAIL}">{MAIL}</a></address>
<p class="muted" style="margin:0;font-size:var(--fs-xs)">{HOURS}</p>
<a class="bfa" href="{BFA_URL}" rel="noopener" target="_blank"><img src="{BFA_IMG}" alt="{escape(BFA_ALT)}" width="240" height="527" loading="lazy" decoding="async"><span>Offizielles Mitglied im Bundesverband Fahrzeugaufbereitung &amp; Detailing e.V.</span></a>
</div>
<div><h2>Leistungen</h2>{col(leist)}</div>
<div><h2>Carcura</h2>{col(firma)}</div>
<div><h2>Einzugsgebiet</h2>{col(ORTE)}</div>
<div><h2>Kontakt</h2><ul><li><a href="{wa('Hallo Carcura, ich möchte einen Termin anfragen.')}">WhatsApp</a></li><li><a href="https://www.instagram.com/_carcura_/" rel="noopener">Instagram</a></li><li><a href="https://www.tiktok.com/@_carcura_" rel="noopener">TikTok</a></li><li><a href="https://de.linkedin.com/company/carcura-gbr" rel="noopener">LinkedIn</a></li></ul></div>
</div>
<div class="foot__legal">
<a class="btn btn--cancel" href="kuendigen.html">Verträge hier kündigen</a>
<a href="abo-bedingungen.html">Abo-Bedingungen</a><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="cookie-richtlinie-eu.html">Cookie-Richtlinie</a>
<span>© 2027 Carcura GbR · Fahrzeugaufbereitung in Walterschen, Westerwald</span>
</div>
</div></footer>"""


def dock():
    return f"""<nav class="dock" aria-label="Schnellkontakt">
<a class="btn" href="tel:{TEL}">{ICON["tel"]}Anrufen</a>
<a class="btn" href="{wa('Hallo Carcura, ich möchte einen Termin anfragen.')}">{ICON["wa"]}WhatsApp</a>
<a class="btn btn--y" href="anfragen.html">Anfragen</a>
</nav>"""


def doc(slug, title, desc, body, trust=False, force_k=None):
    attrs = f' data-force-k="{force_k}"' if force_k else ""
    return (head(title, desc) + f"<body{attrs}>\n" + proto_bar() + (trustbar() if trust else "") + header(slug)
            + f'\n<main id="inhalt">\n{body}\n</main>\n' + footer() + dock() + "\n</body>\n</html>\n")


# ---------------------------------------------------------------- Bausteine
SHY = {"Fahrzeugaufbereitung": "Fahrzeug\u00adaufbereitung", "Keramikversiegelung": "Keramik\u00adversiegelung",
       "Innenreinigung": "Innen\u00adreinigung", "Auto-Innenreinigung": "Auto-Innen\u00adreinigung", "Autoaufbereitung": "Auto\u00adaufbereitung",
       "Spezialreinigung": "Spezial\u00adreinigung", "Lackkorrektur": "Lack\u00adkorrektur", "Leasingrückgabe": "Leasing\u00adrückgabe",
       "Cookie-Richtlinie": "Cookie-\u00adRichtlinie", "Abo-Bedingungen": "Abo-\u00adBedingungen", "Hochglanzpolitur": "Hochglanz\u00adpolitur"}


def shy(text):
    for k, v in SHY.items():
        text = re.sub(rf"\b{k}\b", v, text)
    return text


def words(text):
    parts = shy(text).split(" ")
    return " ".join(f'<span class="w" style="--i:{i}">{escape(w)}</span>' for i, w in enumerate(parts))


def klasse(paper=True, wm=True, title="Dein Fahrzeug"):
    btn_wm = '<button type="button" data-k="wm" aria-pressed="false">Wohnmobil<small>nach Länge</small></button>' if wm else ""
    return f"""<div class="klasse">
<span class="klasse__label" id="kl-{title[:3]}">{title}</span>
<div>
<div class="seg" role="group" aria-labelledby="kl-{title[:3]}"><span class="seg__thumb" aria-hidden="true"></span>
<button type="button" data-k="km" aria-pressed="true">Klein bis Mittel<small>Polo, Golf, A4, 3er</small></button>
<button type="button" data-k="gr" aria-pressed="false">Groß<small>SUV, Van, Oberklasse</small></button>
{btn_wm}</div>
<div class="seg seg--sub" role="group" aria-label="Länge des Wohnmobils" hidden><span class="seg__thumb" aria-hidden="true"></span>
<button type="button" data-l="1" aria-pressed="true">bis 7,5 m</button><button type="button" data-l="2" aria-pressed="false">über 7,5 m</button></div>
</div>
<p class="klasse__hint" data-klasse-hint aria-live="polite">Wäsche und Innenraum kosten bei jedem PKW gleich. Die Größe zählt bei Politur und Keramik.</p>
</div>"""


def klasse_bar():
    return f'<div class="klasse-bar paper"><div class="wrap">{klasse()}</div></div>'


def prow(name, key=None, desc="", incl=None, link=None, tag="", meta="", fixed=None, ab=True, suffix="", cta=True, req=None):
    h = f'<a href="{href(link)}">{name}</a>' if link else name
    pr = price(key, fixed=fixed, ab=ab, suffix=suffix)
    det = ""
    if incl:
        det = f'<details><summary>Was drin ist</summary><ul class="incl">{"".join(f"<li>{escape(i)}</li>" for i in incl)}</ul></details>'
    actions = ""
    if cta:
        msg = req or f"Hallo Carcura, ich interessiere mich für: {re.sub('<[^>]+>', '', name)}."
        actions = f'<div class="prow__actions"><a class="btn btn--ink" href="anfragen.html">Anfragen</a><a class="btn" href="{wa(msg)}">{ICON["wa"]}Kontakt per WhatsApp</a></div>'
    return f"""<li class="prow"><div><h3>{h}{f'<span class="tag">{tag}</span>' if tag else ''}</h3>{f'<p class="prow__meta">{meta}</p>' if meta else ''}</div>
<div class="prow__price">{pr}</div>{f'<p class="prow__desc">{desc}</p>' if desc else ''}{det}{actions}</li>"""


def plist(rows, dark=False):
    return f'<ul class="plist{" plist--dark" if dark else ""}">{"".join(rows)}</ul>'


def ba(before, after, label="Vorher und nachher vergleichen", start=50):
    b, a = IMG[before], IMG[after]
    return f"""<div class="ba" style="--pos:{start}%">
<img src="{U}{b[0]}" alt="{escape(b[1])}" width="{b[2]}" height="{b[3]}" loading="lazy" decoding="async">
<img class="ba__after" src="{U}{a[0]}" alt="{escape(a[1])}" width="{a[2]}" height="{a[3]}" loading="lazy" decoding="async">
<span class="ba__tag ba__tag--b">Vorher</span><span class="ba__tag ba__tag--a">Nachher</span>
<span class="ba__line" aria-hidden="true"></span>
<input type="range" min="0" max="100" value="{start}" aria-label="{escape(label)}">
<span class="ba__knob" aria-hidden="true">{ICON["drag"]}</span>
</div>"""


REVIEWS = [
    ("War heute mit meinem Audi A7 dort. Ich bin sehr begeistert von der innenraum aufbereitung. Sieht aus wie ein neuwagen. …", "Audi A7, Innenraumaufbereitung, Nov. 2026"),
    ("… super beeindruckend was die jungs aus meinem alten lack rausgeholt haben und die keramikversieglung ist wirklich ein MUSS.", "Audi TT 8n, Politur und Keramik, Nov. 2026"),
    ("… sie haben mein Auto wieder zum glänzen gebracht, von innen – sowie außen. Professionell, detailverliebt, präzise, kompetent, zuverlässig …", "BMW 1er, innen und außen, Okt. 2026"),
    ("Nach Terminabsprache wurde das Fahrzeug pünktlich geholt und sogar schneller gebracht als abgesprochen. Gerne wieder", "Hol- und Bringservice, Aug. 2026"),
]
REVIEWS_KER = [
    ("… super beeindruckend was die jungs aus meinem alten lack rausgeholt haben und die keramikversieglung ist wirklich ein MUSS.", "Audi TT 8n · Politur & Keramik · Nov. 2026"),
    ("Ich war mit meinem M2 G87 bei Carcura für eine Keramikversiegelung und bin mit dem Ergebnis wirklich super zufrieden!", "BMW M2 G87 · Keramik · Okt. 2026"),
    ("Mein Auto wurde professionell versiegelt und das Ergebnis ist wirklich top. … Man merkt einfach, dass hier Wert auf saubere Arbeit und Details gelegt wird.", "Keramikversiegelung · Aug. 2026"),
]


def reviews(items=REVIEWS, title="4,8 von 5 bei Google."):
    q = "".join(f'<li>{stars()}<blockquote><p>„{escape(t)}“</p></blockquote><cite>{escape(c)}</cite></li>' for t, c in items)
    return f"""<section class="section" aria-labelledby="rev-h"><div class="wrap reviews">
<div class="score"><h2 id="rev-h" class="sr-only">Bewertungen</h2><b>4,8</b><span>{stars()}</span><p class="muted" style="margin:0">von 5 · 19 Bewertungen bei Google. Wörtlich übernommen, nur mit „…“ gekürzt.</p>
<span class="check">Zahl vor Livegang live prüfen</span>
<a class="link" href="https://www.google.com/search?q=Carcura+Walterschen+Bewertungen" rel="noopener">Alle Bewertungen bei Google</a></div>
<ul class="quotes">{q}</ul>
</div></section>"""


def faq_live(src, pick=None, fix=None, drop=(), extra=None, paper=False, title="Häufige Fragen"):
    """FAQ aus Live-Texten. pick = Liste von Fragen-Anfängen (Reihenfolge), fix = {Frage-Anfang: neue Antwort}."""
    items = LIVE["faqs"].get(src, [])
    out = []
    for q, a in items:
        if any(q.startswith(d) for d in drop):
            continue
        if pick and not any(q.startswith(p) for p in pick):
            continue
        for k, v in (fix or {}).items():
            if q.startswith(k):
                a = v
        out.append((q, a))
    if pick:
        out.sort(key=lambda qa: next(i for i, p in enumerate(pick) if qa[0].startswith(p)))
    out += extra or []
    for q, a in out:
        assert not re.search(r"\b(145|349|549|700|900|69|119|169|229|245|800|59|79|49|179|150)\s?€", a), f"Alter Preis in FAQ: {q} → {a[:80]}"
        assert "Waschset" not in a and "31.12.2026" not in a, f"Abgelaufene Aktion in FAQ: {q}"
    det = "".join(f'<details><summary>{escape(q)}</summary><div class="a"><p>{escape(a)}</p></div></details>' for q, a in out)
    return f"""<section class="section{' paper' if paper else ''}" aria-labelledby="faq-h"><div class="wrap">
<div class="section-head"><h2 id="faq-h">{title}</h2></div>
<div class="faq">{det}</div></div></section>"""


def steps(items, row=True, n=None):
    li = "".join(f"<li><div><h3>{t}</h3><p>{d}</p></div></li>" for t, d in items)
    return f'<ol class="steps{" steps--row" if row else ""}" style="--n:{n or len(items)}">{li}</ol>'


def close(title="Schreib uns kurz. Du bekommst ein faires Angebot.", text="Per WhatsApp, Telefon oder Formular. Wir melden uns meist am selben Tag.", wa_text="Hallo Carcura, ich möchte einen Termin anfragen."):
    return f"""<section class="close" aria-labelledby="close-h"><div class="wrap close__in">
<h2 id="close-h">{title}</h2>
<div style="display:grid;gap:16px"><p class="lead" style="margin:0">{text}</p>
<div class="btn-row"><a class="btn btn--y" href="{wa(wa_text)}">{ICON["wa"]}Kontakt per WhatsApp</a><a class="btn" href="anfragen.html">Anfrage senden</a><a class="btn btn--ghost" href="tel:{TEL}">{ICON["tel"]}{TEL_TXT}</a></div>
<p class="addr">{ADDR} · {HOURS}</p></div>
</div></section>"""


def spec(rows, title="Carcura", stamp="Datenblatt 2027"):
    """Datenblatt: Label links, Wert rechts. Nur belegte Werte eintragen."""
    dl = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in rows)
    return f'<div class="spec"><p class="spec__head"><b>{title}</b><span>{stamp}</span></p><dl>{dl}</dl></div>'


SPEC_CARCURA = [
    ("Standort", "Walterschen bei Altenkirchen"),
    ("Inhaber", "Alex &amp; Richy"),
    ("Verband", "Mitglied BFA 2027"),
    ("Google", '4,8 ★ <span class="check">Zahl live prüfen</span>'),
    ("Besichtigung", "kostenlos, bei uns oder bei dir"),
    ("Abholung", "bis 10 km gratis"),
    ("Termine", "abends und samstags"),
]

# Echte Google-Zitate (wie REVIEWS / REVIEWS_KER), je mit Leistungs-Etikett
REVIEWS_BAND = [
    ("Innenraum", REVIEWS[0]), ("Politur + Keramik", REVIEWS[1]), ("Innen + außen", REVIEWS[2]),
    ("Keramik", REVIEWS_KER[1]), ("Hol- und Bringservice", REVIEWS[3]), ("Keramik", REVIEWS_KER[2]),
]


def reviews_band(items=REVIEWS_BAND, title="Was Kunden sagen."):
    li = "".join(f'<li><span class="rtag">{escape(tag)}</span>{stars()}<blockquote><p>„{escape(t)}“</p></blockquote><cite>{escape(c)}</cite></li>' for tag, (t, c) in items)
    return f"""<section class="section" aria-labelledby="rb-h"><div class="wrap">
<div class="rband__head"><h2 id="rb-h">{title}</h2>
<p class="rband__meta">{stars()} 4,8 von 5 · 19 Bewertungen bei Google <span class="check">Zahl live prüfen</span> <a class="link" href="https://www.google.com/search?q=Carcura+Walterschen+Bewertungen" rel="noopener">Alle bei Google</a></p></div>
<ul class="rband" tabindex="0" aria-label="Google-Bewertungen, seitlich scrollen">{li}</ul>
<p class="note" style="margin:0">Wörtlich übernommen, nur mit „…“ gekürzt.</p>
</div></section>"""


ANFRAGE_OPTS = ["Innenreinigung", "Außenreinigung", "Innen- und Außenreinigung", "Politur", "Keramikversiegelung", "Wohnmobil",
                "Flecken, Tierhaare oder Geruch", "Händler oder Firma", "Gutschein", "Etwas anderes"]


def anfrage_form(p="a", opts=ANFRAGE_OPTS):
    """Kurzes Anfrageformular: Worum geht es, Name, Telefon, optional Fahrzeug/Wunsch. Prototyp: sendet nichts."""
    ch = "".join(f'<label class="choice"><input type="radio" name="leistung" value="{escape(o)}"><span>{o}</span></label>' for o in opts)
    return f"""<form class="form" data-proto novalidate>
<fieldset><legend>Worum geht es?</legend><div class="choices">{ch}</div></fieldset>
<div class="grid-2">
<div class="field" data-req="Bitte gib deinen Namen an."><label for="{p}-name">Name</label><input class="input" id="{p}-name" name="name" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
<div class="field" data-req="Bitte gib eine Nummer für Rückruf oder WhatsApp an."><label for="{p}-tel">Telefon oder WhatsApp</label><input class="input" id="{p}-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" required><span class="err" aria-live="polite"></span></div>
</div>
<div class="field"><label for="{p}-msg">Fahrzeug und Wunsch <span class="hint">(optional)</span></label><textarea class="textarea" id="{p}-msg" name="msg" rows="3" placeholder="z. B. VW Golf, Hundehaare im Kofferraum, gern abholen …"></textarea></div>
<p class="note">Wir nutzen deine Angaben nur für diese Anfrage. <a href="datenschutz.html">Datenschutz</a></p>
<div><button class="btn btn--ink" type="submit">Anfrage senden</button></div>
</form>
<div class="form-done" tabindex="-1" hidden><b>Danke, deine Anfrage ist da.</b> Wir melden uns meist noch am selben Tag. (Prototyp: Es wurde nichts gesendet.)</div>"""


def pagehead(crumb, h1, lead, aside="", media=None, from_key=None, from_fixed=None, from_label="", ctas=True, wa_text=None):
    fr = ""
    if from_key or from_fixed:
        fr = f'<div class="from">{price(from_key, fixed=from_fixed)}<small>{from_label}</small></div>'
    btns = ""
    if ctas:
        btns = (f'<div class="btn-row"><a class="btn btn--y" href="{wa(wa_text or "Hallo Carcura, ich möchte einen Termin anfragen.")}">{ICON["wa"]}Kontakt per WhatsApp</a>'
                f'<a class="btn" href="anfragen.html">Anfrage senden</a></div>')
    right = ""
    if media:
        right = f'<div class="pagehead__media"><figure class="frame light" style="margin:0">{img(media, eager=True)}</figure></div>'
    elif aside:
        right = f'<div class="pagehead__aside">{aside}</div>'
    return f"""<section class="pagehead"><div class="wrap">
<p class="crumbs"><a href="start.html">Start</a> / {crumb}</p>
<div class="pagehead__grid{' pagehead__grid--media' if media else ''}">
<div><h1 class="words">{words(h1)}</h1><p class="lead">{lead}</p>
<div style="display:grid;gap:20px;margin-top:28px">{fr}{btns}</div></div>
{right}
</div></div></section>"""


def related(items, title="Passt gut dazu."):
    rows = "".join(f'<a class="path" href="{href(s)}"><h3>{t}</h3><p>{d}</p>{price(k) if k else ""}</a>' for s, t, d, k in items)
    return f'<section class="section--tight section" aria-labelledby="rel-h"><div class="wrap"><div class="section-head"><h2 id="rel-h">{title}</h2></div><div class="paths">{rows}</div></div></section>'


def bullets(items):
    return '<ul class="bullets">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def prices_section(title, lead, rows, note=LEGAL, anchor="preise"):
    return f"""<section class="section paper" id="{anchor}" aria-labelledby="{anchor}-h"><div class="wrap">
<div class="section-head"><h2 id="{anchor}-h">{title}</h2><p class="lead">{lead}</p></div>
{plist(rows)}
<p class="legal">{note}</p></div></section>"""


def build():
    import seiten  # noqa: F401  (registriert alle Seiten über @page)
    css = (DESIGN / "tokens.css").read_text(encoding="utf-8") + "\n" + (Q / "components.css").read_text(encoding="utf-8")
    (OUT / "assets").mkdir(exist_ok=True)
    (OUT / "assets" / "carcura.css").write_text(css, encoding="utf-8")
    for p in PAGES:
        html = p["fn"]()
        (OUT / f"{p['slug']}.html").write_text(html, encoding="utf-8")
    print(f"{len(PAGES)} Seiten gebaut → {OUT}")


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(Q))
    sys.modules["build"] = sys.modules["__main__"]
    build()
