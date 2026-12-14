"""Wohnmobil-Seite (ID 1115) neu: Fassung „jetzt" (Preise 2026) und „2027" (ab 05.01.2027).

Aufruf: python3 seite_wohnmobil.py 2026|2027 <ausgabe.html>
"""
import json
import sys
from urllib.parse import quote

from bausteine import WOMO, INNEN, OZON, TIERHAARE, KERAMIK, eur

JAHR = sys.argv[1]
NEU = JAHR == '2027'
WA = 'https://wa.me/491706669516?text=' + quote(
    'Hallo Carcura, ich interessiere mich für eine Keramikversiegelung bzw. Aufbereitung für mein Wohnmobil.\nModell: \nLänge: \nBaujahr: ')


def anfrage(leistung):
    return '/anfragen/?leistung=' + quote(leistung)


def ab(n):
    return f'<i>ab</i>{eur(n)}'


def laenge(t):
    """Preis nach Länge: zeigt ohne Wahl den kleinsten Ab-Preis, nach Wahl den passenden."""
    if len(set(t)) == 1:
        return ab(t[0])
    return f'<span class="cw-p" data-l1="{t[0]}" data-l2="{t[1]}" data-l3="{t[2]}">{ab(t[0])}</span>'


def zeile(titel, text, preis, link, track='anfrage', label='Anfragen'):
    return (f'<div class="cc-lp__row"><div><b>{titel}</b><small>{text}</small></div><div class="cc-lp__row-p">{preis}</div>'
            f'<a href="{link}" data-cc-track="{track}" data-cc-location="preis">{label}</a></div>')


# ---------------------------------------------------------------- Preise je Fassung
if NEU:
    W = {n: t for n, t in WOMO}
    AUSSEN, IN, IA = W['Handwäsche außen inkl. Sprühversiegelung'], W['Innen komplett'], W['Innen + Außen komplett']
    POL, KPOL, KER = W['Hochglanzpolitur + Versiegelung'], W['Komplett + Politur'], W['Keramik inkl. Politur']
    HERO_P, HERO_TXT = ab(KER[0]), f'Keramik inklusive Politur · Reinigung ab {eur(AUSSEN[0])}'
    HAUPT = 'Wohnmobil innen & außen komplett'
    PREIS_TXT = (f'Die Handwäsche außen kostet ab {AUSSEN[0]} €, innen und außen komplett ab {IA[0]} € '
                 f'(bis 6 m), Keramik inklusive Politur ab {KER[0]} €. Den Endpreis bestätigen wir nach Länge und Zustand vor dem Termin.')
    zeilen = [
        zeile('Keramik inklusive Politur', 'Unsere Empfehlung: Wäsche, Kneten, Politur und Keramik auf Lack und GFK. Wird in der Halle aufgetragen und härtet dort aus.', laenge(KER), anfrage('Andere Wünsche')),
        zeile('Handwäsche außen', 'Von Hand inklusive Dach, Klappen, Felgen und Sprühversiegelung. Ein Preis für jede Länge.', ab(AUSSEN[0]), anfrage('Wohnmobil Handwäsche außen')),
        zeile('Innen komplett', 'Schränke, Schubladen, Küche, Bad, Polster, Böden, Fenster, Rollos und Fahrerhaus.', laenge(IN), anfrage(HAUPT)),
        zeile('Innen &amp; außen komplett', 'Beides an einem Termin – das Paket für den Saisonstart.', laenge(IA), anfrage(HAUPT)),
        zeile('Politur + Versiegelung', 'Matte, kreidende Wände bekommen ihren Glanz zurück, danach versiegelt.', laenge(POL), anfrage('Andere Wünsche')),
        zeile('Komplett + Politur', 'Innen komplett und außen poliert – ideal vor dem Verkauf.', laenge(KPOL), anfrage('Andere Wünsche')),
        zeile('Ozonbehandlung', 'Gegen Geruch in Polstern und Lüftung, zusammen mit der Innenreinigung.', f'<i>+</i>{eur(OZON)}', '/geruch-im-auto-entfernen/', 'intern', 'Mehr dazu'),
        zeile('Tierhaare', 'Hunde- und Katzenhaare aus Teppich und Polstern, zusammen mit der Innenreinigung.', f'<i>+</i>{eur(TIERHAARE)}', anfrage(HAUPT)),
        zeile('Andere Wünsche', 'Wohnwagen, Transporter oder nur einzelne Bereiche – nach Absprache.', 'individuell', anfrage('Andere Wünsche')),
    ]
    LACK = f'ab {eur(KER[0])}'
    WAHL = ('<div class="cw-len cc-rv" role="group" aria-label="Länge deines Wohnmobils"><p>Wie lang ist dein Wohnmobil?</p>'
            '<button type="button" value="1" aria-pressed="false"><b>bis 6 m</b><span>Kastenwagen</span></button>'
            '<button type="button" value="2" aria-pressed="false"><b>6 bis 7,5 m</b><span>Teilintegriert, Alkoven</span></button>'
            '<button type="button" value="3" aria-pressed="false"><b>über 7,5 m</b><span>nach Absprache</span></button></div>')
    WEGE = [('Lackschutz', 'Keramik auf Lack und GFK: Schmutz und Regenstreifen haften schlechter, die Wäsche geht schneller.', LACK),
            ('Saisonstart', 'Muffig nach dem Winter, außen Staub und Grünbelag. Wir machen innen und außen alles sauber.', f'ab {eur(IA[0])}'),
            ('Verkauf', 'Für Fotos und Besichtigung zählt der erste Eindruck. Innen komplett, außen poliert.', f'ab {eur(KPOL[0])}')]

    MEHR = [('/geruch-im-auto-entfernen/', 'Geruch entfernen', 'Ozon und Tierhaare', f'ab {eur(INNEN + OZON)}'),
            ('/auto-innenreinigung/', 'Auto-Innenreinigung', 'Ein Preis für jeden PKW', f'ab {eur(INNEN)}'),
            ('/keramikversiegelung/', 'Keramikversiegelung', 'Inklusive Politur', f'ab {eur(KERAMIK[0])}')]
    ANGEBOTE = [('Wohnmobil Handwäsche außen', AUSSEN[0]), ('Wohnmobil innen komplett', IN[0]), ('Wohnmobil innen und außen komplett', IA[0]),
                ('Wohnmobil Politur und Versiegelung', POL[0]), ('Wohnmobil komplett mit Politur', KPOL[0]), ('Wohnmobil Keramikversiegelung inklusive Politur', KER[0])]
else:
    HERO_P, HERO_TXT = 'nach Fotos', f'Keramik inklusive Politur · Reinigung ab {eur(245)}'
    HAUPT = 'Wohnmobil-Komplettreinigung'
    PREIS_TXT = ('Innen und außen Basic beginnt bei 245 €, die Komplettreinigung bis zur letzten Schublade bei 800 €. '
                 'Politur und Keramik rechnen wir nach Fotos. Den Endpreis bestätigen wir nach Länge und Zustand vor dem Termin.')
    zeilen = [
        zeile('Keramikversiegelung inklusive Politur', 'Unsere Empfehlung: Wäsche, Kneten, Politur und Keramik auf Lack und GFK – Angebot nach Fotos.', 'nach Fotos', WA, 'whatsapp', 'Fotos schicken'),
        zeile('Wohnmobil-Komplettreinigung', 'Innen bis zur letzten Schublade, außen von Hand inklusive Dach.', ab(800), anfrage(HAUPT)),
        zeile('Wohnmobil Basic innen &amp; außen', 'Innen gesaugt und gewischt, Fahrerhaus wie beim PKW, außen Handwäsche – ohne Schränke, Küche und Bad im Detail.', ab(245), anfrage('Wohnmobil Basic')),
        zeile('Politur fürs Wohnmobil', 'Matte, kreidende Wände bekommen ihren Glanz zurück. Angebot nach Fotos.', 'nach Fotos', WA, 'whatsapp', 'Fotos schicken'),
        zeile('Ozonbehandlung', 'Gegen Geruch in Polstern und Lüftung – ideal nach dem Winterlager.', ab(59), '/geruch-im-auto-entfernen/', 'intern', 'Mehr dazu'),
        zeile('Tierhaarentfernung', 'Hunde- und Katzenhaare aus Teppich und Polstern.', ab(69), anfrage('Tierhaarentfernung')),
        zeile('Andere Wünsche', 'Wohnwagen, Transporter oder nur einzelne Bereiche – nach Absprache.', 'individuell', anfrage('Andere Wünsche')),
    ]
    WAHL = ''
    LACK = 'nach Fotos'
    WEGE = [('Lackschutz', 'Keramik auf Lack und GFK: Schmutz und Regenstreifen haften schlechter, die Wäsche geht schneller.', LACK),
            ('Saisonstart', 'Muffig nach dem Winter, außen Staub und Grünbelag. Wir machen innen und außen alles sauber.', f'ab {eur(245)}'),
            ('Verkauf', 'Für Fotos und Besichtigung zählt der erste Eindruck. Bis zur letzten Schublade sauber.', f'ab {eur(800)}')]

    MEHR = [('/geruch-im-auto-entfernen/', 'Geruch entfernen', 'Ozon und Tierhaare', f'ab {eur(59)}'),
            ('/auto-innenreinigung/', 'Auto-Innenreinigung', 'Normal oder detailliert', f'ab {eur(90)}'),
            ('/keramikversiegelung/', 'Keramikversiegelung', 'Inklusive Politur', f'ab {eur(700)}')]
    ANGEBOTE = [('Wohnmobil Basic innen und außen', 245), ('Wohnmobil-Komplettreinigung', 800)]

VORTEILE = [
    ('Regenstreifen haften kaum', 'Die schwarzen Streifen unter Fenstern, Leisten und Dachkanten finden schlechter Halt und lassen sich meist einfach abwaschen.'),
    ('Wäsche geht schneller', 'Wasser perlt ab und nimmt den Schmutz mit. Weniger schrubben, weniger Zeit auf der Leiter.'),
    ('Schutz vor Sonne', 'Die Versiegelung schützt Lack und GFK vor UV-Licht. Die Wände kreiden und vergilben langsamer.'),
    ('Insekten lösen sich leichter', 'Mücken, Baumharz und Vogelkot gehen nach dem Urlaub leichter ab – ohne Kratzen.'),
    ('Werterhalt', 'Glänzende Wände ohne Streifen. Beim Verkauf oder bei der Rückgabe zählt der erste Eindruck.'),
    ('Schonend für Dichtungen', 'Weil sich Schmutz leichter löst, brauchst du keine scharfen Reiniger, die Gummi und Acrylfenster angreifen.'),
]

SO_GEHTS = [
    ('1 · Waschen', 'Handwäsche inklusive Dach. Regenstreifen, Insekten und Grünbelag kommen runter.'),
    ('2 · Kneten', 'Festsitzender Schmutz und Flugrost werden mit Knete aus dem Lack geholt.'),
    ('3 · Polieren', 'Die matte, kreidende Schicht kommt runter – damit unter der Keramik nichts eingeschlossen wird.'),
    ('4 · Versiegeln', 'Die Keramik tragen wir Fläche für Fläche auf Lack und GFK auf.'),
    ('5 · Aushärten', 'In unserer Halle, geschützt vor Regen und Staub. Darum dauert eine Keramik mehrere Tage.'),
    ('6 · Übergabe', 'Wir gehen das Ergebnis mit dir durch und erklären, wie du danach richtig wäschst.'),
]

PROBLEME = [
    ('Schwarze Regenstreifen', 'Unter Fenstern, Leisten und Dachkanten. Wir lösen sie von Hand – mit Keramik kommen sie deutlich langsamer wieder.'),
    ('Matte, kreidende Wände', 'GFK und Lack werden mit der Zeit stumpf. Eine Politur holt den Glanz zurück, die Versiegelung hält ihn.'),
    ('Insekten an Front und Alkoven', 'Nach dem Urlaub kleben sie fest. Wir weichen sie ein und lösen sie, ohne zu kratzen.'),
    ('Grünbelag auf dem Dach', 'Laub, Moos und Algen um Dachluken und Ränder. Das Dach waschen wir von Hand mit.'),
    ('Muffiger Geruch', 'Nach dem Winterlager riecht es oft. Polster, Böden und Lüftung reinigen wir, auf Wunsch mit Ozon.'),
    ('Fahrerhaus', 'Lenkrad, Cockpit, Sitze und Scheiben – wie bei einer PKW-Innenreinigung.'),
]

FAQ = [
    ('Lohnt sich Keramik fürs Wohnmobil?', 'Ja – deshalb haben wir bisher jedes Wohnmobil bei uns keramikversiegelt. Ein Wohnmobil steht viel draußen und hat große Flächen. Schmutz, Regenstreifen und Insekten haften schlechter, die Wäsche geht leichter und Lack und GFK sind vor Sonne geschützt. Vorher polieren wir, damit unter der Versiegelung keine Kratzer und kein Grauschleier eingeschlossen werden.'),
    ('Was kostet eine Wohnmobil-Aufbereitung?', PREIS_TXT),
    ('Wie groß darf mein Wohnmobil sein?', 'In unsere Halle passen Fahrzeuge bis 4 m Höhe und 7 m Länge. Ist dein Wohnmobil länger, sprich uns vorher an – wir finden eine Lösung.'),
    ('Wie lange dauert es?', 'Wäsche und Innenreinigung schaffen wir je nach Größe meist an einem Tag. Politur und Keramik brauchen mehrere Tage, weil die Versiegelung in der Halle aushärten muss.'),
    ('Wie wasche ich das Wohnmobil nach der Keramik?', 'Von Hand mit pH-neutralem Shampoo und weichem Schwamm oder mit dem Hochdruckreiniger auf Abstand. Bürstenwaschanlagen und scharfe Reiniger bitte meiden. Bei der Abholung erklären wir dir alles.'),
    ('Reinigt ihr auch Wohnwagen und Kastenwagen?', 'Ja. Kastenwagen, Teilintegrierte, Alkoven und Wohnwagen machen wir nach Absprache. Schick uns am besten ein paar Fotos.'),
    ('Was muss ich vorher tun?', 'Persönliche Sachen und Lebensmittel bitte ausräumen, Toilette und Abwassertank leeren. Den Rest machen wir.'),
    ('Wann ist der beste Zeitpunkt?', 'Vor dem Saisonstart im Frühjahr oder nach dem letzten Urlaub im Herbst, bevor es ins Winterlager geht. Im März und April wollen viele gleichzeitig los – frag früh an.'),
    ('Wo seid ihr?', 'In der Hauptstr. 7, 57632 Walterschen im Westerwald, zwischen Altenkirchen und Weyerbusch. Termine gibt es nach Vereinbarung.'),
]

ORTE = ['Walterschen', 'Altenkirchen', 'Weyerbusch', 'Flammersfeld', 'Hamm (Sieg)', 'Wissen', 'Hachenburg', 'Asbach', 'Puderbach',
        'Dierdorf', 'Neuwied', 'Waldbröl', 'Windeck', 'Eitorf']

CSS = '''<style id="cw-css">
.cw-probs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.cw-probs li{list-style:none;padding:24px;border:1px solid var(--line);border-radius:var(--r);background:linear-gradient(160deg,#18181b,#111113)}
.cw-probs b{display:block;color:#fff;font-size:18px;letter-spacing:-.01em}
.cw-probs p{margin:8px 0 0!important;color:var(--muted);font-size:15px;line-height:1.65}
.cw-len{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 22px}
.cw-len p{grid-column:1/-1;margin:0!important;color:var(--muted);font-size:14px;font-weight:600}
.cw-len button{display:grid;gap:2px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:#141417;color:#fff;font:inherit;text-align:left;cursor:pointer;transition:border-color .3s var(--ease),background .3s var(--ease)}
.cw-len button b{font-size:16px}.cw-len button span{color:var(--muted);font-size:12.5px}
.cw-len button[aria-pressed="true"]{border-color:var(--y);background:rgba(232,243,32,.1)}
.cw-len button:focus-visible{outline:2px solid var(--y);outline-offset:2px}
.cw-probs--hell li{background:#fff;border-color:rgba(9,9,10,.14)}.cw-probs--hell b{color:var(--ink)}.cw-probs--hell p{color:#55565c}
@media(max-width:780px){.cw-probs{grid-template-columns:1fr}.cw-len{grid-template-columns:1fr}.cw-len button{grid-template-columns:auto 1fr;align-items:baseline;column-gap:10px}}
</style>'''

JS = '''<script>(function(){var K="carcura_womo_laenge";function f(n){return String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,".")+"\\u00a0\\u20ac"}
function z(v){document.querySelectorAll(".cw-p").forEach(function(e){e.innerHTML="<i>ab</i>"+f(e.getAttribute("data-l"+(v||"1")))});
document.querySelectorAll(".cw-len button").forEach(function(b){b.setAttribute("aria-pressed",String(b.value===v))})}
document.querySelectorAll(".cw-len button").forEach(function(b){b.addEventListener("click",function(){try{localStorage.setItem(K,b.value)}catch(e){}z(b.value)})});
var v=null;try{v=localStorage.getItem(K)}catch(e){}z(/^[123]$/.test(v)?v:null)})();</script>''' if NEU else ''
# Schnellanfrage (Block 1062) auf dieser Seite gleich auf „Wohnmobil“ stellen
JS += '''<script>document.addEventListener("DOMContentLoaded",function(){var s=document.querySelector("#schnellanfrage select");if(!s)return;[].forEach.call(s.options,function(o){if(o.text.trim()==="Wohnmobil")s.value=o.value})});</script>'''


def h(s):
    return s.replace('&', '&amp;').replace('&amp;amp;', '&amp;')


faq_html = ''.join(f'<details><summary>{q}</summary><p>{h(a)}</p></details>' for q, a in FAQ)
wege_html = ''.join(f'<a href="#preise" data-cc-track="intern" data-cc-location="wege"><div><b>{t}</b><br><span>{x}</span></div><em>{p}</em></a>' for t, x, p in WEGE)
mehr_html = ''.join(f'<a href="{u}" data-cc-track="intern" data-cc-location="weitere"><div><b>{t}</b><br><span>{x}</span></div><em>{p}</em></a>' for u, t, x, p in MEHR)
vort_html = ''.join(f'<li class="cc-rv"><b>{t}</b><p>{x}</p></li>' for t, x in VORTEILE)
so_html = ''.join(f'<li class="cc-rv"><b>{t}</b><p>{x}</p></li>' for t, x in SO_GEHTS)
prob_html = ''.join(f'<li class="cc-rv"><b>{t}</b><p>{x}</p></li>' for t, x in PROBLEME)

service = {
    "@context": "https://schema.org", "@type": "Service", "name": "Wohnmobil-Keramikversiegelung und Aufbereitung", "serviceType": "Keramikversiegelung für Wohnmobile",
    "url": "https://carcura.info/wohnmobil-aufbereitung/",
    "description": "Keramikversiegelung und Aufbereitung für Wohnmobile im Westerwald: Wäsche inklusive Dach, Politur, Keramik auf Lack und GFK, Innenreinigung mit Küche und Bad – in der Halle in Walterschen.",
    "provider": {"@id": "https://carcura.info/#business"},
    "areaServed": [{"@type": "City", "name": o} for o in ORTE] + [{"@type": "AdministrativeArea", "name": "Westerwald"}],
    "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Wohnmobil-Aufbereitung", "itemListElement": [
        {"@type": "Offer", "itemOffered": {"@type": "Service", "name": n}, "priceCurrency": "EUR", "price": str(p),
         "priceSpecification": {"@type": "PriceSpecification", "minPrice": str(p), "priceCurrency": "EUR"}} for n, p in ANGEBOTE]},
}
faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}
crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Start", "item": "https://carcura.info/"},
    {"@type": "ListItem", "position": 2, "name": "Leistungen", "item": "https://carcura.info/leistungen/"},
    {"@type": "ListItem", "position": 3, "name": "Wohnmobil-Aufbereitung", "item": "https://carcura.info/wohnmobil-aufbereitung/"}]}


def ld(o):
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '</script>'


BTN = (f'<a class="cc-lp__btn" href="{WA}" target="_blank" rel="noopener" data-cc-track="whatsapp" data-cc-location="{{ort}}">Keramik-Angebot per WhatsApp <span aria-hidden="true">→</span></a>\n'
       f'<a class="cc-lp__btn cc-lp__btn--ghost" href="{anfrage(HAUPT)}" data-cc-track="anfrage" data-cc-location="{{ort}}">Anfrage-Formular</a>')

html = f'''<!-- wp:block {{"ref":1111}} /-->
<!-- wp:html -->
<!--
CARCURA · WOHNMOBIL-AUFBEREITUNG · v2.0 ({'05.01.2027, Preise 2027' if NEU else '14.12.2026'}) · erzeugt mit carcura-web/preise/2027/seite_wohnmobil.py
-->
{CSS}
<main class="cc-lp" data-page="wohnmobil-aufbereitung">
<section class="cc-lp__hero" aria-labelledby="cc-lp-title">
<div class="cc-lp__shell cc-lp__hero-grid">
<div>
<p class="cc-lp__kicker">Wohnmobil · Keramik · Walterschen</p>
<h1 id="cc-lp-title">Keramikversiegelung fürs Wohnmobil. <span>Weniger schrubben, mehr reisen.</span></h1>
<p class="cc-lp__lead">Alle Wohnmobile, die bisher bei uns waren, haben wir keramikversiegelt – aus gutem Grund: Regenstreifen, Insekten und Schmutz haften deutlich schlechter, Lack und GFK sind vor Sonne geschützt und die Wäsche geht schneller. Dazu Wohnmobil-Aufbereitung innen und außen, alles in unserer Halle bis 4&nbsp;m Höhe.</p>
<p class="cc-lp__price"><b>{HERO_P}</b><span>{HERO_TXT}</span></p>
<ul class="cc-lp__facts" aria-label="Auf einen Blick"><li>Gewaschen, poliert, versiegelt</li><li>Aushärten in der Halle, nicht auf dem Hof</li><li>Angebot nach Fotos, vor dem Termin</li></ul>
<div class="cc-lp__actions">
{BTN.format(ort='hero')}
</div>
</div>
<div class="cc-lp__stage cc-rv" aria-hidden="true"><span class="cc-lp__stage-ring"></span><b>Keramik</b><p>Lack und GFK geschützt: Regenstreifen und Schmutz haften schlechter, die Wäsche geht schneller.</p><ol><li>Waschen und kneten</li><li>Polieren</li><li>Versiegeln und aushärten</li></ol></div>
</div>
</section>

<section class="cc-lp__sec cc-lp__sec--paper" aria-labelledby="cc-lp-warum">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Warum Keramik?</p>
<h2 id="cc-lp-warum">Darum versiegeln wir <span>jedes Wohnmobil.</span></h2>
</div>
<p class="cc-rv">Ein Wohnmobil steht viel draußen und hat riesige Flächen. Genau da zahlt sich eine Keramikversiegelung am meisten aus.</p>
</div>
<ul class="cw-probs cw-probs--hell">
{vort_html}
</ul>
</div>
</section>

<section class="cc-lp__sec" aria-labelledby="cc-lp-so">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">So versiegeln wir</p>
<h2 id="cc-lp-so">In sechs Schritten <span>zum Schutz.</span></h2>
</div>
<p class="cc-rv">Keramik ist nur so gut wie die Vorarbeit. Darum waschen, kneten und polieren wir vorher gründlich.</p>
</div>
<ul class="cw-probs">
{so_html}
</ul>
</div>
</section>

<section class="cc-lp__sec cc-lp__sec--paper" aria-labelledby="cc-lp-wege">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Was brauchst du?</p>
<h2 id="cc-lp-wege">Drei Anlässe, <span>drei Pakete.</span></h2>
</div>
<p class="cc-rv">Die meisten kommen mit einem dieser Ziele zu uns. Wir beraten dich ehrlich, was dein Wohnmobil wirklich braucht.</p>
</div>
<nav class="cc-lp__more cc-rv" aria-label="Pakete nach Anlass">
{wege_html}
</nav>
</div>
</section>

<section class="cc-lp__sec" aria-labelledby="cc-lp-probs">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Typisch Wohnmobil</p>
<h2 id="cc-lp-probs">Das sehen wir <span>am häufigsten.</span></h2>
</div>
<p class="cc-rv">Ein Wohnmobil ist kein großes Auto. GFK, Alu, Gummidichtungen und Acrylfenster brauchen andere Mittel und mehr Gefühl.</p>
</div>
<ul class="cw-probs">
{prob_html}
</ul>
</div>
</section>

<section class="cc-lp__sec cc-lp__sec--paper" aria-labelledby="cc-lp-steps">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Innen und außen</p>
<h2 id="cc-lp-steps">Was wir an deinem <span>Wohnmobil machen.</span></h2>
</div>
<p class="cc-rv">Vom Dach bis zur letzten Schublade. Was genau dabei ist, steht vorher im Angebot.</p>
</div>
<ol class="cc-lp__steps">
<li class="cc-rv">Außen: Vorwäsche und Handwäsche inklusive Dach, Wänden und Klappen.</li>
<li class="cc-rv">Außen: Fenster schonend gereinigt, Felgen und Reifen.</li>
<li class="cc-rv">Innen: alle Schränke, Fächer und Schubladen ausgewischt.</li>
<li class="cc-rv">Innen: Küche mit Kochfeld, Spüle und Kühlschrank.</li>
<li class="cc-rv">Innen: Bad und Nasszelle, Polster gesaugt, Böden, Fenster und Rollos gereinigt.</li>
<li class="cc-rv">Fahrerhaus komplett wie bei einer PKW-Innenreinigung.</li>
</ol>
<p class="cc-lp__note cc-rv">Wohnwagen, Transporter oder nur einzelne Bereiche? Machen wir auch – sag uns, was du brauchst.</p>
</div>
</section>

<section class="cc-lp__sec" aria-labelledby="cc-lp-prices" id="preise">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Preise</p>
<h2 id="cc-lp-prices">Wohnmobil <span>und Extras.</span></h2>
</div>
<p class="cc-rv">Ab-Preise bei normaler Verschmutzung. Dein Angebot bekommst du nach Länge und Zustand vor dem Termin.</p>
</div>
{WAHL}
<div class="cc-lp__prices cc-rv">
{''.join(zeilen)}
</div>
<p class="cc-lp__fine">Endpreise, ohne Umsatzsteuer (§&nbsp;19 UStG). Ab 500&nbsp;€: 50&nbsp;% Anzahlung bei Terminbestätigung, Absage bis 48&nbsp;Stunden vorher kostenlos.</p>
</div>
</section>

<section class="cc-lp__sec cc-lp__sec--paper" aria-labelledby="cc-lp-ablauf">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">So läuft es</p>
<h2 id="cc-lp-ablauf">In vier Schritten <span>zum Termin.</span></h2>
</div>
<p class="cc-rv">Kein Besichtigungstermin nötig – ein paar Fotos reichen für ein ehrliches Angebot.</p>
</div>
<ol class="cc-lp__steps">
<li class="cc-rv">Schick uns per WhatsApp Fotos, Modell und Länge – und was du dir wünschst.</li>
<li class="cc-rv">Du bekommst ein Angebot mit Preis und Termin, meist am selben Tag.</li>
<li class="cc-rv">Du bringst das Wohnmobil in unsere Halle nach Walterschen.</li>
<li class="cc-rv">Bei der Abholung gehen wir das Ergebnis gemeinsam durch.</li>
</ol>
<p class="cc-lp__note cc-rv">Tipp: Im März und April wollen viele gleichzeitig in die Saison starten. Wer im Winter anfragt, hat die freie Terminwahl.</p>
</div>
</section>

<section class="cc-lp__sec" aria-labelledby="cc-lp-faq">
<div class="cc-lp__shell cc-lp__faq">
<div class="cc-rv">
<p class="cc-lp__kicker">Häufige Fragen</p>
<h2 id="cc-lp-faq">Gut zu wissen <span>fürs Wohnmobil.</span></h2>
</div>
<div class="cc-lp__faq-list cc-rv">
{faq_html}
</div>
</div>
</section>

<section class="cc-lp__sec cc-lp__sec--paper" aria-labelledby="cc-lp-more">
<div class="cc-lp__shell">
<div class="cc-lp__head">
<div class="cc-rv">
<p class="cc-lp__kicker">Mehr von Carcura</p>
<h2 id="cc-lp-more">Passt gut <span>dazu.</span></h2>
</div>
<p class="cc-rv">Alles in unserer Halle in Walterschen.</p>
</div>
<nav class="cc-lp__more cc-rv" aria-label="Weitere Leistungen">
{mehr_html}<a href="/leistungen/" data-cc-track="intern" data-cc-location="weitere"><div><b>Alle Leistungen &amp; Preise</b><br><span>Auf einen Blick</span></div><em>→</em></a>
</nav>
<p class="cc-lp__towns cc-rv">Unsere Halle liegt in Walterschen im Westerwald, zwischen Altenkirchen und Weyerbusch – mehr zur <a href="/fahrzeugaufbereitung-westerwald/">Fahrzeugaufbereitung im Westerwald</a>, zur <a href="/keramikversiegelung/">Keramikversiegelung im Westerwald</a> und für <a href="/fahrzeugaufbereitung-altenkirchen/">Altenkirchen</a>. Zu uns kommen Kundinnen und Kunden unter anderem aus Weyerbusch, Flammersfeld, Hamm (Sieg), Wissen, Hachenburg, Asbach, Puderbach, Dierdorf, Neuwied sowie aus Waldbröl, Windeck, Eitorf und Siegburg. <a href="/leistungen/">Alle Leistungen und Preise</a>.</p>
</div>
</section>
<section class="cc-lp__cta" aria-labelledby="cc-lp-cta">
<div class="cc-lp__shell cc-lp__cta-grid">
<div>
<h2 id="cc-lp-cta">Dein Wohnmobil bereit für die nächste Tour?</h2>
<p>Fotos und Länge reichen – wir melden uns mit einem fairen Angebot und Termin.</p>
<p class="cc-lp__cta-contact">Carcura GbR · Hauptstr. 7 · 57632 Walterschen · <a href="tel:+491706669516" data-cc-track="anruf" data-cc-location="cta">+49 170 6669516</a></p>
</div>
<div class="cc-lp__actions">
{BTN.format(ort='cta')}
</div>
</div>
</section>
</main>
{JS}
{ld(service)}
{ld(faq_ld)}
{ld(crumbs)}
<!-- /wp:html -->
<!-- wp:block {{"ref":1112}} /-->
<!-- wp:block {{"ref":1062}} /-->
<!-- wp:block {{"ref":1099}} /-->'''

open(sys.argv[2], 'w', encoding='utf-8').write(html)
print(sys.argv[2], len(html.encode()), 'Bytes')
