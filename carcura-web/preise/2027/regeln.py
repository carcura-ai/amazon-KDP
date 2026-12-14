"""Ersetzungsregeln je Seite für den Preiswechsel am 05.01.2027 (Preisliste v5).

Die Regeln gehen an das Plugin „Carcura Preise 2027“ (POST /entwurf {id, regeln}) und werden am Stichtag
auf den dann aktuellen Seiteninhalt angewendet. Muster sind PCRE ohne Begrenzer, Ersatz mit $1.

Aufruf:  python3 regeln.py <ordner-mit-öffentlichem-html> [<ausgabe.json>]
Prüft jede Regel gegen das öffentliche HTML (zählt Treffer, setzt die Sollzahl) und meldet verbliebene alte Preise.
"""
import json, re, sys, html
from bausteine import (AUSSEN, INNEN, IA, SCHEINWERFER, KOMPLETT_POLITUR, POLITUR1, POLITUR2, KERAMIK, KERAMIK2,
                       FELGEN_K, SCHEIBEN_K, POLSTER, TIERHAARE, OZON, LEDER, LEDERVERS, SITZ, FLECK_GERUCH, NOTFALL,
                       WOMO, INNEN_PUNKTE, AUSSEN_PUNKTE, gr, eur, ohne_komplett, links_regeln)

NB = r'(?:&nbsp;|\\u00a0|\x{00a0}| )'        # Leerzeichen vor €
EU = r'(?:€|\\u20ac|&euro;)'
AMP = r'(?:&amp;|&#038;|&)'
S = r'(?:\s|&nbsp;|\x{00a0})+'                # beliebiger Zwischenraum im Text


def py(p):
    """PCRE → Python re (nur die hier benutzten Unterschiede)."""
    return p.replace(r'\x{00a0}', ' ')


def R(muster, ersatz):
    # $1 → ${1}, damit eine folgende Ziffer nicht zur Gruppennummer wird
    return [muster, re.sub(r'\$\{(\d)\}|\$(\d)', lambda m: '${' + (m.group(1) or m.group(2)) + '}', ersatz), 0, 1]


def T(text, ersatz):
    """Fester Text mit flexiblen Leerzeichen und &."""
    return R(esc(text, S), ersatz)


def esc(text, leer=' '):
    """Text als Muster: & in allen Schreibweisen, Leerzeichen nach Wahl."""
    teile = re.split(r'(&nbsp;|&| )', text)
    return ''.join(AMP if x == '&' else leer if x in (' ', '&nbsp;') else re.escape(x) for x in teile)


def preis(alt, neu):
    """Zahl vor € austauschen (nicht nach +, Ziffer, Punkt, Komma)."""
    return R(r'(?<![\d.,+\-])' + str(alt) + '(' + NB + EU + ')', str(neu) + '$1')


def plus(alt, neu):
    return R(r'(\+|<i>\+</i>)' + NB + '?' + str(alt) + '(' + NB + EU + ')', '${1}' + str(neu) + '$2')


def gross(alt, t):
    """Sichtbarer Preis-Baustein (Zeile, Karte, Chip) → Preis nach Fahrzeuggröße."""
    return R(r'(?:<i>ab</i>|(?<=>)ab' + NB + r')' + str(alt) + NB + EU + r'(?=\s*<)', gr(t))


def ohne_zeile(stichwort):
    """Ganze Preiszeile (cc-lp__row) mit diesem Stichwort im Titel entfernen."""
    return R(r'<div class="cc-lp__row">\s*<div><b>[^<]*' + stichwort + r'[^<]*</b>(?:(?!<div class="cc-lp__row").)*?</a>\s*</div>\s*', '')


# ---------------------------------------------------------------- gemeinsame Bausteine

NAMEN = [
    T('Paket Basic Innen und Außen', 'Paket Innen und Außen komplett'),
    R('Basic Innen ' + AMP + ' Außen', 'Innen &amp; Außen komplett'),
    R('Basic Innen und Außen', 'Innen und Außen komplett'),
    T('Normal oder detailliert', 'Ein Preis für jeden PKW'),
    R(r'Normal ab 90' + NB + EU + r', detailliert ab 150' + NB + EU + r'\.', f'Innen komplett ab {INNEN}&nbsp;€, ein Preis für jeden PKW.'),
    R(r' – normal oder detailliert\.', ' – ein Preis für jeden PKW.'),
]
POLITUR_KERAMIK = [gross(349, POLITUR1), gross(549, POLITUR2), gross(700, KERAMIK), gross(900, KERAMIK2),
                   preis(349, POLITUR1[0]), preis(549, POLITUR2[0]), preis(700, KERAMIK[0]), preis(900, KERAMIK2[0])]
GRUND = [preis(90, INNEN), preis(145, IA), preis(229, IA), preis(69, SCHEINWERFER)]
GERUCH_KARTE = [T('Ozon und Tierhaare', 'Innen komplett + Ozon'), T('Rauch, Hund, Essen', 'Innen komplett + Ozon'),
                preis(59, INNEN + OZON)]

ORT = NAMEN + POLITUR_KERAMIK + GERUCH_KARTE + GRUND + [
    T('Sitze, Teppiche, Cockpit, Scheiben, Kofferraum.', 'Sitze, Teppich, Cockpit, Scheiben, Kofferraum – ein Preis für jeden PKW.'),
    R(r' – günstiger als einzeln\.', '.'),
]

SEITEN = {}

# ---------------------------------------------------------------- Start
# Seite 11 wird nicht angezeigt (Startseite kommt aus Vorlagen-Teil 28 kubio//front-header) → nur SEO.
SEITEN[11] = {
    'quelle': None,
    'titel': 'Fahrzeugaufbereitung Westerwald mit Abholung | Carcura',
    'beschreibung': f'Autoaufbereitung im Westerwald: Innen komplett ab {INNEN} €, Fleck im Sitz ab {SITZ} €, Politur und Keramik nach Fahrzeuggröße. Abholung bis 10 km gratis.',
    'regeln': [],
}


def zaehler(alt, neu_html):
    """Preis in der Startseiten-Liste: <span class="p"><small>ab</small><span data-to="349">349</span>&nbsp;€</span>"""
    return R(r'<span class="p"><small>ab</small><span data-to="' + str(alt) + '">' + str(alt) + '</span>' + NB + EU + '</span>',
             '<span class="p">' + neu_html + '</span>')


def zaehl_zahl(alt, neu):
    return R(r'(<span class="p"><small>ab</small><span data-to=")' + str(alt) + '(">)' + str(alt) + '(</span>)', '${1}' + str(neu) + '$2' + str(neu) + '$3')


SEITEN[28] = {
    'quelle': 11,
    'regeln': [
        zaehl_zahl(90, INNEN), zaehl_zahl(145, IA), zaehl_zahl(119, INNEN + TIERHAARE), zaehl_zahl(49, SITZ),
        zaehler(349, gr(POLITUR1)), zaehler(700, gr(KERAMIK)),
        T('Aussaugen, Armaturen, Fußmatten, Tornador', 'Der ganze Innenraum, ein Preis für jeden PKW'),
        T('Innenreinigung plus Handwäsche mit Felgen', 'Innen komplett plus Handwäsche mit Sprühversiegelung'),
        T('Inkl. Politur. Aktion bis 31.12.: + Waschset', 'Inklusive Wäsche, Kneten und Politur'),
        R(r'<li>Bis 31\.12\.2026: Nanolex-Waschset geschenkt</li>', ''),
        R(r'Weitere Sitze \(Polster- und Sitzreinigung ab 79' + NB + EU + r'\)', f'Weitere Sitze (zur Innenreinigung +{POLSTER}&nbsp;€)'),
        R(r'2-stufige Lackkorrektur \(ab 549' + NB + EU + r'\)', '2-stufige Lackkorrektur (Preis nach Fahrzeuggröße)'),
        R(r'\(Keramik dann ab 900' + NB + EU + r'\)', '(Preis nach Fahrzeuggröße)'),
        T('Gleicher Ab-Preis für PKW, Kombi und Van.', 'Wäsche und Innenreinigung: ein Preis für jeden PKW. Politur und Keramik nach Fahrzeuggröße.'),
        R(r'<b>Familienpaket ab 169' + NB + EU + '</b>', f'<b>Innen + außen ab {eur(IA)}</b>'),
        R(r'Fleck \+ Geruch ab 119' + NB + EU, f'Fleck + Geruch ab {eur(FLECK_GERUCH)}'),
        R(r'<span>Innen \+ Tierhaare</span><b>ab 119' + NB + EU, f'<span>Innen + Tierhaare</span><b>ab {eur(INNEN + TIERHAARE)}'),
        R(r'<span>Fleck im Sitz</span><b>ab 49' + NB + EU, f'<span>Fleck im Sitz</span><b>ab {eur(SITZ)}'),
        R(r'[Dd]ie Innenreinigung beginnt bei 90' + NB + EU + r', innen und außen bei 145' + NB + EU + r', das Familienpaket mit Tierhaaren bei 169' + NB + EU + r'\.',
          f'Innen komplett kostet ab {INNEN}&nbsp;€, innen und außen ab {IA}&nbsp;€ – ein Preis für jeden PKW. Politur und Keramik richten sich nach der Fahrzeuggröße.'),
        R(r'[Dd]ie Innenreinigung beginnt bei 90 ' + EU + r', innen und außen bei 145 ' + EU + r', das Familienpaket mit Tierhaaren bei 169 ' + EU + r'\.',
          f'Innen komplett kostet ab {INNEN} €, innen und außen ab {IA} € – ein Preis für jeden PKW. Politur und Keramik richten sich nach der Fahrzeuggröße.'),
        preis(90, INNEN), preis(145, IA), preis(349, POLITUR1[0]), preis(700, KERAMIK[0]),
    ],
}

# ---------------------------------------------------------------- Keramik
SEITEN[777] = {
    'titel': f'Keramikversiegelung Westerwald | Carcura',
    'beschreibung': 'Keramikversiegelung im Westerwald mit XPERTCOAT HYBRID, inkl. Handwäsche, Kneten und Politur. Preis nach Fahrzeuggröße. Halle in Walterschen.',
    'regeln': [
        R(r'<p class="cc-lp__price"><b><i>ab</i>700' + NB + EU + '</b>', '<p class="cc-lp__price"><b>' + gr(KERAMIK) + '</b>'),
        R(r'(<div class="cc-lp__prices">)', '<div class="ccp-wahl"></div>\n$1'),
        R(r'<i>\+</i>170' + NB + EU, gr(FELGEN_K)),
        R(r'<i>\+</i>80' + NB + EU, gr(SCHEIBEN_K)),
        R(r'<div class="cc-lp__row"><div><b>Einstieg: Handwäsche \+ Sprühversiegelung</b>(?:(?!<div class="cc-lp__row").)*?</a></div>\s*', ''),
        R(r'Felgen-Keramik ab 200' + NB + EU + r', Scheiben ab 100' + NB + EU + r', Lederpflege ab 49' + NB + EU + r'\.',
          f'Felgen und Scheiben einzeln: Preis nach Fahrzeuggröße auf Anfrage. Lederreinigung +{LEDER}&nbsp;€.'),
        T('Ab-Preise für PKW und Kombi. SUV, Van, Transporter und Wohnmobile: faires Angebot nach Fotos.',
          'Wähle oben dein Fahrzeug, dann siehst du den passenden Preis. Wohnmobile über 7&nbsp;m nach Absprache.'),
        R(r'Alle 2 Monate Handwäsche plus Auffrischung mit XPERTCOAT GRAPHENE SPRAY – 79' + NB + EU + ' pro Termin.',
          'Mit dem Keramik-Abo: jeden Monat keramikgerechte Wäsche, alle 3 Monate Booster – 120&nbsp;€ im Monat.'),
        T('Keramik-Pflege anfragen', 'Keramik-Abo anfragen'),
        R(r'Mit der richtigen Pflege und der Keramik-Pflege alle 2 Monate', 'Mit der richtigen Pflege und dem Keramik-Abo'),
        R(r'Keramik-Pflege bei uns\.', 'Keramik-Abo bei uns.'),
        T('Die Sprühversiegelung mit XPERTCOAT GRAPHENE SPRAY ist der schnelle, günstige Einstieg ohne Politur – oder die Auffrischung einer bestehenden Keramik.',
          f'Die Sprühversiegelung ist bei jeder Außenwäsche (ab {AUSSEN}&nbsp;€) dabei und hält einige Monate – die Keramik schützt für Jahre.'),
        R(r'"price":"700"', f'"price":"{KERAMIK[0]}"'), R(r'"minPrice":"700"', f'"minPrice":"{KERAMIK[0]}"'),
        R(r'mit 2-stufiger Politur ab 900 ' + EU, f'mit 2-stufiger Politur ab {KERAMIK2[0]} €'),
        R(r'Felgen \+170 ' + EU + r', Scheiben \+80 ' + EU, f'Felgen +{FELGEN_K[0]} €, Scheiben +{SCHEIBEN_K[0]} €'),
        R(r'(<em>)ab 245' + NB + EU, f'$1ab {WOMO[0][1][0]}&nbsp;€'),
    ] + POLITUR_KERAMIK + [preis(90, INNEN), preis(69, SCHEINWERFER)],
}


def zeile(titel, beschr=None, preis_html=None, neuer_titel=None):
    """Preiszeile (cc-lp__row) mit genau diesem Titel umschreiben: Beschreibung und/oder Preisfeld."""
    t = esc(titel)
    m = r'(<div class="cc-lp__row">\s*<div><b>)' + t + r'(</b><small>)((?:(?!</small>).)*)(</small></div>\s*<div class="cc-lp__row-p">)((?:(?!</div>).)*)(</div>)'
    return R(m, '$1' + (neuer_titel or titel.replace('&', '&amp;')) + '$2' + (beschr if beschr is not None else '$3')
             + '$4' + (preis_html if preis_html is not None else '$5') + '$6')


def ab_html(n):
    return f'<i>ab</i>{eur(n)}'


def fest_html(n):
    return eur(n)


def zusatz_html(n):
    return f'<i>+</i>{eur(n)}'


MEHR_KARTEN = [  # „Passt dazu“-Karten am Seitenende
    R(r'(<b>Hundehaare</b><span>)[^<]*(</span><em>)ab 69' + NB + EU, f'$1Zur Innenreinigung$2+{TIERHAARE}&nbsp;€'),
    R(r'(<b>Tierhaare entfernen</b><span>)[^<]*(</span><em>)ab 69' + NB + EU, f'$1Zur Innenreinigung$2+{TIERHAARE}&nbsp;€'),
    R(r'(<b>Flecken im Sitz</b><span>[^<]*</span><em>)ab 49' + NB + EU, f'$1ab {eur(SITZ)}'),
]

# ---------------------------------------------------------------- Scheinwerfer
SEITEN[779] = {
    'titel': f'Scheinwerfer aufbereiten Westerwald: ab {SCHEINWERFER} € | Carcura',
    'beschreibung': f'Scheinwerfer polieren in Walterschen: ab {SCHEINWERFER} € für beide Scheinwerfer, mit UV-Schutzversiegelung. Wieder klare Sicht, auch für den TÜV.',
    'regeln': [
        zeile('Schonende Handwäsche', preis_html=ab_html(AUSSEN), neuer_titel='Außen komplett'),
    ] + MEHR_KARTEN + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN), preis(69, SCHEINWERFER)],
}

# ---------------------------------------------------------------- Innenreinigung
SEITEN[780] = {
    'titel': f'Auto-Innenreinigung Westerwald: ab {INNEN} € | Carcura',
    'beschreibung': f'Auto-Innenreinigung in Walterschen: Innen komplett ab {INNEN} €, ein Preis für jeden PKW. Tierhaare +{TIERHAARE} €, Ozon +{OZON} €, Polster +{POLSTER} €.',
    'regeln': [
        zeile('Innenraumreinigung Normal', 'Der ganze Innenraum gründlich gereinigt – ein Preis für jeden PKW.', ab_html(INNEN), 'Innen komplett'),
        ohne_zeile('Detailliert'),
        ohne_zeile('Familienpaket'),
        zeile('Basic Innen & Außen', 'Innen komplett plus Außenwäsche mit Sprühversiegelung.', ab_html(IA), 'Innen &amp; Außen komplett'),
        R(r'(<b>Einzelner Sitz / Fleck</b>(?:(?!<div class="cc-lp__row").)*?<i>ab</i>)49', f'${{1}}ab {SITZ}'),
        R(r'(<i>ab</i>)79(' + NB + EU + r')((?:(?!</div>).)*?)\+59' + NB + EU, f'<i>+</i>{POLSTER}$2$3nur zusammen mit Innen komplett'),
        R(r'(<i>ab</i>)69(' + NB + EU + r')((?:(?!</div>).)*?)\+29' + NB + EU, f'<i>+</i>{TIERHAARE}$2$3nur zusammen mit Innen komplett'),
        R(r'(<i>ab</i>)59(' + NB + EU + r')((?:(?!</div>).)*?)\+39' + NB + EU, f'<i>+</i>{OZON}$2$3nur zusammen mit Innen komplett'),
        R(r'(<i>ab</i>)49(' + NB + EU + r')((?:(?!</div>).)*?)\+39' + NB + EU, f'<i>+</i>{LEDER}$2$3nur zusammen mit Innen komplett'),
        T('In der detaillierten Innenreinigung schon enthalten.', 'Leder reinigen und pflegen.'),
        R(r'Tierhaare \+29' + NB + EU + r' · Leder ' + AMP + r' Lenkrad \+39' + NB + EU + r' · Innen \+ außen ab 145' + NB + EU,
          f'Tierhaare +{TIERHAARE}&nbsp;€ · Leder +{LEDER}&nbsp;€ · Innen + außen ab {IA}&nbsp;€'),
        R(r'Die Innenraumreinigung Normal kostet ab 90' + NB + EU + r', die Detaillierte ab 150' + NB + EU,
          f'Innen komplett kostet ab {INNEN}&nbsp;€'),
        R(r'– jeweils für PKW, Kombi und Van bei normaler Verschmutzung', '– ein Preis für jeden PKW bei normaler Verschmutzung'),
        R(r'Die Tierhaarentfernung kostet einzeln 69' + NB + EU + r', zusammen mit einer Innenreinigung nur \+29' + NB + EU,
          f'Die Tierhaarentfernung kostet zusammen mit Innen komplett +{TIERHAARE}&nbsp;€'),
        R(r'Einzeln 59' + NB + EU + r', zusammen mit einer Innenreinigung nur \+39' + NB + EU,
          f'Zusammen mit Innen komplett kostet sie +{OZON}&nbsp;€'),
        R(r'Zusammen mit einer Innenreinigung kostet sie nur \+59' + NB + EU, f'Zusammen mit Innen komplett kostet sie +{POLSTER}&nbsp;€'),
        R(r'Innenraum Basic ab 80' + NB + EU + ' im Monat', 'Innen-Abo 130&nbsp;€ im Monat'),
        R(r'Normal ab 90 ' + EU + r', Detailliert ab 150 ' + EU + r'\. Tierhaare \+29 ' + EU + r', Ozon gegen Geruch \+39 ' + EU + r', Polster \+59 ' + EU,
          f'Innen komplett ab {INNEN} €, ein Preis für jeden PKW. Tierhaare +{TIERHAARE} €, Ozon gegen Geruch +{OZON} €, Polster +{POLSTER} €'),
        R(r'Versiegelung \+40' + NB + EU, f'Versiegelung +{LEDERVERS}&nbsp;€'),
    ] + MEHR_KARTEN + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN), preis(69, SCHEINWERFER), preis(145, IA), preis(150, INNEN)],
}

# ---------------------------------------------------------------- Gutschein
SEITEN[781] = {
    'regeln': [
        zeile('Innenraumreinigung Normal', 'Der ganze Innenraum gründlich gereinigt.', ab_html(INNEN), 'Innen komplett'),
        zeile('Basic Innen & Außen', 'Innen komplett plus Außenwäsche.', ab_html(IA), 'Innen &amp; Außen komplett'),
    ] + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN), preis(69, SCHEINWERFER), preis(145, IA)],
}

# ---------------------------------------------------------------- Hol- und Bringservice
SEITEN[843] = {
    'regeln': [
        R(r'Fußmatten – detailliert ab 150' + NB + EU + r' mit Sitzen, Polstern und Lüftung\.', 'Fußmatten – ein Preis für jeden PKW.'),
        T('Verkaufs- & Leasingrückgabe-Paket', 'Leasingrückgabe & Verkauf'),
    ] + NAMEN + POLITUR_KERAMIK + GRUND,
}

# ---------------------------------------------------------------- Politur
SEITEN[1113] = {
    'titel': 'Autopolitur Westerwald – Swirls & Kratzer raus | Carcura',
    'beschreibung': 'Autopolitur in Walterschen: 1-stufig oder 2-stufige Lackkorrektur, inkl. Handwäsche und Kneten. Preis nach Fahrzeuggröße. Für den ganzen Westerwald.',
    'regeln': [
        R(r'(<p class="cc-lp__price"><b>)<i>ab</i>349' + NB + EU + '(</b>)', '$1' + gr(POLITUR1) + '$2'),
        R(r'1-stufige Politur inkl\. Wäsche und Kneten · 2-stufig ab 549' + NB + EU, '1-stufige Politur inkl. Wäsche und Kneten · 2-stufig nach Fahrzeuggröße'),
        R(r'(<div class="cc-lp__prices">)', '<div class="ccp-wahl"></div>\n$1'),
        R(r'<div class="cc-lp__row"><div><b>[^<]*Wachs[^<]*</b>(?:(?!<div class="cc-lp__row").)*?</a></div>\s*', ''),
        R(r' \(nach der Politur nur \+30' + NB + EU + r'\)', ''),
        R(r' – jeweils für PKW und Kombi und inklusive', ' – je nach Fahrzeuggröße, inklusive'),
    ] + MEHR_KARTEN + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN), preis(69, SCHEINWERFER)],
}

# ---------------------------------------------------------------- Leasingrückgabe
SEITEN[1114] = {
    'titel': f'Leasingrückgabe Aufbereitung Westerwald: ab {IA} € | Carcura',
    'beschreibung': f'Aufbereitung vor Leasingrückgabe oder Verkauf: innen und außen komplett ab {IA} €, ein Preis für jeden PKW. Mit Politur nach Fahrzeuggröße. Walterschen.',
    'regeln': [
        R(r'Tierhaare \+29' + NB + EU, f'Tierhaare +{TIERHAARE}&nbsp;€'),
        R(r'Geruch mit Ozon \+39' + NB + EU, f'Geruch mit Ozon +{OZON}&nbsp;€'),
        R(r'(<b>Ozonbehandlung</b><small>[^<]*?)mit Innenreinigung nur \+39' + NB + EU + r'(\.?</small></div><div class="cc-lp__row-p">)<i>ab</i>59' + NB + EU,
          f'$1zusammen mit der Aufbereitung$2<i>+</i>{OZON}&nbsp;€'),
        R(r'Ab 229' + NB + EU + r' für PKW, Kombi und Van bei normaler Verschmutzung', f'ab {IA}&nbsp;€ für jeden PKW bei normaler Verschmutzung'),
        R(r'Handwäsche und Schnellversiegelung ab 229 ' + EU, f'Handwäsche und Sprühversiegelung ab {IA} €'),
    ] + MEHR_KARTEN + GERUCH_KARTE + NAMEN + POLITUR_KERAMIK + GRUND,
}

# ---------------------------------------------------------------- Wohnmobil
W_IA, W_AUSSEN = WOMO[2][1][0], WOMO[0][1][0]
SEITEN[1115] = {
    'titel': f'Wohnmobil-Aufbereitung Westerwald ab {W_AUSSEN} € | Carcura',
    'beschreibung': f'Wohnmobil-Aufbereitung in Walterschen: Handwäsche ab {W_AUSSEN} €, innen und außen komplett ab {W_IA} €, Politur und Keramik nach Länge.',
    'regeln': [
        R(r'Komplettreinigung innen und außen · nur innen \+ außen Basic ab 245' + NB + EU,
          f'Innen und außen komplett · Handwäsche außen ab {W_AUSSEN}&nbsp;€'),
        R(r'innen und außen Basic bei 245' + NB + EU, f'die Handwäsche außen bei ab {W_AUSSEN}&nbsp;€'),
        R(r'innen und außen Basic bei 245 ' + EU, f'die Handwäsche außen bei ab {W_AUSSEN} €'),
        zeile('Wohnmobil Basic Innen & Außen', 'Handwäsche von Hand inklusive Sprühversiegelung, jede Länge.', ab_html(W_AUSSEN), 'Handwäsche außen'),
        R(r'(<b>Ozonbehandlung</b>(?:(?!<div class="cc-lp__row").)*?)<i>ab</i>59' + NB + EU, f'$1<i>+</i>{OZON}&nbsp;€'),
        R(r'(<b>Tierhaarentfernung</b>(?:(?!<div class="cc-lp__row").)*?)<i>ab</i>69' + NB + EU, f'$1<i>+</i>{TIERHAARE}&nbsp;€'),
        preis(800, W_IA),
    ] + GERUCH_KARTE + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN)],
}

# ---------------------------------------------------------------- Geruch
SEITEN[1116] = {
    'titel': 'Geruch im Auto entfernen – Ozon im Westerwald | Carcura',
    'beschreibung': f'Rauch-, Hunde- oder Essensgeruch im Auto? Innen komplett mit Ozon ab {INNEN + OZON} €, Fleck + Geruch ab {FLECK_GERUCH} €. Carcura in Walterschen.',
    'regeln': [
        R(r'Golf mit Rauchgeruch: 90' + NB + EU + r' \+ 39' + NB + EU + r' Ozon = ab 129' + NB + EU,
          f'Golf mit Rauchgeruch: {INNEN}&nbsp;€ + {OZON}&nbsp;€ Ozon = ab {INNEN + OZON}&nbsp;€'),
        R(r'(<p class="cc-lp__price"><b>)<i>ab</i>59' + NB + EU, f'$1<i>ab</i>ab {INNEN + OZON}&nbsp;€'),
        R(r'Ozon einzeln · mit Innenreinigung ab 129' + NB + EU + ' gesamt', f'Innen komplett + Ozon'),
        R(r'dann nur 39' + NB + EU + ' extra', f'dann nur {OZON}&nbsp;€ extra'),
        R(r'Innenreinigung \+ Ozon ab 129' + NB + EU, f'Innen komplett + Ozon ab {INNEN + OZON}&nbsp;€'),
        R(r'Fleck \+ Geruch ab 119' + NB + EU, f'Fleck + Geruch ab {FLECK_GERUCH}&nbsp;€'),
        R(r'Ab-Preise für PKW, Kombi und Van bei normaler Verschmutzung', 'Ein Preis für jeden PKW bei normaler Verschmutzung'),
        R(r'(<i>ab</i>)129(' + NB + EU + ')', f'${{1}}ab {INNEN + OZON}$2'),
        R(r'(<i>ab</i>)119(' + NB + EU + ')', f'${{1}}ab {FLECK_GERUCH}$2'),
        R(r'(<i>ab</i>)59(' + NB + EU + r')((?:(?!</div>).)*?)mit Innenreinigung \+39' + NB + EU, f'<i>+</i>{OZON}$2$3nur mit Innen komplett'),
        R(r'(<i>ab</i>)69(' + NB + EU + r')((?:(?!</div>).)*?)mit Innenreinigung \+29' + NB + EU, f'<i>+</i>{TIERHAARE}$2$3nur mit Innen komplett'),
        R(r'(<i>ab</i>)79(' + NB + EU + r')((?:(?!</div>).)*?)mit Innenreinigung \+59' + NB + EU, f'<i>+</i>{POLSTER}$2$3nur mit Innen komplett'),
        ohne_zeile('Detailliert'),
        zeile('Innenraumreinigung Normal', 'Der ganze Innenraum gründlich gereinigt – ein Preis für jeden PKW.', ab_html(INNEN), 'Innen komplett'),
        R(r'Ab 59' + NB + EU + r' einzeln, zusammen mit einer Innenreinigung nur \+39' + NB + EU + r'\. Die Innenreinigung beginnt bei 90' + NB + EU + r'\.',
          f'Zusammen mit Innen komplett +{OZON}&nbsp;€, also ab {INNEN + OZON}&nbsp;€ gesamt.'),
        R(r'Ab 59 ' + EU + r' einzeln, zusammen mit einer Innenreinigung nur \+39 ' + EU + r'\. Die Innenreinigung beginnt bei 90 ' + EU + r'\.',
          f'Zusammen mit Innen komplett +{OZON} €, also ab {INNEN + OZON} € gesamt.'),
        R(r'Ozonbehandlung ab 59 ' + EU + r', Tierhaarentfernung ab 69 ' + EU + r', Polster-Tiefenreinigung ab 79 ' + EU,
          f'Innen komplett mit Ozon ab {INNEN + OZON} €, Tierhaare +{TIERHAARE} €, Polster +{POLSTER} €'),
    ] + MEHR_KARTEN + NAMEN + POLITUR_KERAMIK + [preis(90, INNEN), preis(150, INNEN)],
}

# ---------------------------------------------------------------- Tierhaare
SEITEN[1334] = {
    'titel': f'Tierhaare im Auto entfernen – Westerwald | Carcura',
    'beschreibung': f'Hundehaare aus Teppich, Sitzen und Kofferraum: zur Innenreinigung +{TIERHAARE} €, Innen komplett mit Tierhaaren ab {INNEN + TIERHAARE} €. Halle in Walterschen.',
    'regeln': [
        R(r'Hunde- und Katzenhaare aus Teppich, Sitzen und Kofferraum: ab 69 ' + EU + r', zur Innenreinigung \+29 ' + EU + r', Familienpaket innen und außen mit Tierhaaren ab 169 ' + EU,
          f'Hunde- und Katzenhaare aus Teppich, Sitzen und Kofferraum: zur Innenreinigung +{TIERHAARE} €, innen und außen komplett mit Tierhaaren ab {IA + TIERHAARE} €'),
        R(r'(\+)29(' + NB + EU + r'</b><span>zur Innenreinigung)', f'${{1}}{TIERHAARE}$2'),
        R(r'<b>ab 69' + NB + EU + r'</b><span>Tierhaare einzeln</span>', f'<b>ab {eur(INNEN + TIERHAARE)}</b><span>Innen komplett + Tierhaare</span>'),
        R(r'<b>ab 169' + NB + EU + r'</b><span>Familienpaket innen \+ außen \+ Tierhaare</span>', f'<b>ab {eur(IA + TIERHAARE)}</b><span>Innen + außen + Tierhaare</span>'),
        R(r'(?<![\d.,])119(' + NB + EU + r')((?:(?!Golf).){0,200}Golf oder Touran innen mit Tierhaaren: )90' + NB + EU + r' \+ 29' + NB + EU,
          f'ab {INNEN + TIERHAARE}$1$2{INNEN}&nbsp;€ + {TIERHAARE}&nbsp;€'),
        R(r'Innen \+ außen \+ Tierhaare: Familienpaket ab 169' + NB + EU, f'Innen + außen + Tierhaare: ab {IA + TIERHAARE}&nbsp;€'),
        R(r'Ozon \+39' + NB + EU, f'Ozon +{OZON}&nbsp;€'),
        R(r'(<i>ab</i>)119(' + NB + EU + ')', f'${{1}}ab {INNEN + TIERHAARE}$2'),
        R(r'<div class="cc-lp__row"><div><b>Familienpaket</b>(?:(?!<div class="cc-lp__row").)*?</a></div>\s*', ''),
        R(r'(<b>Nur Tierhaare</b>(?:(?!<div class="cc-lp__row").)*?)<i>ab</i>69' + NB + EU, f'$1<i>+</i>{TIERHAARE}&nbsp;€'),
        T('Zum Beispiel nur Kofferraum und Rückbank.', 'Zusammen mit Innen komplett, z. B. Kofferraum und Rückbank.'),
        R(r'detaillierte Innenreinigung plus Handwäsche\. Tierhaare als Zusatz\.', 'Innen und außen komplett, Tierhaare als Zusatz.'),
        R(r'(<i>\+</i>)39(' + NB + EU + ')', f'${{1}}{OZON}$2'),
        R(r'Zusammen mit der Innenreinigung kostet sie \+39' + NB + EU, f'Zusammen mit der Innenreinigung kostet sie +{OZON}&nbsp;€'),
        R(r'(Verkaufs- ' + AMP + r' Leasingrückgabe-Paket</a> ?)ab 229' + NB + EU, f'$1ab {eur(IA)}'),
    ] + MEHR_KARTEN + GERUCH_KARTE + NAMEN + POLITUR_KERAMIK + [preis(229, IA), preis(90, INNEN)],
}

# ---------------------------------------------------------------- Sitz und Flecken
SEITEN[1335] = {
    'titel': f'Autositz reinigen & Flecken entfernen – Westerwald | Carcura',
    'beschreibung': f'Fleck im Autositz? Einzelner Sitz ab {SITZ} €, Fleck + Geruch ab {FLECK_GERUCH} €, Notfall bei Erbrochenem ab {NOTFALL} €. Sprühextraktion in Walterschen.',
    'regeln': [
        R(r'einzelner Sitz ab 49 ' + EU + r', alle Sitze und Polster ab 79 ' + EU + r', Fleck \+ Geruch ab 119 ' + EU + r', Notfall-Reinigung bei Erbrochenem ab 179 ' + EU,
          f'einzelner Sitz ab {SITZ} €, alle Sitze und Polster zur Innenreinigung +{POLSTER} €, Fleck + Geruch ab {FLECK_GERUCH} €, Notfall-Reinigung bei Erbrochenem ab {NOTFALL} €'),
        R(r'<b>ab 79' + NB + EU + r'</b><span>alle Sitze ' + AMP + r' Polster</span>', f'<b>+{eur(POLSTER)}</b><span>alle Sitze zur Innenreinigung</span>'),
        R(r'(<b>Polster- ' + AMP + r' Sitzreinigung</b>(?:(?!<div class="cc-lp__row").)*?)<i>ab</i>79' + NB + EU, f'$1<i>+</i>{POLSTER}&nbsp;€'),
        R(r'Sind mehrere Sitze betroffen, ist die Polster- und Sitzreinigung ab 79' + NB + EU + ' meist günstiger.',
          f'Sind mehrere Sitze betroffen, lohnt sich Innen komplett mit Polsterreinigung ({INNEN}&nbsp;€ + {POLSTER}&nbsp;€).'),
        R(r'die Polster-Tiefenreinigung kostet dann nur \+59' + NB + EU, f'die Polster-Tiefenreinigung kostet dann nur +{POLSTER}&nbsp;€'),
        R(r'Lederreinigung und -pflege ab 49' + NB + EU + r', zur Innenreinigung \+39' + NB + EU + r' – in der detaillierten Innenreinigung ist sie schon enthalten',
          f'Lederreinigung und -pflege zur Innenreinigung +{LEDER}&nbsp;€'),
        R(r'Lederreinigung und -pflege ab 49 ' + EU + r', zur Innenreinigung \+39 ' + EU + r' – in der detaillierten Innenreinigung ist sie schon enthalten',
          f'Lederreinigung und -pflege zur Innenreinigung +{LEDER} €'),
        R(r'für \+40(' + NB + EU + ')', f'für +{LEDERVERS}$1'),
        preis(49, SITZ), preis(119, FLECK_GERUCH), preis(179, NOTFALL),
    ] + MEHR_KARTEN + GERUCH_KARTE + NAMEN + POLITUR_KERAMIK + [preis(229, IA), preis(90, INNEN)],
}

for _id in (1048, 1117, 1259, 1260, 1261, 1263, 1864):
    SEITEN[_id] = {'regeln': [T('Verkaufs- & Leasingrückgabe-Paket', 'Leasingrückgabe & Verkauf'),
                              R(r'Innenraum und schonende Handwäsche in einem Termin', 'Innen komplett und Außenwäsche mit Sprühversiegelung in einem Termin'),
                              R(r'Rechenbeispiel: Keramikversiegelung ab 700', f'Rechenbeispiel: Keramikversiegelung ab {KERAMIK[0]}'),
                              R(r'(?:Detaillierte )?Innenreinigung, Fleckenbehandlung und Handwäsche mit Glanz\.', 'Innen und außen komplett, Flecken inklusive.')]
                   + ORT}

# ---------------------------------------------------------------- Block 1062 Schnellanfrage (auf fast allen Seiten)
SEITEN[1062] = {
    'quelle': 779, 'nur': 'schnellanfrage',
    'regeln': [
        R(r'<option>Familienpaket \(innen \+ außen \+ Tierhaare\)</option>\s*', ''),
        T('<option>Basic Innen und Außen</option>', '<option>Innen und Außen komplett</option>'),
        T('<option>Außenwäsche / Wachs</option>', '<option>Außenwäsche</option>'),
    ],
}

SEITEN[780]['regeln'][:0] = [
    R(r'<h2 id="cc-lp-steps">Normal oder <span>detailliert\?</span></h2>(.*?)<ol class="cc-lp__steps">.*?</ol>\s*<p class="cc-lp__note cc-rv">[^<]*</p>',
      '<h2 id="cc-lp-steps">Innen komplett <span>– das ist drin.</span></h2>$1<ol class="cc-lp__steps">\n'
      + ''.join(f'<li class="cc-rv">{x}.</li>\n' for x in INNEN_PUNKTE)
      + f'</ol>\n<p class="cc-lp__note cc-rv">Extra dazu: Polster shampoonieren +{POLSTER}&nbsp;€, Tierhaare +{TIERHAARE}&nbsp;€, Leder +{LEDER}&nbsp;€, Ozon +{OZON}&nbsp;€. Starke Verschmutzung? Schick uns Fotos, wir machen dir ein faires Angebot.</p>'),
    T('Normal: für gepflegte Autos. Detailliert: alles aus Normal plus Sitze, Polster, Ritzen und Lüftung.', 'Ein Paket, ein Preis für jeden PKW. Gründlich bis in die Fugen.'),
    R(r'Ab-Preise für PKW, Kombi und Van \(z\.(?:&nbsp;| )B\. Touran\) bei normaler Verschmutzung\.', 'Ein Preis für jeden PKW bei normaler Verschmutzung.'),
    R(r'Was ist der Unterschied zwischen Normal und Detailliert\?(</summary>\s*<p>|","acceptedAnswer":\{"@type":"Answer","text":")Normal umfasst [^<"]*Einstiegsleisten\.',
      '${1}'.join(['Was ist bei Innen komplett dabei?', 'Saugen bis in jede Fuge, Armaturen und Lüftungsdüsen, Türverkleidungen und Gurte, Kunststoffpflege, Scheiben innen, Fußmatten und leichte Flecken im Polster. Polster shampoonieren, Tierhaare, Leder und Ozon gibt es als Zusatz.'])),
]
SEITEN[1114]['regeln'] += [R('([Dd])etaillierte Innenreinigung', 'Innen komplett'), T('Schnellversiegelung', 'Sprühversiegelung')]
SEITEN[28]['regeln'] += [
    T('Innenreinigung, Familienpaket, Flecken', 'Innenreinigung, Flecken'),
    R(r'\{"@type":"Offer","itemOffered":\{"@type":"Service","name":"(?:Innenraumreinigung detailliert|Familienpaket[^"]*|Kombi Care[^"]*)","serviceType":"[^"]*"\}\},?', ''),
    T('"name":"Innenraumreinigung"', '"name":"Innen komplett"'),
    T('"name":"Basic Innen und Außen"', '"name":"Innen und Außen komplett"'),
    T('"name":"Keramik-Pflege"', '"name":"Keramik-Abo"'),
    R(r'"name":"Kombi Basic[^"]*"', '"name":"Innen + Außen-Abo"'),
    R(r',\]\}', ']}'),
]

SEO_KEYS = ('titel', 'beschreibung', 'fb_titel', 'fb_beschreibung', 'tw_titel', 'tw_beschreibung')
ALT = r'(?<![\d.,+\-])(?:49|59|69|79|80|90|99|119|129|145|150|159|169|170|174|179|229|245|349|549|700|800|900)' + NB + EU


def py_sub(muster, ersatz, text):
    e = re.sub(r'\$\{(\d+)\}|\$(\d+)', lambda m: '\\g<' + (m.group(1) or m.group(2)) + '>', ersatz.replace('\\', '\\\\'))
    return re.subn(py(muster), e, text, flags=re.S)


def norm(t):
    return t


# ---------------------------------------------------------------- Anfragen (Seite 382, Rechner)
from bausteine import ABOS

BASIS_INNEN = 'inn basic leasing womo leder'


def rq_item(key, value, titel, klein, preis_html, alt_html='', punkte=(), notiz='', data_price=0, addon=None, base=None,
            badge=None, abo=False):
    attr = f' data-price="{data_price}" data-key="{key}"'
    if addon is not None:
        attr += f' data-addon="{addon}" data-base="{base}"'
    if abo:
        attr += ' data-abo="1"'
    h = (f'<div class="cc-rq__item" data-item="{key}"><label class="cc-rq__opt"><input type="checkbox" name="leistung" value="{value}"{attr}>'
         '<span class="cc-rq__row"><span class="cc-rq__mark" aria-hidden="true"></span><span class="cc-rq__row-main">'
         f'<b>{titel}</b>' + (f'<em class="cc-rq__badge">{badge}</em>' if badge else '') + f'<small>{klein}</small></span>'
         f'<span class="cc-rq__row-price"><span class="cc-rq__price">{preis_html}</span>{alt_html}</span></span></label>')
    if punkte or notiz:
        h += ('<details class="cc-rq__det"><summary>Was ist enthalten?</summary><ul>' + ''.join(f'<li>{x}</li>' for x in punkte) + '</ul>'
              + (f'<p class="cc-rq__det-note">{notiz}</p>' if notiz else '') + '</details>')
    return h + '</div>'


def rq(key, ersatz):
    """Ganzes Element des Rechners (Auswahl + „Was ist enthalten?“) ersetzen oder mit '' entfernen."""
    return R(r'<div class="cc-rq__item" data-item="' + re.escape(key) + r'">(?:(?!<div class="cc-rq__item").)*?</label>(?:\s*<details.*?</details>)?\s*</div>\s*', ersatz)


def rq_ab(n):
    return f'<i>ab</i> {eur(n).replace("&nbsp;", " ")}'


def rq_zusatz(n, wozu='zur Innenreinigung'):
    return f'<i>+</i> {n} €', f'<span class="cc-rq__alt-price is-static">{wozu}</span>'


_ABO_KEYS = ['ab-kb', 'ab-kc', 'ab-kp', 'ab-wb', 'ab-wc', 'ab-ab1', 'ab-ab2', 'ab-ab4', 'ab-ap1', 'ab-ap2', 'ab-ap4',
             'ab-ib1', 'ab-ib2', 'ab-ib4', 'ab-ip1', 'ab-ip2', 'ab-ip4']
_abo_html = ''.join(rq_item(f'ab-{i}', f'Abo: {n} (1x/Monat)', f'{n} · 1x/Monat', t, f'{eur(p_)}'.replace('&nbsp;', ' '),
                            '<span class="cc-rq__unit">/ Monat</span>', notiz='Ein fester Termin jeden Monat. 12 Monate Mindestlaufzeit.',
                            data_price=p_, abo=True) for i, (n, t, p_) in enumerate(ABOS, 1))
_z = {k: rq_zusatz(v) for k, v in (('polster', POLSTER), ('tier', TIERHAARE), ('ozon', OZON), ('leder', LEDER))}

SEITEN[382] = {
    'regeln': [
        rq('basic', rq_item('basic', 'Innen &amp; Außen komplett', 'Innen &amp; Außen komplett', 'Innen komplett plus Außenwäsche mit Sprühversiegelung in einem Termin.',
                            rq_ab(IA), punkte=INNEN_PUNKTE[:3] + ['Handwäsche mit Felgen und Sprühversiegelung'], data_price=IA, badge='Beliebt')),
        rq('famil', ''), rq('innd', ''), rq('wax', ''), rq('spray', ''), rq('kpflege', ''),
        rq('leasing', rq_item('leasing', 'Leasingrückgabe &amp; Verkauf', 'Leasingrückgabe &amp; Verkauf', 'Innen und außen komplett, Flecken inklusive – bereit für Rückgabe oder Besichtigung.',
                              rq_ab(IA), data_price=IA)),
        rq('womo', rq_item('womo', 'Wohnmobil innen &amp; außen komplett', 'Wohnmobil innen &amp; außen komplett',
                           f'Preis nach Länge: bis 7&nbsp;m ab {WOMO[2][1][0]}&nbsp;€, über 7&nbsp;m ab {WOMO[2][1][1]}&nbsp;€.',
                           rq_ab(WOMO[2][1][0]), data_price=WOMO[2][1][0])),
        rq('womob', rq_item('womob', 'Wohnmobil Handwäsche außen', 'Wohnmobil Handwäsche außen', 'Von Hand inklusive Sprühversiegelung, jede Länge.',
                            rq_ab(WOMO[0][1][0]), data_price=WOMO[0][1][0])),
        rq('inn', rq_item('inn', 'Innen komplett', 'Innen komplett', 'Der ganze Innenraum gründlich gereinigt – ein Preis für jeden PKW.',
                          rq_ab(INNEN), punkte=INNEN_PUNKTE, data_price=INNEN, badge='Beliebt')),
        rq('sitz', rq_item('sitz', 'Einzelner Sitz', 'Einzelner Sitz / Fleck', 'Ein Sitz oder eine Fleckenstelle mit Sprühextraktion.', rq_ab(SITZ), data_price=SITZ)),
        rq('polster', rq_item('polster', 'Polster- &amp; Sitzreinigung (Tiefenreinigung)', 'Polster- &amp; Sitzreinigung (Tiefenreinigung)',
                              'Flecken und Schmutz tief aus Stoffsitzen und Polstern geholt.', _z['polster'][0], _z['polster'][1],
                              data_price=POLSTER, addon=POLSTER, base=BASIS_INNEN)),
        rq('tier', rq_item('tier', 'Tierhaarentfernung', 'Tierhaarentfernung', 'Hunde- und Katzenhaare aus Teppich, Sitzen und Kofferraum.',
                           _z['tier'][0], _z['tier'][1], data_price=TIERHAARE, addon=TIERHAARE, base=BASIS_INNEN)),
        rq('ozon', rq_item('ozon', 'Ozonbehandlung', 'Ozonbehandlung', 'Gegen Rauch-, Hunde- und Essensgeruch – bis in Polster und Lüftung.',
                           _z['ozon'][0], _z['ozon'][1], data_price=OZON, addon=OZON, base=BASIS_INNEN)),
        rq('leder', rq_item('leder', 'Lederreinigung &amp; -pflege', 'Lederreinigung &amp; -pflege', 'Ledersitze, Lenkrad und Schaltknauf gereinigt und gepflegt.',
                            _z['leder'][0], _z['leder'][1], data_price=LEDER, addon=LEDER, base='inn basic leasing womo')),
        rq('wash', rq_item('wash', 'Außen komplett', 'Außen komplett', 'Handwäsche von Hand mit Felgen und Sprühversiegelung – ein Preis für jeden PKW.',
                           rq_ab(AUSSEN), punkte=AUSSEN_PUNKTE, data_price=AUSSEN)),
        rq('p1', rq_item('p1', '1-stufige Politur', '1-stufige Politur', 'Mehr Glanz, weniger Swirls – inklusive Wäsche und Kneten.', gr(POLITUR1), data_price=POLITUR1[0])),
        rq('p2', rq_item('p2', '2-stufige Politur', '2-stufige Politur', 'Lackkorrektur bei Waschkratzern, Swirls und Hologrammen.', gr(POLITUR2), data_price=POLITUR2[0])),
        rq('ker', rq_item('ker', 'Keramikversiegelung', 'Keramikversiegelung', 'Starker Lackschutz mit Abperleffekt – dein Auto bleibt länger sauber.', gr(KERAMIK),
                          '<span class="cc-rq__alt-price is-static">inkl. Wäsche, Kneten und 1‑stufiger Politur</span>', data_price=KERAMIK[0], badge='Bester Schutz')),
        rq('felgen', rq_item('felgen', 'Felgen-Keramikversiegelung', 'Felgen-Keramikversiegelung', 'Alle Felgen versiegelt – Bremsstaub haftet deutlich schlechter.',
                             gr(FELGEN_K), data_price=FELGEN_K[0])),
        rq('scheiben', rq_item('scheiben', 'Scheiben-Keramikversiegelung', 'Scheiben-Keramikversiegelung', 'Alle Scheiben – Regen perlt ab, bessere Sicht bei Nacht.',
                               gr(SCHEIBEN_K), data_price=SCHEIBEN_K[0])),
        rq('scheinw', rq_item('scheinw', 'Scheinwerferaufbereitung', 'Scheinwerferaufbereitung', 'Beide Scheinwerfer geschliffen, poliert und UV-versiegelt.',
                              rq_ab(SCHEINWERFER), data_price=SCHEINWERFER)),
        R(r'data-price="119"([^>]*data-key="fleckgeruch")', f'data-price="{FLECK_GERUCH}"$1'),
        R(r'(data-key="fleckgeruch"(?:(?!</label>).)*?<span class="cc-rq__price"><i>ab</i> )119 ' + EU, f'$1{FLECK_GERUCH} €'),
        R(r'data-price="179"([^>]*data-key="notfall")', f'data-price="{NOTFALL}"$1'),
        R(r'(data-key="notfall"(?:(?!</label>).)*?<span class="cc-rq__price"><i>ab</i> )179 ' + EU, f'$1{NOTFALL} €'),
        R(r'Günstiger als einzeln \(79 ' + EU + r' \+ 59 ' + EU + r'\)\.?\s*', ''),
        rq('ab-kb', _abo_html),
    ] + [rq(k, '') for k in _ABO_KEYS[1:]] + [
        R(r'Keramik \+ 2-stufige Politur = Upgrade fuer 200 ' + EU + ' Aufpreis', 'Keramik + 2-stufige Politur = Upgrade, Aufpreis nach Fahrzeuggröße'),
        R(r'Keramik mit 2-stufiger statt 1-stufiger Politur: 200 ' + EU + r' Aufpreis\.', 'Keramik mit 2-stufiger statt 1-stufiger Politur: Aufpreis nach Fahrzeuggröße.'),
        R(r'Keramik mit 2-stufiger Politur \(Upgrade \+200 ' + EU + r'\)', 'Keramik mit 2-stufiger Politur (Upgrade)'),
        R(r'Mit 2-stufiger Politur: 200 ' + EU + r' Aufpreis\.', 'Mit 2-stufiger Politur: Aufpreis nach Fahrzeuggröße.'),
        R(r'Paketangebot Innen und Außen \(ab 145 ' + EU + r'\)', f'Paketangebot Innen und Außen (ab {IA} €)'),
        R(r'<b>ab 145 ' + EU + r'</b><s>einzeln ab 159 ' + EU + '</s>', f'<b>ab {IA} €</b><s>einzeln ab {INNEN + AUSSEN} €</s>'),
        T('Paket „Basic Innen & Außen“ – Innenraum und schonende Handwäsche in einem Termin.', 'Paket „Innen & Außen komplett“ – beides in einem Termin.'),
        R(r'Ja, Paket für ab 145 ' + EU + ' nehmen', f'Ja, Paket für ab {IA} € nehmen'),
        R(r'Einzeln gebucht kosten Innenraumreinigung und Handwäsche ab 159 ' + EU + r' – im Paket sparst du 14 ' + EU + r'\.',
          f'Einzeln gebucht kosten Innen und Außen ab {INNEN + AUSSEN} € – im Paket sparst du {INNEN + AUSSEN - IA} €.'),
        R(r'Die Innenraumreinigung Normal gibt es ab 90 ' + EU + r', die detaillierte Innenreinigung mit Sitzen, Polstern und Lüftungsdüsen ab 150 ' + EU + r'\. Zusatzleistungen wie Tierhaarentfernung \(\+29 ' + EU + r'\), Ozonbehandlung \(\+39 ' + EU + r'\) oder Polster-Tiefenreinigung \(\+59 ' + EU + r'\) sind zusammen mit einer Innenreinigung günstiger als einzeln\.',
          f'Innen komplett gibt es ab {INNEN} € – ein Preis für jeden PKW. Dazu buchbar: Tierhaare (+{TIERHAARE} €), Ozon (+{OZON} €), Polster shampoonieren (+{POLSTER} €).'),
        R(r'Die 1-stufige Politur kostet ab 349 ' + EU + r', die 2-stufige Lackkorrektur ab 549 ' + EU + r'\.',
          f'Die 1-stufige Politur kostet ab {POLITUR1[0]} €, die 2-stufige Lackkorrektur ab {POLITUR2[0]} € – je nach Fahrzeuggröße.'),
        R(r'Die Keramikversiegelung für den Lack gibt es ab 700 ' + EU + r' – inklusive Handwäsche, Kneten, 1-stufiger Politur\.(?: Bis 31\.12\.2026 gibt es zusätzlich ein Nanolex-Waschset im Wert von fast 100 ' + EU + r' geschenkt\.)? Felgen \(\+170 ' + EU + r'\) und Scheiben \(\+80 ' + EU + r'\) kannst du günstiger mitversiegeln lassen\.',
          f'Die Keramikversiegelung für den Lack gibt es ab {KERAMIK[0]} € – inklusive Handwäsche, Kneten, 1-stufiger Politur, je nach Fahrzeuggröße. Felgen (ab {FELGEN_K[0]} €) und Scheiben (ab {SCHEIBEN_K[0]} €) kannst du mitversiegeln lassen.'),
        R(r'Die Scheinwerferaufbereitung gibt es ab 69 ' + EU, f'Die Scheinwerferaufbereitung gibt es ab {SCHEINWERFER} €'),
        R(r'dann kostet sie nur 39 ' + EU + ' Aufpreis', f'dann kostet sie nur {OZON} € Aufpreis'),
        R(r'Das Verkaufs- ' + AMP + r' Leasingrückgabe-Paket ab 229 ' + EU + r' umfasst eine detaillierte Innenreinigung mit Fleckenbehandlung, Kofferraum, Kunststoffpflege und eine Handwäsche mit Schnellversiegelung\.',
          f'Die Aufbereitung vor Leasingrückgabe oder Verkauf ab {IA} € umfasst Innen komplett mit Fleckenbehandlung, Kofferraum, Kunststoffpflege und eine Handwäsche mit Sprühversiegelung.'),
        R(r'Die Wohnmobil-Komplettreinigung ab 800 ' + EU + ' umfasst', f'Die Wohnmobil-Reinigung innen und außen ab {WOMO[2][1][0]} € umfasst'),
    ],
}

# ---------------------------------------------------------------- SEO-Texte (Rank Math), alle mit neuen Preisen
def _seo_ort(text):
    return (text.replace('Innenreinigung ab 90 €', f'Innenreinigung ab {INNEN} €').replace('Politur ab 349 €', f'Politur ab {POLITUR1[0]} €')
            .replace('Keramik ab 700 €', f'Keramik ab {KERAMIK[0]} €'))


SEO_ORT = {
    1048: 'Fahrzeugaufbereitung im Westerwald: Innenreinigung ab 90 €, Politur und Keramik in unserer Halle in Walterschen. Hol- & Bringservice, 4,8 ★ bei Google.',
    1117: 'Fahrzeugaufbereitung für Altenkirchen: Wir holen dein Auto kostenlos ab und bringen es aufbereitet zurück. Innenreinigung ab 90 €, Politur ab 349 €.',
    1259: 'Autoaufbereitung für Hachenburg und Bad Marienberg: Innenreinigung ab 90 €, Politur ab 349 €, Keramik ab 700 €. Wir holen dein Auto ab, Preis vorher.',
    1260: 'Autoaufbereitung für Asbach, Buchholz und Windhagen: Innenreinigung ab 90 €, Politur ab 349 €, Keramik ab 700 €. Abholung aus Asbach nur ca. 11 €.',
    1261: 'Autoaufbereitung für Wissen, Hamm (Sieg) und Betzdorf: Innenreinigung ab 90 €, Politur ab 349 €, Keramik ab 700 €. Abholung aus Wissen ca. 31 €.',
    1263: 'Autoaufbereitung für Neuwied, Rengsdorf und Straßenhaus: Keramik ab 700 €, Politur ab 349 €, Innenreinigung ab 90 €. Abholung aus Neuwied ca. 51 €.',
    1864: 'Autoaufbereitung für Waldbröl und das Oberbergische: Innenreinigung ab 90 €, Politur ab 349 €, Keramik ab 700 €. Wir holen dein Auto ab.',
}
for _id, _d in SEO_ORT.items():
    SEITEN[_id]['beschreibung'] = _seo_ort(_d)
SEITEN[777]['titel'] = f'Keramikversiegelung Westerwald ab {KERAMIK[0]} € | Carcura'
SEITEN[779]['titel'] = f'Scheinwerfer aufbereiten lassen: ab {SCHEINWERFER} € für beide | Carcura'
SEITEN[780]['titel'] = f'Auto-Innenreinigung Westerwald: ab {INNEN} € | Carcura Walterschen'
SEITEN[781]['beschreibung'] = f'Geschenkgutschein für Fahrzeugaufbereitung in Walterschen: Scheinwerfer ab {SCHEINWERFER} €, Innenreinigung ab {INNEN} €, Keramik oder Wunschbetrag. Per WhatsApp anfragen.'
SEITEN[843]['beschreibung'] = f'Autoaufbereitung mit Hol- und Bringservice im Westerwald: bis 10 km kostenlos, darüber 2 € pro km. Innenreinigung ab {INNEN} €, Keramik ab {KERAMIK[0]} €.'
SEITEN[1113]['titel'] = f'Auto polieren lassen im Westerwald ab {POLITUR1[0]} € | Carcura'
SEITEN[1113]['beschreibung'] = f'Autopolitur in Walterschen bei Altenkirchen: 1-stufig ab {POLITUR1[0]} €, 2-stufige Lackkorrektur ab {POLITUR2[0]} €, je nach Fahrzeuggröße. Wäsche und Kneten inklusive.'
SEITEN[1114]['titel'] = f'Auto vor Leasingrückgabe & Verkauf aufbereiten: ab {IA} €'
# Wohnmobil-Seite wurde am 14.12.2026 neu gebaut: ganzer Inhalt ab 05.01. kommt aus seite_wohnmobil.py 2027 → hier nur SEO.
SEITEN[1115] = {'quelle': None,
                'titel': 'Wohnmobil Keramikversiegelung & Aufbereitung Westerwald | Carcura',
                'beschreibung': f'Keramikversiegelung fürs Wohnmobil inkl. Politur ab {WOMO[5][1][0]:,} € in Walterschen bei Altenkirchen: Regenstreifen und Schmutz haften schlechter. Reinigung ab {W_AUSSEN} €.'.replace(',', '.'),
                'regeln': []}
SEITEN[1116]['titel'] = f'Geruch im Auto entfernen: Innen + Ozon ab {INNEN + OZON} € | Westerwald'
SEITEN[1334]['titel'] = f'Tierhaare im Auto entfernen | Westerwald | Carcura'
SEITEN[1335]['titel'] = f'Autositz reinigen & Flecken entfernen: ab {SITZ} € | Westerwald'
SEITEN[311] = {'quelle': None,
               'titel': f'Autoaufbereitung Westerwald: Preisliste ab {AUSSEN} € | Carcura',
               'beschreibung': f'Alle Preise auf einen Blick: Außen ab {AUSSEN} €, Innen ab {INNEN} €, beides ab {IA} €, Scheinwerfer ab {SCHEINWERFER} €. Politur und Keramik nach Fahrzeuggröße. Halle in Walterschen.',
               'regeln': []}
for _d in SEITEN.values():  # Facebook/X-Vorschau gleichziehen
    if _d.get('titel'):
        _d['fb_titel'] = _d['tw_titel'] = _d['titel'].replace(' | Carcura', '')
    if _d.get('beschreibung'):
        _d['fb_beschreibung'] = _d['tw_beschreibung'] = _d['beschreibung']


if __name__ == '__main__':
    ordner = sys.argv[1]
    aus = {}
    for sid, d in SEITEN.items():
        q = d.get('quelle', sid)
        if q is None:
            aus[sid] = {'regeln': [], **{k: ohne_komplett(d[k]) for k in SEO_KEYS if d.get(k)}}
            print(f'{sid}: nur SEO')
            continue
        t = open(f'{ordner}/{q}.html', encoding='utf-8').read()
        qf = re.search(r'<section class="cc-qf" id="schnellanfrage".*?</section>', t, re.S)
        if d.get('nur') == 'schnellanfrage':
            t = qf.group(0)
        elif qf:  # Block 1062 steckt nicht im Seiteninhalt
            t = t.replace(qf.group(0), '')
        regeln, leer = [], 0
        for g in d['regeln']:
            g = [g[0], ohne_komplett(g[1])] + list(g[2:])
            # (?s) für .*? über Zeilen; PHP bekommt dasselbe über den s-Modifikator im Muster
            m = '(?s)' + g[0]
            t2, n = py_sub(m, g[1], t)
            if n == 0:
                leer += 1
                continue
            t = t2
            regeln.append([m, g[1], n, 1])
        for lr in links_regeln(t):
            t = t.replace(lr[0], lr[1])
            regeln.append(lr)
        sichtbar = re.sub(r'<script(?![^>]*ld\+json)[^>]*>.*?</script>|<style.*?</style>|<head.*?</head>', '', t, flags=re.S)
        rest = sorted(set(html.unescape(re.sub(r'<[^>]+>', ' ', x.group(0))) for x in re.finditer(r'.{0,50}' + py(ALT), sichtbar)))
        print(f'{sid}: {len(regeln)} Regeln, {leer} ohne Treffer, alte Preise übrig: {len(rest)}')
        for r_ in rest:
            print('   ·', re.sub(r'\s+', ' ', r_)[-90:])
        aus[sid] = {'regeln': regeln, **{k: ohne_komplett(d[k]) for k in SEO_KEYS if d.get(k)}}
        open(f'{ordner}/neu-{sid}.html', 'w', encoding='utf-8').write(t)
    if len(sys.argv) > 2:
        json.dump(aus, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
