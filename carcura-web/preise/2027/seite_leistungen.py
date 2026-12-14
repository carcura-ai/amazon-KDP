"""Neue Leistungsseite (ID 311) ab 05.01.2027 aus der aktuellen Fassung bauen."""
import sys, re
from bausteine import *

alt, neu = sys.argv[1], sys.argv[2]
c = open(alt, encoding="utf-8").read()


def ersetze(c, a, b, n=1):
    assert c.count(a) == n, (a[:70], c.count(a))
    return c.replace(a, b)


def zwischen(c, start, ende, neu_):
    i = c.index(start); j = c.index(ende, i)
    return c[:i] + neu_ + c[j:]


# 0) Einleitung
c = ersetze(c, "Jede Leistung mit Inhalt und Ab-Preis, Zusätze in Kombination günstiger.", "Jede Leistung mit Inhalt und Ab-Preis. Die Aufbereitung kostet bei jedem PKW gleich viel.")

# 0b) Sprungmarke zur entfernten Empfehlung und Einleitung ohne „Fotos schicken“ / „Halle“ (Nutzer 14.12.2026)
c = ersetze(c, '<li><a href="#cc-sv-empfohlen">Empfohlen</a></li>', '')
c = ersetze(c, "Eilig, z.&nbsp;B. Leasingrückgabe? Schick Fotos per WhatsApp – wir sagen dir meist am selben Tag, ob es klappt.",
            "Eilig, z.&nbsp;B. vor der Leasingrückgabe? Schreib uns per WhatsApp – wir sagen dir meist am selben Tag, ob es klappt.")
c = ersetze(c, "faires Angebot nach Fotos (<a href=\"/firmenkunde/\">Firmenkunden</a>). In unserer Halle in\n        Walterschen bei",
            "faires Angebot nach Besichtigung (<a href=\"/firmenkunde/\">Firmenkunden</a>). Bei uns in\n        Walterschen bei")

# 1) Preisband oben: entfernt (Nutzer 14.12.2026)
i = c.index('<nav class="cc-band"'); j = c.index('</nav>', i) + 6
c = c[:i] + c[j:]

# 2) Empfehlung, Einzelpreise, Abos
abo_rows = "".join(
    f'              <tr><td data-label="Abo" class="cc-sv__name">{n}</td><td data-label="Inhalt">{t}</td>'
    f'<td data-label="Häufigkeit">1× pro Monat</td><td data-label="Preis">'
    f'{pill("Abo: " + n, eur(p) + " / Monat", "pill-abo")}'
    f'<small class="cc-sv__total">Gesamt bei 12 Monaten: {eur(p * 12)}</small></td></tr>\n'
    for n, t, p in ABOS)

womo_rows = "".join(f'<tr><td data-label="Leistung" class="cc-sv__name">{n}</td>'
                    + "".join(f'<td data-label="{l}">{eur(x)}</td>' for l, x in zip(("bis 7 m", "über 7 m"), t))
                    + '</tr>' for n, t in WOMO)

S = f'''  <!-- EINZELPREISE -->
  <div class="cc-sv__sec" id="cc-sv-einzel">
    <div class="cc-sv__shell">
      <div class="cc-sv__head">
        <p class="cc-sv__kicker">Ohne Bindung</p>
        <h2>Einzelne Leistungen, <span>einmalig gebucht.</span></h2>
        <p class="cc-sv__intro">
          Ab-Preise bei normaler Verschmutzung. Die Aufbereitung kostet bei jedem PKW gleich viel – vom Kleinwagen bis zum SUV. Bei Politur und Keramik richtet sich der Preis nach deinem Fahrzeug. Tipp auf einen Preis – die Leistung ist dann in der Anfrage ausgewählt.
        </p>
      </div>
      <ul class="cc-sv__catnav" aria-label="Kategorien">
        <li><a href="#cc-sv-pakete"><b>01</b> Reinigung innen und außen</a></li>
        <li><a href="#cc-sv-politur"><b>02</b> Politur &amp; Scheinwerfer</a></li>
        <li><a href="#cc-sv-schutz"><b>03</b> Keramik &amp; Lackschutz</a></li>
        <li><a href="#cc-sv-extras"><b>04</b> Extras zur Innenreinigung</a></li>
        <li><a href="#cc-sv-womo"><b>05</b> Wohnmobil</a></li>
      </ul>
      <div class="cc-sv__cat" id="cc-sv-pakete">
        <div class="cc-sv__cat-head"><span class="cc-sv__cat-no" aria-hidden="true">01</span><div><h3>Reinigung innen und außen</h3><p>Ein Preis für jeden PKW. Innen und außen zusammen ist günstiger als einzeln. <a href="/auto-innenreinigung/" data-cc-track="intern" data-cc-location="leistungen-innen" style="color:#e8f320;font-weight:700;text-decoration:none;white-space:nowrap">Mehr zur Innenreinigung&nbsp;→</a></p></div></div>
        <div class="cc-sv__single">
{item("Außen komplett", "Handwäsche von Hand, zum Schluss Sprühversiegelung. Ca. 2 Stunden.", AUSSEN_PUNKTE, "", "Außen komplett", ab(AUSSEN), "pill-aussen")}{item("Innen komplett", "Der ganze Innenraum, gründlich. Ca. 3–4 Stunden.", INNEN_PUNKTE, "Polster shampoonieren, Tierhaare, Leder und Ozon gibt es als Zusatz – siehe Extras.", "Innen komplett", ab(INNEN), "pill-innen")}{item("Innen &amp; Außen komplett", "Beides zusammen in einem Termin. Ca. 5 Stunden Handarbeit.", ["Alles aus Außen komplett", "Alles aus Innen komplett", "Günstiger als einzeln gebucht (310&nbsp;€)"], "Ideal auch vor Verkauf oder Leasingrückgabe. Kratzer entfernt erst eine Politur – dafür gibt es Komplett + Politur.", "Innen & Außen komplett", ab(IA), "pill-ia", "Beliebt")}        </div>
      </div>
      <div class="cc-sv__cat" id="cc-sv-politur">
        <div class="cc-sv__cat-head"><span class="cc-sv__cat-no" aria-hidden="true">02</span><div><h3>Politur &amp; Scheinwerfer</h3><p>Weniger Kratzer, mehr Glanz. Gründliche Wäsche und Kneten sind bei jeder Politur dabei. <a href="/autopolitur/" data-cc-track="intern" data-cc-location="leistungen-politur" style="color:#e8f320;font-weight:700;text-decoration:none;white-space:nowrap">Mehr zur Autopolitur&nbsp;→</a></p></div></div>
        <div class="ccp-wahl"></div>
        <div class="cc-sv__single">
{item("Komplett + Politur", "Innen &amp; Außen komplett plus 1-stufige Politur. Ca. 1,5 Tage.", ["Alles aus Innen &amp; Außen komplett", "Kneten des Lacks", "Maschinelle 1-stufige Politur des gesamten Lacks", "Endkontrolle bei gutem Licht"], "", "Komplett + Politur", gr(KOMPLETT_POLITUR), "pill-kp")}{item("1-stufige Politur", "Mehr Glanz, weniger Swirls – inklusive Wäsche und Kneten. Ca. 1 Tag.", ["Gründliche Handwäsche inklusive Felgen und Reifen", "Flugrost- und Teerentfernung", "Kneten des Lacks", "Abkleben von Gummis und Kunststoffteilen", "Maschinelle 1-stufige Politur des gesamten Lacks", "Endkontrolle bei gutem Licht"], "Reduziert leichte Waschkratzer und frischt matten Lack sichtbar auf.", "1-stufige Politur", gr(POLITUR1), "pill-p1")}{item("2-stufige Politur", "Lackkorrektur bei Waschkratzern, Swirls und Hologrammen. Ca. 1,5 Tage.", ["Alles aus der 1-stufigen Politur", "Schleifpolitur gegen tiefere Kratzer", "Hochglanzpolitur für Tiefe und Klarheit"], "Kratzer bis in die Farbschicht lassen sich nicht vollständig auspolieren – das sagen wir dir vorher ehrlich.", "2-stufige Politur", gr(POLITUR2), "pill-p2")}{item("Scheinwerfer aufbereiten", "Beide Scheinwerfer wieder klar, mit UV-Schutz.", ["Abkleben der Umgebung", "Nassschleifen in mehreren Stufen", "Politur bis zur klaren Oberfläche", "UV-Schutzversiegelung gegen erneutes Vergilben"], "", "Scheinwerfer aufbereiten", ab(SCHEINWERFER), "pill-sw")}        </div>
      </div>
      <div class="cc-sv__cat" id="cc-sv-schutz">
        <div class="cc-sv__cat-head"><span class="cc-sv__cat-no" aria-hidden="true">03</span><div><h3>Keramik &amp; Lackschutz</h3><p>Langzeitschutz mit XPERTCOAT HYBRID. <a href="/keramikversiegelung/" data-cc-track="intern" data-cc-location="leistungen-keramik" style="color:#e8f320;font-weight:700;text-decoration:none;white-space:nowrap">Mehr zur Keramik&nbsp;→</a></p></div></div>
        <div class="cc-sv__single">
{item("Keramikversiegelung", "Mit Wäsche, Kneten und 1-stufiger Politur. Ca. 2 Tage.", ["Gründliche Handwäsche und Dekontamination", "Kneten des Lacks", "1-stufige Politur", "Auftragen der Keramikversiegelung Bauteil für Bauteil", "Aushärtung und Pflegeanleitung für zu Hause", "Kostenlose Nachkontrolle nach 6 Monaten"], "Laut Hersteller bis 5 Jahre oder 70.000 km, je nach Pflege. Schützt vor UV-Strahlung, Vogelkot und Streusalz.", "Keramikversiegelung", gr(KERAMIK), "pill-k", "Langzeitschutz")}{item("Keramik + Lackkorrektur", "Keramik mit 2-stufiger Politur für stark beanspruchten Lack. Ca. 2,5 Tage.", ["Alles aus der Keramikversiegelung", "2-stufige Politur statt 1-stufig"], "", "Keramik mit 2-stufiger Politur", gr(KERAMIK2), "pill-k2")}{item("Felgen-Keramik", "Keramikversiegelung auf allen vier Felgen.", ["Felgen gründlich gereinigt und entfettet", "Keramik auf allen vier Felgen"], "Felgen lassen sich danach viel leichter reinigen.", "Felgen-Keramik", gr(FELGEN_K), "pill-fk")}{item("Scheiben-Keramik", "Keramikversiegelung auf allen Scheiben.", ["Scheiben gereinigt und poliert", "Keramik auf allen Scheiben"], "Regen perlt schon bei geringer Geschwindigkeit ab.", "Scheiben-Keramik", gr(SCHEIBEN_K), "pill-sk")}        </div>
      </div>
      <div class="cc-sv__cat" id="cc-sv-extras">
        <div class="cc-sv__cat-head"><span class="cc-sv__cat-no" aria-hidden="true">04</span><div><h3>Extras zur Innenreinigung</h3><p>Zusätze buchst du zu Innen komplett oder Innen &amp; Außen komplett. Etwas anderes? Sag uns einfach, was du brauchst.</p></div></div>
        <div class="cc-sv__single">
{item("Polster und Sitze shampoonieren", "Tiefenreinigung im Sprühextraktionsverfahren.", [], "", "Polster-Tiefenreinigung", "+" + eur(POLSTER), "pill-polster")}{item("Tierhaare entfernen", "Aus Teppich, Sitzen und Kofferraum.", [], "", "Tierhaarentfernung", "+" + eur(TIERHAARE), "pill-tier")}{item("Ozon gegen Geruch", "Im geschlossenen Fahrzeug, Lüftung inklusive.", [], "", "Ozonbehandlung", "+" + eur(OZON), "pill-ozon")}{item("Leder reinigen und pflegen", "Sitze, Lenkrad und Schaltknauf.", [], "", "Lederreinigung", "+" + eur(LEDER), "pill-leder")}{item("Lederversiegelung", "Schützt vor Abrieb und Verfärbung.", [], "", "Lederversiegelung", "+" + eur(LEDERVERS), "pill-ledervers")}{item("Einzelner Sitz / Fleck", "Ein Sitz oder eine Fleckenstelle, ohne Innenreinigung.", [], "", "Einzelner Sitz", ab(SITZ), "pill-sitz")}{item("Fleck + Geruch", "Polster-Tiefenreinigung und Ozon, z. B. nach Milch, Kakao oder Hund.", [], "", "Fleck + Geruch", ab(FLECK_GERUCH), "pill-fleckgeruch")}{item("Notfall-Reinigung", "Erbrochenes oder ausgelaufene Getränke, mit Desinfektion und Ozon.", [], "", "Notfall-Reinigung", ab(NOTFALL), "pill-notfall")}{item("Motorraum", "Schonend gereinigt und gepflegt.", [], "", "Motorraum", ab(MOTORRAUM), "pill-motor")}        </div>
      </div>
      <div class="cc-sv__cat" id="cc-sv-womo">
        <div class="cc-sv__cat-head"><span class="cc-sv__cat-no" aria-hidden="true">05</span><div><h3>Wohnmobil</h3><p>Preis nach Länge: bis 7&nbsp;m und über 7&nbsp;m. Über 7&nbsp;m sprechen wir den Ort vorher mit dir ab. <a href="/wohnmobil-aufbereitung/" data-cc-track="intern" data-cc-location="leistungen-womo" style="color:#e8f320;font-weight:700;text-decoration:none;white-space:nowrap">Mehr zum Wohnmobil&nbsp;→</a></p></div></div>
        <div class="cc-sv__tablewrap">
          <table>
            <caption class="cc-sv__sr-only">Wohnmobil-Preise nach Länge</caption>
            <thead><tr><th scope="col">Leistung</th><th scope="col">bis 7 m</th><th scope="col">über 7 m</th></tr></thead>
            <tbody>{womo_rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <!-- ABOS -->
  <div class="cc-sv__sec cc-sv__sec--soft" id="cc-sv-abos">
    <div class="cc-sv__shell">
      <div class="cc-sv__head">
        <p class="cc-sv__kicker">Regelmäßige Pflege</p>
        <h2>Pflege-Abos – <span>einmal im Monat.</span></h2>
        <p class="cc-sv__intro">
          Dein Auto bleibt dauerhaft gepflegt. Ein Preis für jeden PKW. Start mit einer normalen Aufbereitung zum Einzelpreis.
          12 Monate Mindestlaufzeit, danach monatlich kündbar. Mehr als ein Termin im Monat planen wir individuell als Firmen- oder Flottentarif.
        </p>
      </div>
      <div class="cc-sv__tablewrap">
        <table>
          <caption class="cc-sv__sr-only">Abos mit Inhalt, Häufigkeit und Monatspreis</caption>
          <thead><tr><th scope="col">Abo</th><th scope="col">Inhalt</th><th scope="col">Häufigkeit</th><th scope="col">Preis</th></tr></thead>
          <tbody>
{abo_rows}          </tbody>
        </table>
      </div>
      <p class="cc-sv__note">
        Alle Preise sind Endpreise; als Kleinunternehmer nach § 19 UStG weisen wir keine Umsatzsteuer aus.
        Bei starker Verschmutzung oder Tierhaaren sagen wir dir vor Vertragsbeginn, was es kostet. Bestehende Abos laufen zu ihren Bedingungen weiter.
        Für Firmenkunden, Fuhrparks und Flotten erstellen wir individuelle Tarife –
        <a href="/firmenkunde/" class="cc-sv__inline">zum Firmenkundenbereich</a>.
      </p>
    </div>
  </div>

  '''
c = zwischen(c, "<!-- EMPFOHLEN -->", "<!-- ERGEBNISSE -->", S)

# 2b) Leistungslisten: drei Punkte sichtbar, Rest kompakt aufklappen (Nutzer 14.12.2026)
HL_CSS = """  <style id="cc-sv-hl-css">
  /* 14.12.2026: drei Punkte immer sichtbar, Rest kompakt aufklappen */
  .cc-sv .cc-sv__hl{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px}
  .cc-sv .cc-sv__hl li,.cc-sv .cc-sv__det li{position:relative;padding-left:24px;color:#d2d3d8;font-size:13.5px;line-height:1.5}
  .cc-sv .cc-sv__hl li::before,.cc-sv .cc-sv__det li::before{content:"";position:absolute;left:0;top:.2em;width:16px;height:16px;border-radius:50%;background:rgba(232,243,32,.14) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 8.3l2.2 2.2 4.8-5' fill='none' stroke='%23e8f320' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/16px no-repeat}
  .cc-sv .cc-sv__hl li b,.cc-sv .cc-sv__det li b{display:inline;font-size:inherit;font-weight:700;color:#fff}
  .cc-sv .cc-sv__det{margin-top:6px}
  .cc-sv .cc-sv__det ul{gap:6px 24px;margin:6px 0 0;padding:0}
  .cc-sv .cc-sv__det[open]>ul,.cc-sv .cc-sv__det[open]>.cc-sv__det-note{animation:ccSvAuf .45s cubic-bezier(.2,.9,.2,1) both}
  .cc-sv .cc-sv__det[open]>.cc-sv__det-note{animation-delay:.08s}
  @keyframes ccSvAuf{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){.cc-sv .cc-sv__det[open]>*{animation:none}}
  </style>
"""
c = ersetze(c, "<!-- EINZELPREISE -->", HL_CSS + "  <!-- EINZELPREISE -->")

# 3) FAQ-Antworten mit Preisen
faq = [
 (re.compile(r'(<summary>Was kostet eine Autoaufbereitung bei Carcura\?</summary>\s*<p class="cc-faq__a">).*?(</p>)', re.S),
  f'Außen komplett kostet ab {eur(AUSSEN)}, Innen komplett ab {eur(INNEN)} und Innen &amp; Außen komplett ab {eur(IA)} – gleich für jeden PKW. Politur und Keramik richten sich nach der Fahrzeuggröße: die 1-stufige Politur beginnt bei {eur(POLITUR1[0])}, die Keramikversiegelung inklusive Wäsche, Kneten und Politur bei {eur(KERAMIK[0])}. Es sind Ab-Preise inklusive aller Steuern – als Kleinunternehmer nach §&nbsp;19 UStG weisen wir keine Umsatzsteuer aus. Starke Verschmutzung oder Tierhaare können den Preis erhöhen; das sagen wir dir vor dem Termin.'),
 (re.compile(r'<summary>Warum sind Zusatzleistungen in Kombination günstiger\?</summary>\s*<p class="cc-faq__a">.*?</p>', re.S),
  f'<summary>Was kosten Zusätze wie Tierhaare oder Ozon?</summary>\n          <p class="cc-faq__a">Zusätze buchst du zur Innenreinigung: Tierhaare +{eur(TIERHAARE)}, Ozon gegen Geruch +{eur(OZON)}, Polster-Tiefenreinigung +{eur(POLSTER)}, Lederreinigung +{eur(LEDER)}. In der <a href="/anfragen/">Anfrage</a> rechnet der Richtwert das automatisch.</p>'),
 (re.compile(r'(<summary>Was kostet es, das Auto polieren zu lassen\?</summary>\s*<p class="cc-faq__a">).*?(</p>)', re.S),
  f'Die 1-stufige Politur gibt es ab {eur(POLITUR1[0])}, die 2-stufige Lackkorrektur gegen Waschkratzer, Swirls und Hologramme ab {eur(POLITUR2[0])} – bei SUV und Van etwas mehr. Gründliche Handwäsche, Flugrost- und Teerentfernung und Kneten sind immer enthalten. Einzelne Kratzer polieren wir auch punktuell – schick uns dazu ein Foto.'),
 (re.compile(r'Für Glanz zwischendurch gibt es die Handwäsche mit Wachs ab 99 €\.'),
  f'Für die Pflege danach gibt es das Keramik-Abo ab {eur(120)} im Monat.'),
 (re.compile(r'– ab 69&nbsp;€ für beide Scheinwerfer zusammen\.'), f'– ab {eur(SCHEINWERFER)} für beide Scheinwerfer zusammen.'),
 (re.compile(r'(<summary>Was gehört zur Aufbereitung vor der Leasingrückgabe\?</summary>\s*<p class="cc-faq__a">).*?(</p>)', re.S),
  f'Dafür passt Innen &amp; Außen komplett ab {eur(IA)}: Innenraum bis in jede Fuge, Handwäsche und Sprühversiegelung. Flecken behandeln wir auf Wunsch mit der Polster-Tiefenreinigung (+{eur(POLSTER)}). Kratzer und Dellen beseitigt das nicht – dafür gibt es Komplett + Politur.'),
 (re.compile(r'(<summary>Reinigt ihr auch Wohnmobile\?</summary>\s*<p class="cc-faq__a">).*?(</p>)', re.S),
  f'Ja. Innen &amp; Außen komplett kostet ab {eur(WOMO[2][1][0])} (bis 7&nbsp;m), die Handwäsche mit Sprühversiegelung {eur(200)}. Über 7&nbsp;m sprechen wir den Ort vorher mit dir ab. Alle Preise nach Länge stehen oben in der Tabelle.'),
 (re.compile(r'(<summary>Gibt es bei den Pflege-Abos eine Mindestlaufzeit\?</summary>\s*<p class="cc-faq__a">).*?(</p>)', re.S),
  f'Ja, 12 Monate, danach monatlich kündbar. In der Tabelle findest du neben dem Monatspreis auch den Gesamtbetrag über die Mindestlaufzeit – beim Innen + Außen-Abo sind das zum Beispiel {eur(2400)}. Mehr als einen Termin im Monat planen wir individuell als <a href="/firmenkunde/">Firmen- oder Flottentarif</a>.'),
]
k = c.index('<script type="application/ld+json">')
sicht, rest = c[:k], c[k:]
for rx, rep in faq:
    n = len(rx.findall(sicht)); assert n == 1, (rx.pattern[:60], n)
    if rx.groups == 2:
        sicht = rx.sub(lambda m: m.group(1) + rep + m.group(2), sicht)
    else:
        sicht = rx.sub(lambda m: rep, sicht)
c = sicht + rest
c = farbskript_fix(c)
c = ersetze_jsonld(c, "ItemList", itemlist_jsonld(SERVICES))
c = ersetze_jsonld(c, "FAQPage", faq_aus_html(c))

open(neu, "w", encoding="utf-8").write(links_fix(ohne_komplett(c)))
print("ok", len(c))
