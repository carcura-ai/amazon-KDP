"""Inhalte aller Prototyp-Seiten. Texte: Live-Texte von carcura.info (Stand 14.12.2026), wo nötig neu im ghost-Stil.
Preise ausschließlich aus PREISE-V5.txt (über build.P)."""
from build import (page, doc, pagehead, klasse_bar, klasse, prow, plist, price, ba, reviews, REVIEWS, REVIEWS_KER, faq_live,
                   steps, close, related, bullets, prices_section, img, words, wa, ICON, LEGAL, INCL_AUSSEN, INCL_INNEN,
                   IMG, U, TEL, TEL_TXT, MAIL, ADDR, HOURS, LIVE, ORTE, PAGES, href, escape, stars, BFA_IMG, BFA_ALT, BFA_URL)

WA_DEFAULT = "Hallo Carcura, ich möchte einen Termin anfragen."
KER_FIX = {
    "Wie lange hält die Versiegelung?": "Laut Hersteller bis zu 5 Jahre oder 70.000 km. Wie lange es bei dir hält, hängt von Pflege, Waschanlage und Nutzung ab. Mit richtiger Handwäsche und dem Keramik-Abo holst du das Maximum heraus.",
    "Was ist mit SUV, Transporter oder Wohnmobil?": "Für SUV, Van und Oberklasse gilt der Preis „Groß“ (ab 1.190 €). Wohnmobile rechnen wir nach Länge, ab 1.790 € inklusive Politur. Transporter: Angebot nach Fotos.",
}


# ================================================================= Startseite
@page("start", "Startseite", "Kernseiten", "voll")
def start():
    paths = [
        ("leistungen", "Außen komplett", "Handwäsche, Felgen, Falze, Sprühversiegelung", "aussen"),
        ("auto-innenreinigung", "Innen komplett", "Jede Fuge, Polster, Kunststoff, Scheiben", "innen"),
        ("leistungen", "Innen + Außen komplett", "Beides an einem Termin", "ia"),
        ("autopolitur", "Politur", "Waschkratzer raus, Glanz zurück", "pol1"),
        ("keramikversiegelung", "Keramikversiegelung", "Inklusive Wäsche, Kneten und Politur", "ker"),
    ]
    rows = "".join(f'<a class="path" href="{href(s)}"><h3>{t}</h3><p>{d}</p>{price(k)}</a>' for s, t, d, k in paths)
    rows += f'<a class="path" href="wohnmobil-aufbereitung.html"><h3>Wohnmobil</h3><p>Preise nach Länge, Keramik inklusive Politur</p>{price(fixed="200 €")}</a>'
    rows += f'<a class="path" href="firmenkunde.html"><h3>Händler &amp; Firmen</h3><p>Verkaufsfertig vom Hof, ab 10 Autos im Monat 10 % zurück</p>{price(fixed="100 €")}</a>'
    body = f"""
<section class="hero"><div class="wrap hero__grid">
<div class="hero__copy">
<h1 class="words">{words("Mehr als nur sauber.")}<span class="sr-only"> Fahrzeugaufbereitung im Westerwald</span></h1>
<p style="margin:0;font-weight:650;font-size:var(--fs-l)">Fahrzeugaufbereitung im Westerwald</p>
<p class="lead">Innen, außen, Politur, Keramik. Von Hand in unserer Halle in Walterschen. Auf Wunsch holen wir dein Auto ab.</p>
<ul class="hero__facts">
<li>Innen + Außen {price("ia")}</li><li>Keramik {price("ker")}</li><li><strong>Abholung bis 10 km gratis</strong></li></ul>
<div class="btn-row"><a class="btn btn--y" href="{wa(WA_DEFAULT)}">{ICON["wa"]}Fotos per WhatsApp</a><a class="btn" href="anfragen.html">Anfrage senden</a><a class="btn btn--ghost" href="tel:{TEL}">{ICON["tel"]}{TEL_TXT}</a></div>
<p class="note" style="margin:0">{stars()} 4,8 aus 19 Google-Bewertungen <span class="check">Zahl live prüfen</span></p>
</div>
<div class="hero__media">
<figure class="frame frame--tall light drift" style="margin:0">{img("team", eager=True)}<figcaption>Alex und Richy, Inhaber. Jedes Auto machen wir selbst.</figcaption></figure>
<figure class="frame frame--sq" style="margin:0">{img("m2_front")}</figure>
<figure class="frame frame--sq" style="margin:0">{img("audi_tt")}</figure>
</div>
</div></section>

<section class="section" aria-labelledby="w-h" style="padding-top:0"><div class="wrap">
<div class="split" style="margin-bottom:32px;align-items:end"><div class="section-head" style="margin:0"><h2 id="w-h">Was darf’s sein?</h2><p class="lead">Ab-Preise, Stand 2027. Schick uns Fotos, dann sagen wir dir den genauen Preis vor dem Termin.</p></div>
{klasse(paper=False, title="Dein Auto")}</div>
<div class="paths">{rows}</div>
<p class="legal">{LEGAL}</p>
<p style="margin-top:20px"><a class="link" href="leistungen.html">Alle Leistungen, Extras und Abos</a></p>
</div></section>

<section class="section paper" aria-labelledby="ba-h"><div class="wrap ba-grid">
<div>{ba("m2_v", "m2_n", "Vorher und nachher: Front eines BMW M2")}</div>
<div><h2 id="ba-h">Echte Autos aus unserer Halle. Keine Symbolbilder.</h2>
<p class="lead">Zieh am Regler: Das ist dieselbe BMW-M2-Front vor und nach der Wäsche. Alle Fotos auf dieser Seite sind bei uns in Walterschen entstanden.</p>
<div class="btn-row" style="margin-top:24px"><a class="btn btn--ink" href="galerie.html">Zur Galerie</a><a class="btn" href="https://www.instagram.com/_carcura_/" rel="noopener">Mehr auf Instagram</a></div></div>
</div></section>

<section class="section" aria-labelledby="st-h"><div class="wrap">
<div class="section-head"><h2 id="st-h">In drei Schritten zum sauberen Auto.</h2></div>
{steps([("Fotos schicken", "Per WhatsApp oder Formular. Du bekommst ein faires Angebot, meist am selben Tag."),
        ("Termin ausmachen", "Meist in 1–2 Wochen, auch abends und samstags. Bis 10 km holen wir kostenlos ab."),
        ("Gepflegt zurück", "Bezahlt wird bei der Übergabe, mit Karte oder auf Rechnung. Ab 500 € mit 50 % Anzahlung.")])}
</div></section>

{reviews()}

<section class="section paper" aria-labelledby="abo-h"><div class="wrap split">
<div class="section-head" style="margin:0"><h2 id="abo-h">Einmal im Monat gepflegt.</h2><p class="lead">Mit dem Abo bleibt dein Auto in Form, und der Termin geht schneller. Start mit einer normalen Aufbereitung, danach monatlich.</p>
<a class="link" href="leistungen.html#abos">Abos und Bedingungen</a></div>
{plist([prow("Außen-Abo", "abo_a", suffix="<small>/Monat</small>", cta=False), prow("Innen-Abo", "abo_i", suffix="<small>/Monat</small>", cta=False),
        prow("Innen + Außen-Abo", "abo_ia", suffix="<small>/Monat</small>", cta=False), prow("Keramik-Abo", "abo_k", suffix="<small>/Monat</small>", desc="Nur für Autos mit Keramik: keramikgerechte Wäsche, Booster alle 3 Monate, Nachkontrolle einmal im Jahr.", cta=False)])}
</div></section>

<section class="section" aria-labelledby="ort-h"><div class="wrap split">
<div><h2 id="ort-h">Abholen bis 10 km kostenlos.</h2>
<p class="lead">Wir holen dein Auto zu Hause oder am Arbeitsplatz ab und bringen es zurück. Weiter weg kostet jeder Kilometer über die 10 km 2 €, Hin- und Rückweg inklusive.</p>
<ul class="places">{"".join(f'<li><a href="{href(s)}">{t}</a></li>' for s, t in ORTE)}</ul>
<p style="margin-top:20px"><a class="link" href="hol-und-bringservice.html">So funktioniert der Hol- &amp; Bringservice</a></p></div>
<div class="callout"><h3>So findest du uns</h3><p>{ADDR}</p><p class="muted">{HOURS}</p>
<div class="btn-row"><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=Hauptstr.+7,+57632+Walterschen" rel="noopener">Route in Google Maps</a></div>
<p class="note">Karte bewusst als Link statt eingebetteter Karte: lädt nichts von Google, bevor du klickst.</p></div>
</div></section>

{faq_live("home", drop=("☰",), fix={
        "Was kostet eine Aufbereitung bei euch?": "Außen komplett ab 130 €, innen komplett ab 180 €, innen und außen ab 270 €, jeweils für jeden PKW. Politur ab 480 €, Keramik ab 990 € (große Autos und Wohnmobile mehr). Dein Angebot bekommst du vorher, am schnellsten mit 2–3 Fotos per WhatsApp.",
        "Muss ich mein Auto nach Walterschen bringen?": "Nein. Im Umkreis von 10 km holen wir kostenlos ab, weiter entfernt für 2 € pro zusätzlichem Kilometer."}, title="Häufige Fragen.")}
{close()}"""
    return doc("start", "Fahrzeugaufbereitung Westerwald mit Abholung | Carcura", "Carcura: Fahrzeugaufbereitung von Hand in Walterschen bei Altenkirchen. Innenreinigung, Politur, Keramik. Abholung bis 10 km kostenlos.", body, trust=True)


# ================================================================= Leistungen
@page("leistungen", "Leistungen & Preise", "Kernseiten", "voll")
def leistungen():
    a = [
        prow("Außen komplett", "aussen", desc="Von der Vorwäsche bis zur Sprühversiegelung, inklusive Felgen und Falzen.", incl=INCL_AUSSEN, meta="Wohnmobil: Handwäsche außen inkl. Sprühversiegelung, alle Längen"),
        prow("Innen komplett", "innen", link="auto-innenreinigung", desc="Ersetzt „Innen Normal“ und „Innen Detailliert“: Wir machen den Innenraum immer ganz.", incl=INCL_INNEN),
        prow("Innen + Außen komplett", "ia", desc="Beides an einem Termin.", incl=INCL_INNEN + INCL_AUSSEN, tag="Beliebt"),
        prow("Komplett + 1-stufige Politur", "kpol", desc="Innen und außen komplett, dazu Maschinenpolitur am ganzen Lack.", tag="Neu"),
        prow("Scheinwerfer aufbereiten", "scheinw", link="scheinwerfer-aufbereiten", desc="Beide Scheinwerfer: anschleifen, klar polieren, UV-Schutz."),
    ]
    b = [
        prow("Politur 1-stufig", "pol1", link="autopolitur", desc="Inklusive Handwäsche, Flugrost- und Teerentfernung und Kneten. Gegen leichte Waschkratzer und matten Lack.", meta="Wohnmobil: Hochglanzpolitur + Versiegelung"),
        prow("Politur 2-stufig (Lackkorrektur)", "pol2", link="autopolitur", desc="Erst Schleifpolitur gegen Swirls und Kratzer, dann Hochglanz ohne Hologramme."),
        prow("Keramikversiegelung", "ker", link="keramikversiegelung", desc="XPERTCOAT HYBRID inklusive Wäsche, Kneten und 1-stufiger Politur. Bis zu 5 Jahre laut Hersteller.", tag="Empfehlung", meta="Meist 3 Tage in der Halle"),
        prow("Keramik + 2-stufige Politur", "ker2", link="keramikversiegelung", desc="Für Lack mit Swirls, Waschkratzern und Hologrammen."),
        prow("Felgen-Keramik", "felgker", desc="Alle vier Felgen. Bremsstaub haftet deutlich schlechter."),
        prow("Scheiben-Keramik", "scheibker", desc="Alle Scheiben. Regen perlt ab, bessere Sicht bei Nacht."),
    ]
    c = [prow(n, k, desc=d, cta=False, meta=m) for n, k, d, m in [
        ("Polster / Sitze shampoonieren", "polster", "Sprühextraktion, tief aus dem Stoff.", "Zusatz zur Innenreinigung"),
        ("Tierhaare", "tier", "Aus Teppich, Sitzen, Ritzen und Kofferraum.", "Zusatz zur Innenreinigung"),
        ("Ozon gegen Geruch", "ozon", "Zersetzt Geruch in Polstern, Himmel und Lüftung.", "Zusatz zur Innenreinigung"),
        ("Leder reinigen und pflegen", "leder", "Sitze, Lenkrad, Verkleidungen.", "Zusatz zur Innenreinigung"),
        ("Lederversiegelung", "lederversieg", "XPERTCOAT LEATHER, nach der Lederreinigung.", "Zusatz"),
        ("Einzelner Sitz (Fleck)", "sitz", "Ein Sitz oder eine Fleckenstelle, nass gereinigt.", "Einzeln buchbar"),
        ("Fleck + Geruch", "fleckgeruch", "Polster-Fleck mit Ozonbehandlung, z. B. nach Milch oder Kakao.", "Einzeln buchbar"),
        ("Notfall-Reinigung", "notfall", "Erbrochenes: Sitze und Teppich, Desinfektion, Ozon. Wir schieben dich schnell dazwischen.", "Einzeln buchbar"),
        ("Motorraum", "motor", "Schonend gereinigt, Undichtigkeiten fallen leichter auf.", "Einzeln buchbar")]]
    c.append(prow("Hol- und Bringservice", fixed="0 €", ab=False, desc="Bis 10 km um Walterschen kostenlos, danach 2 € pro Kilometer.", link="hol-und-bringservice", cta=False))
    abo_rows = [("Außen-Abo", "abo_a", "130 €", "1,5 Std."), ("Innen-Abo", "abo_i", "180 €", "2,5 Std."), ("Innen + Außen-Abo", "abo_ia", "270 €", "3,5 Std."),
                ("Keramik-Abo (außen, keramikgerecht + Booster)", "abo_k", "–", "1,75 Std."), ("Keramik-Abo + Innen", "abo_ki", "–", "4,25 Std.")]
    abo_tbl = "".join(f'<tr><th scope="row">{n}</th><td class="n">{price(k)}</td><td class="n">{e}</td><td class="n">{t}</td></tr>' for n, k, e, t in abo_rows)
    body = f"""
{pagehead("Leistungen &amp; Preise", "Leistungen und Preise. Komplett, nicht halb.", "Jede Aufbereitung bei uns ist komplett: Wäsche, Innenraum, Politur, Keramik. Wähl dein Fahrzeug, dann siehst du deinen Ab-Preis.", aside=f'<div class="callout"><h3>Unsicher, was dein Auto braucht?</h3><p class="muted">Schick 2–3 Fotos. Wir sagen dir auch, wenn die günstigere Leistung reicht.</p><a class="btn btn--y" href="{wa("Hallo Carcura, ich schicke euch Fotos von meinem Auto.")}">{ICON["wa"]}Fotos schicken</a></div>', ctas=False)}
{klasse_bar()}
<section class="section paper" aria-labelledby="g1"><div class="wrap">
<div class="pgroup"><div class="pgroup__head"><h2 id="g1">Aufbereitung</h2><p class="note">Ein Preis für jeden PKW</p></div>{plist(a)}</div>
<div class="pgroup"><div class="pgroup__head"><h2 id="g2">Politur und Keramik</h2><p class="note">Preis nach Größe</p></div>{plist(b)}</div>
<div class="pgroup"><div class="pgroup__head"><h2 id="g3">Extras</h2><p class="note">Zusätze gelten zusammen mit einer Innenreinigung</p></div>{plist(c)}</div>
<div class="pgroup" id="abos"><div class="pgroup__head"><h2 id="g4">Abos, einmal im Monat</h2><p class="note">Wohnmobil-Abo auf Anfrage</p></div>
<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">Abo-Preise im Vergleich</caption><thead><tr><th scope="col">Abo (1 Termin pro Monat)</th><th scope="col" class="n">Preis / Monat</th><th scope="col" class="n">Einzeln</th><th scope="col" class="n">Zeit bei gepflegtem Auto</th></tr></thead><tbody>{abo_tbl}</tbody></table></div>
<ul class="bullets" style="margin-top:20px"><li>Start mit einer normalen Aufbereitung zum Einzelpreis.</li><li>Mindestlaufzeit 3 Monate, danach monatlich kündbar, direkt über „Verträge hier kündigen“.</li><li>Termin bis 24 Stunden vorher verschiebbar. Keramik-Abo nur für Autos mit Keramik: Booster alle 3 Monate, Nachkontrolle einmal im Jahr.</li></ul>
</div>
<div class="pgroup"><div class="pgroup__head"><h2 id="g5">Für Händler und Firmen</h2></div>
<div class="callout"><p>Innen + Außen ohne Politur ab <b>100 €</b>, mit Politur ab <b>200 €</b>. Ab 10 Fahrzeugen im Monat 10 % Gutschrift. Firmenarbeiten 65 € pro Stunde.</p><a class="link" href="firmenkunde.html">Konditionen für Händler &amp; Firmen</a></div></div>
<p class="legal">{LEGAL}</p>
</div></section>
<section class="section" aria-labelledby="bah"><div class="wrap ba-grid">
<div><h2 id="bah">Der Unterschied liegt im Detail.</h2><p class="lead">Sitzrahmen und Fußraum, vorher und nachher. Genau die Stellen, die eine schnelle Wäsche übersieht.</p></div>
<div>{ba("sitz_v", "sitz_n", "Vorher und nachher: Sitzrahmen und Fußraum")}</div></div></section>
<section class="section paper" aria-labelledby="st"><div class="wrap"><div class="section-head"><h2 id="st">Vier Schritte zum gepflegten Auto.</h2></div>
{steps([("Fahrzeug zeigen", "2–3 Fotos per WhatsApp oder über das Formular."), ("Empfehlung bekommen", "Wir sagen dir, was nötig ist, mit Preis."), ("Termin ausmachen", "Meist in 1–2 Wochen, auch abends und samstags."), ("Sauber abholen", "Oder wir bringen es dir. Bezahlt wird bei Übergabe.")])}
</div></section>
{faq_live("leistungen", pick=["Was kostet eine Autoaufbereitung", "Wie lange hält eine Keramik", "Reinigt ihr auch Wohnmobile", "Gibt es bei den Pflege-Abos", "Wie bekomme ich einen Termin"], fix={
        "Was kostet eine Autoaufbereitung": "Außen komplett ab 130 €, innen komplett ab 180 €, innen und außen ab 270 €, jeweils für jeden PKW. Politur und Keramik richten sich nach der Größe: Politur ab 480 € (groß 570 €), Keramik ab 990 € (groß 1.190 €). Den verbindlichen Preis bekommst du nach Fotos, vor dem Termin.",
        "Wie lange hält eine Keramik": "Laut Hersteller bis zu 5 Jahre oder 70.000 km, je nach Pflege und Nutzung. Mit Handwäsche und dem Keramik-Abo holst du das Maximum heraus.",
        "Reinigt ihr auch Wohnmobile": "Ja. Die Preise richten sich nach der Länge: Handwäsche außen 200 €, innen und außen komplett ab 480 €, Keramik inklusive Politur ab 1.790 €. Alles auf der Seite Wohnmobil.",
        "Gibt es bei den Pflege-Abos": "Ja, 3 Monate. Danach kannst du monatlich kündigen, ganz einfach über den Button „Verträge hier kündigen“ unten auf jeder Seite."})}
{close()}"""
    return doc("leistungen", "Leistungen & Preise 2027: Autoaufbereitung Westerwald | Carcura", "Alle Preise für Autoaufbereitung im Westerwald: Außen ab 130 €, Innen ab 180 €, Politur ab 480 €, Keramik ab 990 €. Nach Fahrzeuggröße.", body)


# ================================================================= Keramik (Leistungsdetail-Vorlage)
@page("keramikversiegelung", "Keramikversiegelung", "Leistungen", "voll")
def keramik():
    rows = [
        prow("Keramikversiegelung", "ker", desc="XPERTCOAT HYBRID. Inklusive Handwäsche, Dekontamination, Kneten und 1-stufiger Politur.", tag="Empfehlung", meta="Meist 3 Tage in der Halle"),
        prow("Keramik + 2-stufige Politur", "ker2", desc="Für Lack mit Swirls, Waschkratzern und Hologrammen."),
        prow("+ Felgen-Keramik", "felgker", desc="XPERTCOAT WHEEL, alle vier Felgen. Bis 750 °C, bis 3 Jahre laut Hersteller."),
        prow("+ Scheiben-Keramik", "scheibker", desc="Alle Scheiben. Regen perlt ab, bessere Sicht bei Nacht."),
        prow("+ Leder versiegeln", "lederversieg", desc="XPERTCOAT LEATHER nach der Lederreinigung: schützt vor Flecken, Abrieb und UV."),
        prow("Keramik-Abo", "abo_k", suffix="<small>/Monat</small>", desc="Keramikgerechte Wäsche einmal im Monat, Booster alle 3 Monate, Nachkontrolle einmal im Jahr."),
    ]
    body = f"""
{pagehead('<a href="leistungen.html">Leistungen</a> / Keramikversiegelung', "Keramikversiegelung mit offenen Karten.", "XPERTCOAT HYBRID: eine Schicht, bis zu 5 Jahre Standzeit laut Hersteller. Vorher polieren wir, ausgehärtet wird in unserer Halle in Walterschen.", media="politur", from_key="ker", from_label="inkl. Wäsche, Kneten und 1-stufiger Politur", wa_text="Hallo Carcura, ich interessiere mich für eine Keramikversiegelung.")}
{klasse_bar()}
<section class="section" aria-labelledby="f-h"><div class="wrap split">
<div><h2 id="f-h">XPERTCOAT HYBRID – die Fakten.</h2><p class="lead">SiO₂-Keramik mit Nanodiamanten, Graphenoxid und Carbon Nanotubes. Alles Herstellerangaben.</p>
<p class="muted">Auch für Felgen, Kunststoff, Scheinwerfer und Lackschutzfolie.</p></div>
<dl class="facts">
<div><dt>1 Schicht</dt><dd>Single-Layer-System, bis 1,5 µm</dd></div>
<div><dt>bis 5 Jahre</dt><dd>oder 70.000 km laut Hersteller</dd></div>
<div><dt>bis 165°</dt><dd>Wasserkontaktwinkel, Wasser perlt stark ab</dd></div>
<div><dt>bis 350 °C</dt><dd>temperaturbeständig</dd></div>
<div><dt>pH 3–11</dt><dd>beständig gegen saure und alkalische Reiniger</dd></div>
<div><dt>12 Std.</dt><dd>erste Aushärtung in der Halle</dd></div>
</dl></div></section>
<section class="section paper" aria-labelledby="a-h"><div class="wrap">
<div class="section-head"><h2 id="a-h">So versiegeln wir dein Auto.</h2><p class="lead">Keramik hält nur so gut wie die Vorbereitung.</p></div>
{steps([("Waschen und dekontaminieren", "Handwäsche, Flugrost- und Teerentfernung, Kneten. Gummis und Kunststoff abkleben."),
        ("Lack prüfen und polieren", "Unter Licht sehen wir jeden Kratzer. 1-stufig für Glanz, 2-stufig bei Swirls."),
        ("Versiegeln und aushärten", "In der Halle, 12 Stunden erste Aushärtung. Übergabe mit Pflegeanleitung.")])}
<div class="callout" style="margin-top:40px"><p><b>Ehrlich vorab:</b> Kratzer bis in die Farbschicht gehen nicht ganz raus. Bleibt der Fingernagel hängen, sagen wir dir das vor dem Termin.</p></div>
</div></section>
<section class="section" aria-labelledby="b-h"><div class="wrap ba-grid">
<div>{ba("niere_v", "niere_n", "Vorher und nachher: BMW-M2-Frontniere")}</div>
<div><h2 id="b-h">Ergebnisse, keine Symbolbilder.</h2><p class="lead">BMW M2, Frontniere vor und nach der Aufbereitung. Alle Fotos sind bei uns in Walterschen entstanden.</p>
<figure class="frame" style="margin:24px 0 0;aspect-ratio:4/5;max-width:320px">{img("abperl")}<figcaption>Abperleffekt nach der Keramik</figcaption></figure></div>
</div></section>
{prices_section("Keramik und Zusätze.", "Preis nach Größe. Wohnmobile rechnen wir nach Länge.", rows)}
<section class="section" aria-labelledby="p-h"><div class="wrap split">
<div><h2 id="p-h">Damit die Keramik lange hält.</h2><p class="lead">Zur Übergabe bekommst du eine Pflegeanleitung.</p></div>
{bullets(["<b>Richtig waschen.</b> Von Hand mit Shampoo für versiegelte Lacke, Zwei-Eimer-Prinzip, keine Waschanlage mit Bürsten.",
          "<b>Keramik-Abo.</b> Einmal im Monat keramikgerechte Wäsche, Booster alle 3 Monate.",
          "<b>Nachkontrolle.</b> Wir prüfen Abperleffekt, Glanz und Kanten, kostenlos."])}
</div></section>
{reviews(REVIEWS_KER)}
{faq_live("keramikversiegelung", drop=("☰",), fix=KER_FIX, paper=True, title="Keramik – ehrlich beantwortet.")}
{related([("autopolitur", "Autopolitur", "Swirls und Kratzer raus", "pol1"), ("scheinwerfer-aufbereiten", "Scheinwerfer", "Wieder klar, mit UV-Schutz", "scheinw"), ("wohnmobil-aufbereitung", "Wohnmobil", "Keramik nach Länge", None), ("auto-innenreinigung", "Innenreinigung", "Dazu buchbar", "innen")], "Mehr Glanz, mehr Schutz.")}
{close("3 Fotos vom Lack. Du bekommst ein faires Angebot.", "Wir sagen dir, ob 1-stufig reicht. Antwort meist am selben Tag.", "Hallo Carcura, ich schicke euch Fotos vom Lack für eine Keramikversiegelung.")}"""
    return doc("keramikversiegelung", "Keramikversiegelung Westerwald ab 990 € | Carcura", "Keramikversiegelung XPERTCOAT HYBRID in Walterschen: inkl. Wäsche, Kneten und Politur. Ab 990 €, SUV ab 1.190 €.", body)


# ================================================================= Galerie
GAL = [
    ("m2_front", "aussen", ""), ("porsche", "aussen", ""), ("m2_n", "lack vn", "Nachher"), ("m2_v", "lack vn", "Vorher"),
    ("audi_tt", "lack", ""), ("m2_innen", "innen", ""), ("tank_v", "aussen vn", "Vorher"), ("tank_n", "aussen vn", "Nachher"),
    ("schwarz", "lack", ""), ("cockpit", "innen", ""), ("ford_schaum", "aussen", ""), ("weiss", "lack", ""),
    ("sitz_v", "innen vn", "Vorher"), ("sitz_n", "innen vn", "Nachher"), ("felge", "aussen", ""), ("a6", "lack", ""),
    ("m2_heck", "aussen", ""), ("opel", "lack", ""), ("ford_innen", "innen", ""), ("m2_seite", "aussen", ""),
    ("politur", "lack", ""), ("abperl", "lack", ""), ("bmw3", "lack", ""), ("niere_v", "lack vn", "Vorher"), ("niere_n", "lack vn", "Nachher"),
    ("e300", "aussen", ""),
]


@page("galerie", "Galerie", "Kernseiten", "voll")
def galerie():
    cats = [("alle", "Alle"), ("aussen", "Außen"), ("innen", "Innen"), ("lack", "Politur & Keramik"), ("vn", "Vorher / Nachher")]
    count = lambda c: len(GAL) if c == "alle" else sum(1 for _, cs, _ in GAL if c in cs.split())
    btns = "".join(f'<button type="button" data-f="{c}" aria-pressed="{"true" if c == "alle" else "false"}">{t}<span>{count(c)}</span></button>' for c, t in cats)
    def badge(b):
        if not b:
            return ""
        cls = "badge badge--a" if b == "Nachher" else "badge"
        return f'<span class="{cls}">{b}</span>'
    items = "".join(
        f'<li data-cat="{cs}"><figure><div class="frame">{img(k)}{badge(b)}</div><figcaption>{escape(IMG[k][1])}</figcaption></figure></li>'
        for k, cs, b in GAL)
    body = f"""
{pagehead("Galerie", "Ergebnisse sehen.", "Fotos aus unserer Halle in Walterschen, an Autos unserer Kunden. Kennzeichen machen wir unkenntlich.", ctas=False, aside=f'<p class="muted" style="margin:0">Mehr Autos, auch als Video, zeigen wir laufend auf Instagram.</p><a class="btn" href="https://www.instagram.com/_carcura_/" rel="noopener">@_carcura_ auf Instagram</a>')}
<section class="section" aria-labelledby="g-h" style="padding-top:48px"><div class="wrap">
<h2 id="g-h" class="sr-only">Fotos filtern</h2>
<div class="filters" role="group" aria-label="Fotos filtern" data-filters="#gal">{btns}</div>
<p class="sr-only" aria-live="polite" data-filter-status></p>
<ul class="gal" id="gal">{items}</ul>
</div></section>
<section class="section paper" aria-labelledby="v-h"><div class="wrap">
<div class="section-head"><h2 id="v-h">Vorher und nachher, zum Schieben.</h2><p class="lead">Dieselbe Stelle, dasselbe Licht.</p></div>
<div class="strip" style="grid-auto-columns:minmax(260px,32%)">
<div>{ba("tank_v", "tank_n", "Vorher und nachher: Tankklappe")}<p class="note">Tankklappe, Ford</p></div>
<div>{ba("m2_v", "m2_n", "Vorher und nachher: BMW-M2-Front")}<p class="note">Front, BMW M2</p></div>
<div>{ba("sitz_v", "sitz_n", "Vorher und nachher: Sitzrahmen")}<p class="note">Sitzrahmen und Fußraum</p></div>
<div>{ba("niere_v", "niere_n", "Vorher und nachher: Frontniere")}<p class="note">Frontniere, BMW M2</p></div>
</div></div></section>
{close("Dein Auto sieht bald auch so aus?", "Schick uns ein Foto. Wir sagen dir, was drin ist und was es kostet.")}"""
    return doc("galerie", "Galerie: Ergebnisse unserer Fahrzeugaufbereitung | Carcura", "Echte Fotos aus der Carcura-Halle in Walterschen: Außenwäsche, Innenreinigung, Politur und Keramik, vorher und nachher.", body)


# ================================================================= Händler & Firmen
@page("firmenkunde", "Händler & Firmen", "Kernseiten", "voll")
def firmenkunde():
    rows = [
        prow("Innen + Außen ohne Politur", fixed="100 €", desc="Verkaufsaufbereitung: Handwäsche mit Felgen, Innenreinigung mit Sitzen, Kunststoff und Scheiben. Fester Umfang, Tierhaare und starke Flecken extra.", req="Guten Tag, wir sind Autohändler und interessieren uns für die Händlerkonditionen."),
        prow("Innen + Außen mit Politur", fixed="200 €", desc="Wie oben, dazu 1-stufige Maschinenpolitur gegen Waschkratzer und matten Lack.", req="Guten Tag, wir sind Autohändler und interessieren uns für die Händlerkonditionen."),
        prow("Mengenbonus", fixed="10 %", ab=False, desc="Ab 10 Fahrzeugen im Kalendermonat: 10 % des Monatsumsatzes als Gutschrift auf die nächste Rechnung, wenn alle Rechnungen des Monats bezahlt sind.", cta=False),
        prow("Firmenarbeiten nach Stunde", fixed="65 €", ab=False, suffix="<small>/Std.</small>", desc="Fuhrparkpflege, Transporter, Sonderfälle. Auf Wunsch im festen Rhythmus mit Abholung am Standort.", req="Guten Tag, wir möchten Fahrzeuge unserer Firma pflegen lassen."),
    ]
    body = f"""
{pagehead("Händler &amp; Firmen", "Verkaufsfertig vom Hof.", "Wir bereiten Gebrauchtwagen, Inzahlungnahmen und Leasingrückläufer auf: mit festem Ansprechpartner, Terminfenstern und klaren Händlerpreisen.", media="e300", ctas=False)}
<section class="section--tight section" style="padding-top:40px"><div class="wrap"><div class="btn-row"><a class="btn btn--y" href="tel:{TEL}">{ICON["tel"]}Jetzt anrufen</a><a class="btn" href="{wa("Guten Tag, wir sind Autohändler und möchten ein Fahrzeug zur Probe aufbereiten lassen.")}">{ICON["wa"]}Per WhatsApp</a><a class="btn btn--ghost" href="#gespraech">Gespräch vereinbaren</a></div>
<dl class="facts facts--3" style="margin-top:40px"><div><dt>Fester Kontakt</dt><dd>Direkt mit den Gründern, kein Callcenter</dd></div><div><dt>Abholung vom Hof</dt><dd>Und verkaufsfertig zurück</dd></div><div><dt>Westerwald &amp; Rhein-Sieg</dt><dd>Eigene Halle in Walterschen</dd></div></dl>
</div></section>
<section class="section paper" id="preise" aria-labelledby="k-h"><div class="wrap">
<div class="section-head"><h2 id="k-h">Händlerpreise 2027.</h2><p class="lead">Ein Preis pro Fahrzeug, egal ob Polo oder SUV. Am besten starten Sie mit einem Probefahrzeug.</p></div>
{plist(rows)}
<p class="legal">Endpreise. Als Kleinunternehmer nach § 19 UStG weisen wir keine Umsatzsteuer aus. Gültig ab 05.01.2027. Für Einzelaufträge Ihrer Kunden gelten die normalen <a href="leistungen.html">Preise</a>.</p>
</div></section>
<section class="section" aria-labelledby="v-h"><div class="wrap split">
<div><h2 id="v-h">Fahrzeuge, die sich verkaufen lassen.</h2><p class="lead">Der erste Eindruck verkauft, im Inserat und auf dem Hof. Wir bereiten auf, Ihr Team verkauft.</p></div>
{bullets(["<b>Bessere Inseratfotos.</b> Glänzender Lack, saubere Felgen, aufgeräumter Innenraum, klare Scheinwerfer.",
          "<b>Starker erster Eindruck.</b> Kein Geruch, keine Tierhaare, keine Flecken bei der Besichtigung.",
          "<b>Wir holen ab und bringen zurück.</b> Vom Hof in die Halle und verkaufsfertig zurück.",
          "<b>Planbare Durchläufe.</b> Abgestimmte Terminfenster, damit Fahrzeuge nicht unnötig stehen.",
          "<b>Auslieferung und Keramik für Ihre Käufer.</b> Sie bieten Keramik als Zusatzprodukt an, wir führen sie aus.",
          "<b>Fuhrparkpflege für Firmen.</b> Innen und außen im festen Rhythmus oder auf Abruf."])}
</div></section>
<section class="section paper" aria-labelledby="s-h"><div class="wrap">
<div class="section-head"><h2 id="s-h">In vier Schritten zur Zusammenarbeit.</h2></div>
{steps([("Kurz anrufen oder schreiben", "Wie viele Fahrzeuge im Monat, was ist Ihnen wichtig?"), ("Fahrzeug zur Probe", "Wir holen ein erstes Auto ab. Sie sehen das Ergebnis, bevor Sie sich festlegen."), ("Ablauf abstimmen", "Leistungsstufe, Terminfenster, Abholung."), ("Laufende Zusammenarbeit", "Fahrzeug abgeholt, verkaufsfertig zurück.")])}
</div></section>
<section class="section paper" id="gespraech" aria-labelledby="fo-h" style="padding-top:0"><div class="wrap">
<div class="section-head"><h2 id="fo-h">Gespräch vereinbaren.</h2><p class="lead">Wir melden uns zeitnah, meist am selben Tag.</p></div>
<form class="form" data-proto novalidate>
<div class="grid-2">
<div class="field" data-req="Bitte geben Sie den Namen des Betriebs an."><label for="h-firma">Betrieb</label><input class="input" id="h-firma" name="firma" autocomplete="organization" required><span class="err" aria-live="polite"></span></div>
<div class="field" data-req="Bitte nennen Sie eine Telefonnummer."><label for="h-tel">Telefon</label><input class="input" id="h-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" required><span class="err" aria-live="polite"></span></div>
</div>
<div class="grid-2">
<div class="field"><label for="h-name">Ansprechpartner <span class="hint">(optional)</span></label><input class="input" id="h-name" name="name" autocomplete="name"></div>
<div class="field"><label for="h-menge">Fahrzeuge pro Monat</label><select class="select" id="h-menge" name="menge"><option>1–3</option><option>4–9</option><option>10 oder mehr</option><option>Fuhrpark / Firmenwagen</option></select></div>
</div>
<div class="field"><label for="h-msg">Nachricht <span class="hint">(optional)</span></label><textarea class="textarea" id="h-msg" name="msg" placeholder="z. B. Durchlaufzeit, Abholadresse, Leistungsstufe …"></textarea></div>
<p class="note">Wir nutzen Ihre Angaben nur für diese Anfrage. <a href="datenschutz.html">Datenschutz</a></p>
<div><button class="btn btn--ink" type="submit">Gespräch anfragen</button></div>
</form>
<div class="form-done" tabindex="-1" hidden><b>Danke, Ihre Anfrage ist angekommen.</b> Wir rufen Sie zurück. (Prototyp: Es wurde nichts gesendet.)</div>
</div></section>
{close("Ihr nächstes Fahrzeug. Verkaufsfertig.", "Anruf oder WhatsApp genügt. Auch für Fuhrparks und Firmenflotten.", "Guten Tag, wir sind Autohändler und möchten mehr über die Händlerkonditionen erfahren.")}"""
    return doc("firmenkunde", "Fahrzeugaufbereitung für Autohändler im Westerwald | Carcura", "Händlerpreise 2027: Innen + Außen 100 €, mit Politur 200 €, ab 10 Autos 10 % Gutschrift. Abholung vom Hof.", body)


# ================================================================= Anfragen
@page("anfragen", "Anfragen", "Kernseiten", "voll")
def anfragen():
    choices = [("Außen komplett", "aussen"), ("Innen komplett", "innen"), ("Innen + Außen komplett", "ia"), ("Komplett + Politur", "kpol"),
               ("Politur", "pol1"), ("Keramikversiegelung", "ker"), ("Scheinwerfer", "scheinw"), ("Tierhaare", "tier"), ("Geruch / Ozon", "ozon"),
               ("Fleck im Sitz", "sitz"), ("Notfall (z. B. Erbrochenes)", "notfall"), ("Abo", "abo_a")]
    ch = "".join(f'<label class="choice"><input type="checkbox" name="leistung" value="{escape(n)}"><span>{n}<em>{price(k)}</em></span></label>' for n, k in choices)
    ch += '<label class="choice"><input type="checkbox" name="leistung" value="Wohnmobil"><span>Wohnmobil<em>nach Länge</em></span></label><label class="choice"><input type="checkbox" name="leistung" value="Etwas anderes"><span>Etwas anderes<em>nach Fotos</em></span></label>'
    body = f"""
{pagehead("Anfragen", "Anfrage senden. Antwort meist am selben Tag.", "Kreuz an, was dein Auto braucht. Fotos per WhatsApp machen das Angebot genauer, sind aber kein Muss.", ctas=False, aside=f'<div class="callout"><h3>Schneller per WhatsApp</h3><p class="muted">2–3 Fotos, Preis meist am selben Tag.</p><div class="btn-row"><a class="btn btn--y" href="{wa("Hallo Carcura, ich möchte einen Termin anfragen. Fotos schicke ich mit.")}">{ICON["wa"]}WhatsApp öffnen</a><a class="btn" href="tel:{TEL}">{ICON["tel"]}{TEL_TXT}</a></div></div>')}
<section class="section paper" aria-labelledby="fo-h"><div class="wrap">
<h2 id="fo-h" class="sr-only">Anfrageformular</h2>
<form class="form" data-proto novalidate>
<fieldset><legend>1. Was soll gemacht werden?</legend><div class="choices">{ch}</div></fieldset>
<fieldset><legend>2. Dein Fahrzeug</legend>
{klasse(title="Fahrzeugklasse")}
<div class="grid-2">
<div class="field"><label for="a-auto">Marke und Modell <span class="hint">(optional)</span></label><input class="input" id="a-auto" name="auto" placeholder="z. B. VW Golf" autocomplete="off"></div>
<div class="field"><label for="a-termin">Wunschtermin <span class="hint">(optional)</span></label><input class="input" id="a-termin" name="termin" autocomplete="off" placeholder="z. B. Samstag vormittags"></div>
</div>
<div class="field"><span class="lbl" id="ab-l">Sollen wir das Auto abholen?</span><div class="choices" role="radiogroup" aria-labelledby="ab-l">
<label class="choice"><input type="radio" name="abholung" value="nein" checked><span>Nein, ich bringe es</span></label>
<label class="choice"><input type="radio" name="abholung" value="ja"><span>Ja, bitte abholen<em>bis 10 km gratis</em></span></label></div></div>
<div class="field"><label for="a-ort">PLZ und Ort für die Abholung <span class="hint">(optional)</span></label><input class="input" id="a-ort" name="ort" autocomplete="postal-code" placeholder="z. B. 57610 Altenkirchen"></div>
</fieldset>
<fieldset><legend>3. Wie erreichen wir dich?</legend>
<div class="grid-2">
<div class="field" data-req="Bitte gib deinen Namen an."><label for="a-name">Name</label><input class="input" id="a-name" name="name" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
<div class="field" data-req="Bitte gib eine Nummer für Rückruf oder WhatsApp an."><label for="a-tel">Telefon oder WhatsApp</label><input class="input" id="a-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" required><span class="err" aria-live="polite"></span></div>
</div>
<div class="field"><label for="a-mail">E-Mail <span class="hint">(optional)</span></label><input class="input" id="a-mail" name="mail" type="email" inputmode="email" autocomplete="email" spellcheck="false"></div>
<div class="field"><label for="a-msg">Nachricht <span class="hint">(optional)</span></label><textarea class="textarea" id="a-msg" name="msg" placeholder="Was ist dir wichtig? Flecken, Gerüche, Kratzer …"></textarea></div>
</fieldset>
<p class="note">Mit dem Absenden nutzen wir deine Angaben nur für diese Anfrage. <a href="datenschutz.html">Datenschutz</a></p>
<div><button class="btn btn--ink" type="submit">Anfrage senden</button></div>
</form>
<div class="form-done" tabindex="-1" hidden><b>Danke, deine Anfrage ist da.</b> Wir melden uns meist noch am selben Tag. (Prototyp: Es wurde nichts gesendet.)</div>
</div></section>
<section class="section" aria-labelledby="tk-h"><div class="wrap split">
<div><h2 id="tk-h">5 Felder sammeln. Innen &amp; Außen gratis.</h2><p class="lead">Mit der Carcura-Treuekarte lohnt sich jeder Besuch. Frag beim nächsten Termin nach deiner Karte.</p></div>
<div class="btn-row"><a class="btn" href="treuekarte.html">Zur Treuekarte</a><a class="btn btn--ghost" href="gutschein.html">Gutschein verschenken</a></div>
</div></section>
{close("Lieber kurz sprechen?", "Ruf an oder schreib uns per WhatsApp. Sind wir gerade am Auto, rufen wir zurück.")}"""
    return doc("anfragen", "Fahrzeugpflege anfragen | Carcura Walterschen", "Anfrage für Autoaufbereitung in Walterschen: Leistung wählen, Fahrzeug angeben, Antwort meist am selben Tag.", body)


# ================================================================= Wohnmobil
@page("wohnmobil-aufbereitung", "Wohnmobil", "Kernseiten", "voll")
def wohnmobil():
    T = [("Handwäsche außen inkl. Sprühversiegelung", ["200", "200", "200"]), ("Innen komplett", ["320", "370", "430"]),
         ("Innen + Außen komplett", ["480", "540", "590"]), ("Hochglanzpolitur + Versiegelung", ["750", "960", "1.230"]),
         ("Komplett + Politur", ["1.020", "1.230", "1.550"]), ("Keramik inklusive Politur", ["1.790", "2.290", "2.890"])]
    tr = "".join(f'<tr><th scope="row">{n}{" <span class=tag>Empfehlung</span>" if "Keramik" in n else ""}</th>' + "".join(f'<td class="n" data-col="{i+1}">ab {v} €</td>' for i, v in enumerate(vs)) + "</tr>" for n, vs in T)
    sub = """<div class="klasse"><span class="klasse__label" id="wl">Länge deines Wohnmobils</span>
<div class="seg" role="group" aria-labelledby="wl"><span class="seg__thumb" aria-hidden="true"></span><button type="button" data-l="1" aria-pressed="true">bis 6 m<small>Kastenwagen</small></button><button type="button" data-l="2" aria-pressed="false">6–7,5 m<small>Teilintegriert</small></button><button type="button" data-l="3" aria-pressed="false">über 7,5 m<small>Integriert, Liner</small></button></div>
<p class="klasse__hint" data-klasse-hint aria-live="polite"></p></div>"""
    body = f"""
<section class="pagehead"><div class="wrap">
<p class="crumbs"><a href="start.html">Start</a> / Wohnmobil</p>
<div class="pagehead__grid">
<div><h1 class="words">{words("Keramik fürs Wohnmobil. Weniger schrubben, mehr reisen.")}</h1>
<p class="lead">Regenstreifen, Insekten und Schmutz haften schlechter, Lack und GFK sind vor Sonne geschützt, die Wäsche geht schneller. Gewaschen, poliert und versiegelt in unserer Halle.</p>
<div style="display:grid;gap:20px;margin-top:28px"><div class="from">{price("ker")}<small>Keramik inklusive Politur</small></div>
<div class="btn-row"><a class="btn btn--y" href="{wa("Hallo Carcura, ich möchte ein Angebot für mein Wohnmobil. Länge: ")}">{ICON["wa"]}Angebot per WhatsApp</a><a class="btn" href="anfragen.html">Anfrage-Formular</a></div></div></div>
<div class="pagehead__aside"><div class="callout"><h3>Passt es in die Halle?</h3><p class="muted">Bis 4 m Höhe und 7 m Länge versiegeln wir drinnen. Bei längeren Fahrzeugen sprechen wir den Ort vorher mit dir ab.</p></div></div>
</div></div></section>
<section class="section paper" id="preise" aria-labelledby="wp-h"><div class="wrap">
<div class="section-head"><h2 id="wp-h">Preise nach Länge.</h2><p class="lead">Ab-Preise bei normaler Verschmutzung. Dein Angebot bekommst du nach Länge und Zustand, vor dem Termin.</p></div>
<div style="margin-bottom:24px;max-width:640px">{sub}</div>
<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">Wohnmobil-Preise nach Länge</caption><thead><tr><th scope="col">Leistung</th><th scope="col" class="n" data-col="1">bis 6 m</th><th scope="col" class="n" data-col="2">6–7,5 m</th><th scope="col" class="n" data-col="3">über 7,5 m</th></tr></thead><tbody>{tr}</tbody></table></div>
<p class="legal">Extras wie Ozon gegen Geruch, Polster oder Abo: Angebot nach Fotos. {LEGAL}</p>
</div></section>
<section class="section" aria-labelledby="wk-h"><div class="wrap split">
<div><h2 id="wk-h">Darum versiegeln wir jedes Wohnmobil.</h2><p class="lead">Ein Wohnmobil steht viel draußen und hat riesige Flächen. Genau da zahlt sich Keramik am meisten aus.</p></div>
{bullets(["<b>Regenstreifen haften kaum.</b> Die schwarzen Streifen unter Fenstern und Dachkanten lassen sich meist einfach abwaschen.",
          "<b>Wäsche geht schneller.</b> Wasser perlt ab und nimmt den Schmutz mit. Weniger Zeit auf der Leiter.",
          "<b>Schutz vor Sonne.</b> Lack und GFK kreiden und vergilben langsamer.",
          "<b>Insekten lösen sich leichter.</b> Mücken, Baumharz und Vogelkot gehen ohne Kratzen ab.",
          "<b>Werterhalt.</b> Glänzende Wände ohne Streifen, beim Verkauf zählt der erste Eindruck.",
          "<b>Schonend für Dichtungen.</b> Keine scharfen Reiniger, die Gummi und Acrylfenster angreifen."])}
</div></section>
<section class="section paper" aria-labelledby="ws-h"><div class="wrap">
<div class="section-head"><h2 id="ws-h">In sechs Schritten zum Schutz.</h2><p class="lead">Keramik ist nur so gut wie die Vorarbeit.</p></div>
{steps([("Waschen", "Handwäsche inklusive Dach. Regenstreifen, Insekten und Grünbelag kommen runter."), ("Kneten", "Festsitzender Schmutz und Flugrost raus aus dem Lack."), ("Polieren", "Die matte, kreidende Schicht kommt runter."),
        ("Versiegeln", "Fläche für Fläche auf Lack und GFK."), ("Aushärten", "In der Halle, geschützt vor Regen und Staub."), ("Übergabe", "Wir zeigen dir, wie du danach richtig wäschst.")], n=3)}
</div></section>
<section class="section" aria-labelledby="wi-h"><div class="wrap split">
<div><h2 id="wi-h">Vom Dach bis zur letzten Schublade.</h2><p class="lead">Was genau dabei ist, steht vorher im Angebot. Wohnwagen und Kastenwagen machen wir auch.</p></div>
{bullets(["Außen: Vorwäsche und Handwäsche inklusive Dach, Wänden und Klappen.", "Außen: Fenster schonend gereinigt, Felgen und Reifen.",
          "Innen: alle Schränke, Fächer und Schubladen ausgewischt.", "Innen: Küche mit Kochfeld, Spüle und Kühlschrank.",
          "Innen: Bad und Nasszelle, Polster gesaugt, Böden, Fenster und Rollos.", "Fahrerhaus komplett wie bei einer PKW-Innenreinigung."])}
</div></section>
{faq_live("wohnmobil-aufbereitung", drop=("☰",), paper=True, fix={
        "Was kostet eine Wohnmobil-Aufbereitung?": "Je nach Länge: Handwäsche außen 200 €, innen und außen komplett ab 480 €, Keramik inklusive Politur ab 1.790 €. Den Endpreis bestätigen wir nach Länge und Zustand vor dem Termin."})}
{close("3 Fotos vom Wohnmobil. Du bekommst ein faires Angebot.", "Sag uns dazu die Länge und was dir wichtig ist.", "Hallo Carcura, ich möchte ein Angebot für mein Wohnmobil. Länge: ")}"""
    return doc("wohnmobil-aufbereitung", "Wohnmobil Keramikversiegelung & Aufbereitung Westerwald | Carcura", "Wohnmobil-Aufbereitung nach Länge: Handwäsche 200 €, innen + außen ab 480 €, Keramik inkl. Politur ab 1.790 €.", body, force_k="wm")


# ================================================================= Leistungs-Vorlagen
def service(slug, crumb, h1, lead, media, from_key, from_label, does_title, does, note, rows, faq_src, faq_fix=None, faq_drop=(), rel=None, ba_pair=None, close_t=None, wa_text=None, extra=""):
    ba_html = ""
    if ba_pair:
        ba_html = f'<section class="section" aria-labelledby="ba-{slug}"><div class="wrap ba-grid"><div>{ba(*ba_pair[:2], ba_pair[2])}</div><div><h2 id="ba-{slug}">{ba_pair[3]}</h2><p class="lead">{ba_pair[4]}</p></div></div></section>'
    body = f"""
{pagehead(f'<a href="leistungen.html">Leistungen</a> / {crumb}', h1, lead, media=media, from_key=from_key, from_label=from_label, wa_text=wa_text)}
{klasse_bar()}
<section class="section" aria-labelledby="d-{slug}"><div class="wrap split">
<div><h2 id="d-{slug}">{does_title}</h2>{f'<p class="lead">{note}</p>' if note else ''}</div>
{bullets(does)}
</div></section>
{extra}
{prices_section("Was es kostet.", "Ab-Preise bei normaler Verschmutzung. Dein Angebot bekommst du vor dem Termin.", rows)}
{ba_html}
{faq_live(faq_src, drop=("☰",) + tuple(faq_drop), fix=faq_fix)}
{related(rel) if rel else ""}
{close(close_t or "Schick uns ein Foto. Du bekommst ein faires Angebot.", wa_text=wa_text or WA_DEFAULT)}"""
    return body


@page("auto-innenreinigung", "Innenreinigung", "Leistungen", "vorlage")
def innen():
    body = service("auto-innenreinigung", "Innenreinigung", "Auto-Innenreinigung im Westerwald. Wie neu einsteigen.",
                   "Von Hand in unserer Halle: jede Fuge, Polster, Kunststoff, Scheiben, Kofferraum. Zusätze wie Tierhaare sind mit der Innenreinigung günstiger.",
                   "cockpit", "innen", "Innen komplett, jeder PKW",
                   "Was „Innen komplett“ heißt.", INCL_INNEN, "Kein „Normal“ oder „Detailliert“ mehr: Wir machen den Innenraum immer ganz. Starke Verschmutzung? Angebot nach Fotos.",
                   [prow("Innen komplett", "innen", incl=INCL_INNEN, tag="Basis"), prow("Innen + Außen komplett", "ia", incl=INCL_AUSSEN),
                    prow("+ Polster / Sitze shampoonieren", "polster", cta=False), prow("+ Tierhaare", "tier", link="tierhaare-auto-entfernen", cta=False),
                    prow("+ Ozon gegen Geruch", "ozon", link="geruch-im-auto-entfernen", cta=False), prow("+ Leder reinigen und pflegen", "leder", cta=False),
                    prow("+ Lederversiegelung", "lederversieg", cta=False), prow("Innen-Abo, einmal im Monat", "abo_i", suffix="<small>/Monat</small>", cta=False)],
                   "auto-innenreinigung", faq_drop=("Was ist der Unterschied zwischen Normal",), faq_fix={
                       "Was kostet eine Auto-Innenreinigung": "Innen komplett kostet ab 180 €, für jeden PKW gleich, bei normaler Verschmutzung. Bei starker Verschmutzung schick uns Fotos, dann machen wir dir ein faires Angebot.",
                       "Bekommt ihr Hundehaare": "Ja, mit Spezialbürsten für Teppich und Polster und dem Tornador für Ritzen und Nähte. Zusammen mit der Innenreinigung kostet das +40 €. Gegen Hundegeruch hilft zusätzlich die Ozonbehandlung.",
                       "Was hilft gegen Rauch": "Die Ozonbehandlung: Das Gerät arbeitet im geschlossenen Fahrzeug und zersetzt Geruchsmoleküle in Polstern, Dachhimmel, Teppich und Lüftung. Zur Innenreinigung +50 €, dabei entfernen wir auch die Ursache.",
                       "Bekommt ihr Flecken aus den Sitzen": "Wir behandeln Flecken vor und reinigen Stoffsitze per Sprühextraktion, das Schmutzwasser wird direkt abgesaugt. Zur Innenreinigung +70 €.",
                       "Gibt es die Innenreinigung auch regelmäßig": "Ja, als Innen-Abo für 130 € im Monat, einmal im Monat. Mindestlaufzeit 3 Monate, danach monatlich kündbar."},
                   rel=[("tierhaare-auto-entfernen", "Tierhaare", "Hundehaare raus, auch die feinen", "tier"), ("geruch-im-auto-entfernen", "Geruch entfernen", "Ozon statt Duftbaum", "ozon"), ("autositz-reinigen-flecken", "Fleck im Sitz", "Sprühextraktion", "sitz")],
                   ba_pair=("sitz_v", "sitz_n", "Vorher und nachher: Sitzrahmen", "Sauber bis in die Fugen.", "Keine Symbolbilder: Diese Fotos entstehen bei uns in Walterschen, an Autos unserer Kunden."),
                   close_t="Wieder gerne einsteigen.")
    return doc("auto-innenreinigung", "Auto-Innenreinigung Westerwald ab 180 € | Carcura Walterschen", "Innen komplett ab 180 € für jeden PKW: jede Fuge, Polster, Kunststoff, Scheiben. Zusätze Tierhaare, Ozon, Leder.", body)


@page("autopolitur", "Autopolitur", "Leistungen", "vorlage")
def politur():
    body = service("autopolitur", "Autopolitur", "Auto polieren lassen. Glanz statt Swirls.",
                   "Waschkratzer, Kringel im Sonnenlicht, matter Lack: Eine Maschinenpolitur holt die Farbtiefe zurück. Handwäsche, Flugrost- und Teerentfernung und Kneten sind immer dabei.",
                   "schwarz", "pol1", "1-stufig, inkl. Wäsche und Kneten",
                   "Sechs Schritte zu klarem Lack.", ["Gründliche Handwäsche inklusive Felgen und Reifen.", "Flugrost- und Teerentfernung, danach Kneten des Lacks.",
                                                      "Gummis und Kunststoffteile abkleben, damit nichts ausbleicht.", "1-stufig: Maschinenpolitur des ganzen Lacks für mehr Glanz und weniger Swirls.",
                                                      "2-stufig: erst Schleifpolitur gegen Kratzer, dann Hochglanz ohne Hologramme.", "Endkontrolle bei gutem Licht, erst dann geht das Auto zurück."],
                   "Leichte Waschkratzer: meist 1-stufig. Swirls und Hologramme: 2-stufig. Entschieden wird unter Licht. Bleibt der Fingernagel im Kratzer hängen, ist er für eine Politur meist zu tief.",
                   [prow("Politur 1-stufig", "pol1", tag="Basis"), prow("Politur 2-stufig (Lackkorrektur)", "pol2"), prow("Komplett + 1-stufige Politur", "kpol", desc="Innen und außen komplett, dazu Politur."),
                    prow("Keramik nach der Politur", "ker", link="keramikversiegelung", desc="Politur macht den Lack klar, schützt aber nicht. Keramik hält den Glanz für Jahre.")],
                   "autopolitur", faq_drop=("Soll ich nach der Politur",), faq_fix={
                       "Was kostet es, das Auto polieren": "Die 1-stufige Politur kostet ab 480 € (große Autos ab 570 €), die 2-stufige Lackkorrektur ab 750 € (groß ab 890 €), jeweils inklusive Handwäsche, Flugrost- und Teerentfernung und Kneten."},
                   rel=[("keramikversiegelung", "Keramikversiegelung", "Glanz für Jahre", "ker"), ("scheinwerfer-aufbereiten", "Scheinwerfer", "Wieder klar", "scheinw")],
                   ba_pair=("niere_v", "niere_n", "Vorher und nachher: Frontniere", "Mehr Glanz durch Politur.", "BMW M2, Frontniere vor und nach der Aufbereitung."),
                   close_t="Bereit für Glanz statt Kratzer?", wa_text="Hallo Carcura, ich schicke euch Fotos vom Lack für eine Politur.")
    return doc("autopolitur", "Auto polieren lassen im Westerwald ab 480 € | Carcura", "Maschinenpolitur in Walterschen: 1-stufig ab 480 €, 2-stufig ab 750 €, inkl. Wäsche und Kneten.", body)


@page("autositz-reinigen-flecken", "Fleck im Sitz", "Leistungen", "vorlage")
def sitz():
    extra = f"""<section class="section paper" aria-labelledby="nf-h"><div class="wrap split"><div><h2 id="nf-h">Kind hat sich übergeben? Ruf an.</h2><p class="lead">Bei Erbrochenem zählt jede Stunde. Notfälle schieben wir schnell dazwischen.</p><a class="btn btn--ink" href="tel:{TEL}">{ICON["tel"]}{TEL_TXT}</a></div>
{bullets(["Bis zum Termin grob abtupfen, nicht reiben.", "Kein heißes Wasser.", "Fenster einen Spalt offen lassen.", "Notfall-Reinigung ab 200 €: Sitze und Teppiche, Desinfektion, Ozon. Verschütteter Kakao ist kein Notfall, das ist ein Fleck ab 60 €."])}</div></section>"""
    body = service("autositz-reinigen-flecken", "Fleck im Sitz", "Fleck im Autositz? Wir holen ihn raus.",
                   "Kaffee, Kakao, Saft oder Essen: Wir reinigen mit Sprühextraktion, tief aus dem Stoff. Foto schicken, faires Angebot bekommen.",
                   None, "sitz", "ein Sitz oder eine Fleckenstelle",
                   "Vom Foto zum sauberen Sitz.", ["<b>Foto schicken.</b> Fleck und ganzen Sitz fotografieren. Wir sagen dir ehrlich, was realistisch ist.",
                                                   "<b>Reinigen.</b> Flecken vorbehandeln, mit Sprühextraktion tief reinigen, bei Bedarf Ozon gegen den Geruch.",
                                                   "<b>Trocknen und zurück.</b> Erst wenn alles trocken ist. Bezahlt wird bei Übergabe."], "Termin meist in 1–2 Wochen, Notfälle schneller.",
                   [prow("Einzelner Sitz (Fleck)", "sitz", tag="Basis"), prow("Fleck + Geruch", "fleckgeruch", desc="Mit Ozonbehandlung, z. B. nach Milch oder Kakao."),
                    prow("Notfall-Reinigung", "notfall", desc="Erbrochenes: Sitze und Teppiche, Desinfektion, Ozon."), prow("Innen komplett + Polster shampoonieren", "innen", desc="Ganzes Auto: Innen komplett, Polster dann +70 €.", link="auto-innenreinigung")],
                   "autositz-reinigen-flecken", faq_fix={
                       "Was kostet ein einzelner Sitz": "Ab 60 €. Sind mehrere Sitze betroffen, ist die Innenreinigung mit Polster-Shampoonieren (+70 €) meist günstiger.",
                       "Riecht es danach noch": "Bei Milch oder Kakao kann ein Geruch bleiben, dafür gibt es Fleck + Geruch ab 140 € mit Ozonbehandlung. Bei Erbrochenem gilt die Notfall-Reinigung ab 200 € mit Desinfektion.",
                       "Reinigt ihr auch Ledersitze": "Ja: Lederreinigung und -pflege zur Innenreinigung +50 €. Danach auf Wunsch versiegelt mit XPERTCOAT LEATHER für +40 €, dann haften neue Flecken schlechter."},
                   rel=[("auto-innenreinigung", "Innenreinigung", "Das ganze Auto", "innen"), ("geruch-im-auto-entfernen", "Geruch entfernen", "Ozon", "ozon")],
                   close_t="Foto schicken. Du weißt sofort, woran du bist.", wa_text="Hallo Carcura, ich habe einen Fleck im Sitz und schicke ein Foto.", extra=extra)
    return doc("autositz-reinigen-flecken", "Autositz reinigen & Flecken entfernen ab 60 € | Westerwald", "Fleck im Autositz: Sprühextraktion ab 60 €, Fleck + Geruch ab 140 €, Notfall-Reinigung ab 200 €.", body)


@page("geruch-im-auto-entfernen", "Geruch entfernen", "Leistungen", "vorlage")
def geruch():
    body = service("geruch-im-auto-entfernen", "Geruch entfernen", "Geruch im Auto entfernen. Rauch, Hund, Essen – raus.",
                   "Duftbäume überdecken nur. Wir reinigen Polster, Teppich und Ritzen, dann zersetzt Ozon die Geruchsmoleküle, auch in Dachhimmel und Lüftung.",
                   None, "ozon", "Ozon als Zusatz zur Innenreinigung",
                   "Erst sauber, dann geruchsfrei.", ["Innenraum aussaugen, Fußmatten reinigen, Flecken vorbehandeln: Die Ursache muss raus.",
                                                       "Bei Bedarf Polster und Stoffsitze per Sprühextraktion tief reinigen.", "Bei Hundegeruch die Haare gleich mit raus.",
                                                       "Das Ozongerät arbeitet im geschlossenen, leeren Fahrzeug, auch durch Lüftung und Klimakanäle.", "Gründlich auslüften, dann bekommst du dein Auto zurück."],
                   "Ehrlich: Sehr alter Rauchgeruch wird stark reduziert, aber nicht immer ganz entfernt. Das sagen wir dir vorher.",
                   [prow("Innen komplett + Ozon", fixed="230 €", desc="Rauch im ganzen Auto: Innenreinigung 180 € plus Ozon 50 €.", tag="Typisch"),
                    prow("+ Ozon gegen Geruch", "ozon", cta=False), prow("Fleck + Geruch", "fleckgeruch", desc="Geruch nur aus den Sitzen, z. B. nach Milch oder Kakao.", link="autositz-reinigen-flecken")],
                   "geruch-im-auto-entfernen", faq_fix={
                       "Was kostet eine Ozonbehandlung": "Zur Innenreinigung +50 €. Die Innenreinigung kostet ab 180 €, zusammen also ab 230 €."},
                   rel=[("tierhaare-auto-entfernen", "Tierhaare", "Haare raus, Geruch gleich mit", "tier"), ("auto-innenreinigung", "Innenreinigung", "Die Basis", "innen")],
                   close_t="Riecht dein Auto nicht mehr gut?", wa_text="Hallo Carcura, mein Auto riecht nach … Seit …")
    return doc("geruch-im-auto-entfernen", "Geruch im Auto entfernen: Ozon | Westerwald | Carcura", "Rauch-, Hunde- und Essensgeruch raus: Innenreinigung plus Ozon ab 230 €.", body)


@page("tierhaare-auto-entfernen", "Tierhaare", "Leistungen", "vorlage")
def tierhaare():
    body = service("tierhaare-auto-entfernen", "Tierhaare", "Hundehaare im Auto? Wir kriegen sie raus.",
                   "Aus Teppich, Sitzen, Ritzen und Kofferraum, auch die feinen, festsitzenden Haare.",
                   None, "tier", "als Zusatz zur Innenreinigung",
                   "In drei Schritten haarfrei.", ["<b>Foto schicken.</b> Kofferraum und Rückbank reichen. Du bekommst ein faires Angebot.",
                                                   "<b>Haare raus.</b> Gründlich saugen, Haare aus Teppich und Polster herausarbeiten, Ritzen und Kofferraum.",
                                                   "<b>Sauber zurück.</b> Auf Wunsch mit Geruchsbehandlung. Bezahlt wird bei Übergabe."], "Termin meist in 1–2 Wochen, auch abends und samstags. Bis 10 km Abholung gratis.",
                   [prow("Innen komplett + Tierhaare", fixed="220 €", desc="Innenreinigung 180 € plus Tierhaare 40 €.", tag="Typisch"), prow("+ Tierhaare", "tier", cta=False),
                    prow("+ Ozon gegen Hundegeruch", "ozon", cta=False), prow("Innen + Außen komplett", "ia", desc="Tierhaare dann +40 €.")],
                   "tierhaare-auto-entfernen", faq_fix={
                       "Mein Auto riecht nach Hund": "Meist ja, mit Ozonbehandlung. Zusammen mit der Innenreinigung kostet sie +50 €.",
                       "Ich will das Auto verkaufen": "Dann lohnt sich Innen + Außen komplett ab 270 €, auf Wunsch mit Politur. Mehr unter Leasingrückgabe und Verkauf.",
                       "Kostet ein Van": "Nein. Innenreinigung und Tierhaare kosten bei jedem PKW gleich, auch beim Van."},
                   rel=[("geruch-im-auto-entfernen", "Geruch entfernen", "Ozon gegen Hundegeruch", "ozon"), ("auto-innenreinigung", "Innenreinigung", "Die Basis", "innen")],
                   close_t="Foto vom Kofferraum. Du bekommst ein faires Angebot.", wa_text="Hallo Carcura, ich habe Tierhaare im Auto und schicke ein Foto.")
    return doc("tierhaare-auto-entfernen", "Tierhaare im Auto entfernen | Westerwald | Carcura", "Hundehaare raus aus Teppich, Sitzen und Kofferraum: Innenreinigung plus Tierhaare ab 220 €.", body)


@page("spezialreinigung-auto", "Spezialreinigung", "Leistungen", "vorlage")
def spezial():
    body = service("spezialreinigung-auto", "Spezialreinigung", "Dampf- und Spezialreinigung. Schimmel, Öl, Leder und mehr.",
                   "Wenn eine normale Innenreinigung nicht reicht: Wir reinigen mit einem Thermostar-Dampfreiniger, entfernen Schimmel und Ölflecken, pflegen Leder, reinigen Himmel, Motorraum und Cabrio-Verdeck.",
                   None, "motor", "Motorraum; Spezialfälle nach Fotos",
                   "Sieben Leistungen für schwierige Fälle.", ["<b>Dampfreinigung.</b> Heißer Dampf löst Schmutz auf Polstern, Kunststoff und in Ritzen, mit wenig Chemie.",
                                                              "<b>Schimmelentfernung.</b> Wir reinigen ihn. Die Ursache, meist eine Undichtigkeit, behebt die Werkstatt.",
                                                              "<b>Ölentfernung.</b> Ob ein Fleck ganz verschwindet, hängt von Material und Alter ab.", "<b>Motorraum.</b> Schonend gereinigt, Undichtigkeiten fallen leichter auf.",
                                                              "<b>Leder reinigen und pflegen.</b> Sitze, Lenkrad und Verkleidungen.", "<b>Himmelreinigung.</b> Vorsichtig, ohne ihn durchzunässen.",
                                                              "<b>Cabrio-Verdeck.</b> Reinigung von Stoffverdecken, auf Wunsch mit Imprägnierung."],
                   "Spezialreinigungen hängen stark vom Zustand ab. Deshalb gibt es ein faires Angebot nach deinen Fotos, bevor du buchst.",
                   [prow("Motorraum", "motor"), prow("Leder reinigen und pflegen", "leder", desc="Als Zusatz zur Innenreinigung."), prow("Dampf, Schimmel, Öl, Himmel, Verdeck", fixed="nach Fotos", ab=False)],
                   "spezialreinigung-auto",
                   rel=[("auto-innenreinigung", "Innenreinigung", "Standard für jeden PKW", "innen"), ("geruch-im-auto-entfernen", "Geruch entfernen", "Ozon", "ozon")])
    return doc("spezialreinigung-auto", "Auto Dampfreinigung, Schimmel & Leder | Carcura", "Dampfreinigung, Schimmel, Öl, Leder, Himmel, Cabrio-Verdeck und Motorraum: Angebot nach Fotos.", body)


@page("scheinwerfer-aufbereiten", "Scheinwerfer", "Leistungen", "vorlage")
def scheinwerfer():
    body = service("scheinwerfer-aufbereiten", "Scheinwerfer", "Scheinwerfer aufbereiten. Wieder klar sehen.",
                   "Matte, vergilbte Scheinwerfer streuen das Licht. Wir schleifen, polieren klar und versiegeln mit UV-Schutz, beide Scheinwerfer zusammen.",
                   None, "scheinw", "für beide Scheinwerfer",
                   "Von vergilbt zu klar.", ["Abkleben der Lackflächen rundherum.", "Mehrstufiges Anschleifen der vergilbten Schicht.", "Politur bis zur klaren Oberfläche.", "UV-Schutzversiegelung gegen erneutes Vergilben."],
                   "Risse, Feuchtigkeit innen oder tiefe Steinschläge behebt eine Aufbereitung nicht. Foto per WhatsApp, wir sagen dir, ob es sich lohnt.",
                   [prow("Scheinwerfer aufbereiten (beide)", "scheinw", tag="inkl. UV-Schutz"), prow("Außen komplett", "aussen", desc="Gleich mitwaschen lassen.")],
                   "scheinwerfer-aufbereiten", faq_fix={
                       "Was kostet es, Scheinwerfer aufbereiten": "Bei Carcura kostet die Scheinwerferaufbereitung ab 90 €, für beide Scheinwerfer zusammen, inklusive UV-Schutzversiegelung.",
                       "Was kostet Scheinwerfer polieren": "Ab 90 € für beide Scheinwerfer, mit UV-Schutzversiegelung. Den Endpreis bestätigen wir dir vor dem Termin."},
                   rel=[("autopolitur", "Autopolitur", "Der Lack gleich mit", "pol1"), ("leasingrueckgabe-aufbereitung", "Leasingrückgabe", "Klare Scheinwerfer zählen beim Gutachter", None)],
                   close_t="Klare Scheinwerfer ab 90 €.", wa_text="Hallo Carcura, ich schicke ein Foto meiner Scheinwerfer.")
    return doc("scheinwerfer-aufbereiten", "Scheinwerfer aufbereiten lassen ab 90 € | Carcura", "Matte Scheinwerfer wieder klar: schleifen, polieren, UV-Schutz. Ab 90 € für beide.", body)


@page("leasingrueckgabe-aufbereitung", "Leasingrückgabe", "Leistungen", "vorlage")
def leasing():
    body = service("leasingrueckgabe-aufbereitung", "Leasingrückgabe &amp; Verkauf", "Vor Rückgabe oder Verkauf. Der erste Eindruck zählt.",
                   "Leasingrückgabe, Inzahlungnahme oder Verkauf: Ein gepflegtes Auto macht beim Gutachter und beim Käufer mehr her. Eilig? Sag uns den Termin, wir planen rechtzeitig.",
                   "e300", "ia", "Innen + Außen komplett",
                   "Was wir machen, bevor du abgibst.", ["Innen komplett: Sitze, Polster, Ritzen und Lüftungsdüsen.", "Leichte Flecken an Sitzen und Teppich.", "Kofferraum komplett.",
                                                         "Handwäsche inklusive Felgen, Türfalzen und Tankdeckel.", "Sprühversiegelung für frischen Glanz, Scheiben innen und außen.", "Gegen Kratzer: Komplett + Politur."],
                   "Dellen, tiefe Kratzer und Steinschläge bewertet der Gutachter extra. Wir verbessern den Pflegezustand, leichte Kratzer per Politur.",
                   [prow("Innen + Außen komplett", "ia", tag="Basis", incl=INCL_INNEN + INCL_AUSSEN), prow("Komplett + 1-stufige Politur", "kpol", desc="Wenn der Lack matt ist oder Waschkratzer hat."),
                    prow("+ Ozon gegen Geruch", "ozon", cta=False), prow("Scheinwerfer aufbereiten", "scheinw", link="scheinwerfer-aufbereiten")],
                   "leasingrueckgabe-aufbereitung", faq_fix={
                       "Was kostet das Paket": "Innen + Außen komplett kostet ab 270 € für jeden PKW. Mit Politur ab 650 € (groß ab 750 €). Dein faires Angebot bekommst du vor dem Termin."},
                   rel=[("autopolitur", "Autopolitur", "Gegen Waschkratzer", "pol1"), ("scheinwerfer-aufbereiten", "Scheinwerfer", "Wieder klar", "scheinw")],
                   close_t="Auto bald abgeben oder verkaufen?", wa_text="Hallo Carcura, ich gebe mein Auto bald zurück. Termin: ")
    return doc("leasingrueckgabe-aufbereitung", "Auto vor Leasingrückgabe & Verkauf aufbereiten | Carcura", "Vor Leasingrückgabe oder Verkauf: Innen + Außen komplett ab 270 €, mit Politur ab 650 €.", body)


@page("hol-und-bringservice", "Hol- & Bringservice", "Kernseiten", "vorlage")
def holbring():
    body = f"""
{pagehead("Hol- &amp; Bringservice", "Wir holen dein Auto ab.", "Gepflegt, ohne dass du fahren musst: Wir holen dein Auto zu Hause oder am Arbeitsplatz ab, bereiten es von Hand auf und bringen es zurück.", aside='<dl class="facts"><div><dt>0 €</dt><dd>bis 10 km um Walterschen</dd></div><div><dt>2 € / km</dt><dd>darüber, Hin- und Rückweg inklusive</dd></div></dl>', wa_text="Hallo Carcura, bitte holt mein Auto ab. Adresse: ")}
<section class="section" aria-labelledby="hb-h"><div class="wrap split">
<div><h2 id="hb-h">So einfach rechnen wir.</h2><p class="lead">2 € pro Kilometer, der über die 10 km hinausgeht, Straßenentfernung, einfache Strecke. Den Betrag für deine Adresse nennen wir vorher.</p></div>
{bullets(["<b>Keine Fahrt, kein Warten.</b> Du gibst den Schlüssel ab, wir machen den Rest.", "<b>Zu Hause oder am Arbeitsplatz.</b> Auch abends oder samstags nach Absprache.", "<b>Von Hand in unserer Halle.</b> Nicht auf dem Parkplatz.", "<b>Klare Kosten.</b> Abholung steht vorher im Angebot."])}
</div></section>
<section class="section paper" aria-labelledby="hs-h"><div class="wrap"><div class="section-head"><h2 id="hs-h">In vier Schritten zum gepflegten Auto.</h2></div>
{steps([("Anfragen", "Leistung wählen oder Fotos schicken. Angebot inklusive Abholung."), ("Abholen", "Zum vereinbarten Termin bei dir."), ("Aufbereiten", "Von Hand in unserer Halle in Walterschen."), ("Zurückbringen", "Bezahlt wird bei Übergabe.")])}</div></section>
<section class="section" aria-labelledby="ho-h"><div class="wrap"><div class="section-head"><h2 id="ho-h">Abgeholt im Westerwald.</h2><p class="lead">Bis 10 km kostenlos, zum Beispiel in Altenkirchen, Weyerbusch und Flammersfeld. Weiter weg holen wir für 2 € pro zusätzlichem Kilometer ab.</p></div>
<ul class="places">{"".join(f'<li><a href="{href(s)}">{t}</a></li>' for s, t in ORTE)}</ul></div></section>
{prices_section("Alles, was dein Auto wieder schön macht.", "Mit Abholung buchbar.", [prow("Innen komplett", "innen", link="auto-innenreinigung"), prow("Innen + Außen komplett", "ia"), prow("Politur 1-stufig", "pol1", link="autopolitur"), prow("Keramikversiegelung", "ker", link="keramikversiegelung"), prow("Scheinwerfer", "scheinw", link="scheinwerfer-aufbereiten")])}
{faq_live("hol-und-bringservice", drop=("☰",))}
{close("Dein Auto. Abgeholt und gepflegt zurück.", wa_text="Hallo Carcura, bitte holt mein Auto ab. Adresse: ")}"""
    return doc("hol-und-bringservice", "Autoaufbereitung mit Hol- & Bringservice Westerwald | Carcura", "Abholung bis 10 km um Walterschen kostenlos, darüber 2 € pro km. Aufbereitung von Hand in der Halle.", body)


@page("gutschein", "Gutschein", "Leistungen", "vorlage")
def gutschein():
    rows = [prow("Wertgutschein", fixed="Betrag frei", ab=False, desc="Einlösbar für jede Leistung bei Carcura.", req="Hallo Carcura, ich möchte einen Wertgutschein über … € verschenken."),
            prow("Scheinwerfer aufbereiten", "scheinw", req="Hallo Carcura, ich möchte einen Gutschein für eine Scheinwerferaufbereitung."),
            prow("Innen komplett", "innen", req="Hallo Carcura, ich möchte einen Gutschein für eine Innenreinigung."),
            prow("Innen + Außen komplett", "ia", req="Hallo Carcura, ich möchte einen Gutschein für Innen + Außen."),
            prow("Politur 1-stufig", "pol1", req="Hallo Carcura, ich möchte einen Gutschein für eine Politur."),
            prow("Keramikversiegelung", "ker", req="Hallo Carcura, ich möchte einen Keramik-Gutschein.")]
    body = f"""
{pagehead("Gutschein", "Autopflege verschenken.", "Zu Weihnachten, zum Geburtstag oder einfach so. Für eine Leistung oder einen Wunschbetrag, eingelöst in Walterschen.", aside=f'<div class="callout"><h3>Gutschein per WhatsApp</h3><p class="muted">Bezahlung und Übergabe stimmen wir persönlich mit dir ab.</p><a class="btn btn--y" href="{wa("Hallo Carcura, ich möchte einen Gutschein verschenken.")}">{ICON["wa"]}Gutschein anfragen</a></div>', ctas=False)}
{klasse_bar()}
<section class="section" aria-labelledby="gs-h"><div class="wrap"><div class="section-head"><h2 id="gs-h">In drei Schritten verschenkt.</h2></div>
{steps([("Auswählen", "Leistung oder Wunschbetrag, per WhatsApp oder Formular."), ("Bezahlen und übergeben", "Stimmen wir persönlich mit dir ab."), ("Einlösen", "Die beschenkte Person macht einen Termin und holt ihr Auto glänzend ab.")])}</div></section>
{prices_section("Das Richtige für jedes Auto.", "Ab-Preise für PKW bei normaler Verschmutzung. Bei größeren oder stärker verschmutzten Autos wird der Gutschein angerechnet.", rows)}
{faq_live("gutschein", drop=("☰", "Ist ein Carcura-Gutschein ein gutes Weihnachtsgeschenk"))}
{close("Glanz verschenken.", wa_text="Hallo Carcura, ich möchte einen Gutschein verschenken.")}"""
    return doc("gutschein", "Gutschein für Autoaufbereitung verschenken | Carcura", "Carcura-Gutschein: Wertgutschein oder Leistung, z. B. Innen komplett ab 180 €, eingelöst in Walterschen.", body)


@page("partner", "Partner", "Carcura", "vorlage")
def partner():
    body = f"""
{pagehead("Partner", "Starke Partner. Ein gemeinsamer Anspruch.", "Gute Fahrzeugpflege entsteht im Detail. Wir arbeiten mit ausgewählten Produkten und regionalen Partnern, nachvollziehbar und ohne leere Versprechen.", ctas=False, aside=f'<a class="btn" href="{wa("Hallo Carcura, wir interessieren uns für eine Kooperation.")}">Kooperation anfragen</a>')}
<section class="section" aria-labelledby="pa-h"><div class="wrap">
<div class="section-head"><h2 id="pa-h">Zwei Partner. Zwei klare Stärken.</h2><p class="lead">Wir wählen Zusammenarbeit nicht nach Größe, sondern danach, ob Produkte, Leistung und Kommunikation passen.</p></div>
<div class="split">
<div class="callout"><p class="note">Regional · Nümbrecht</p><h3>HF Reifenservice</h3><p class="muted">Reifen- und Radservice. Kurze Wege und direkte Kommunikation ergänzen unsere Fahrzeugpflege.</p>{bullets(["Reifenservice und Radmontage", "Kurze Wege im Oberbergischen", "Direkte, persönliche Abstimmung"])}</div>
<div class="callout"><p class="note">Fahrzeugpflege · Saarbrücken</p><h3>Nanolex Car Care</h3><p class="muted">Pflegeprodukte, mit denen wir arbeiten und die wir für die Pflege zu Hause empfehlen.</p></div>
</div>
<p class="note" style="margin-top:24px">Partnerlogos: nur mit Freigabe der Partner einbinden (Fotoliste).</p>
</div></section>
{close("Sie möchten mit uns zusammenarbeiten?", "Schreiben Sie uns, wir melden uns persönlich.", "Hallo Carcura, wir interessieren uns für eine Kooperation.")}"""
    return doc("partner", "Partner von Carcura | Nanolex & HF Reifenservice", "Carcura arbeitet mit HF Reifenservice (Nümbrecht) und Nanolex Car Care zusammen.", body)


@page("ueber-uns", "Über uns", "Carcura", "vorlage")
def ueber():
    body = f"""
{pagehead("Über uns", "Wir sind Carcura. Autoaufbereitung mit Handschrift.", "Inhabergeführte Fahrzeugaufbereitung in Walterschen im Westerwald, zwischen Altenkirchen und Asbach. Jedes Auto machen wir beide selbst.", media="team", ctas=False)}
<section class="section" aria-labelledby="n-h"><div class="wrap split">
<div><h2 id="n-h">Ein Name, der für Pflege steht.</h2><p class="lead">Car und cura, lateinisch für Sorgfalt: nicht drüberwischen, sondern pflegen, bis in Ritzen, Falze und Felgen.</p></div>
<div><h3 style="margin-bottom:12px">Glanz ist Handarbeit.</h3><p class="muted">Innenreinigung, Handwäsche, Politur, Keramikversiegelung und Pflege-Abos. Alles von Hand, in unserer Halle in Walterschen.</p></div>
</div></section>
<section class="section paper" aria-labelledby="t-h"><div class="wrap">
<div class="section-head"><h2 id="t-h">Persönlich statt anonym.</h2><p class="lead">Du sprichst direkt mit den beiden Gründern der Carcura GbR, und genau die bereiten dein Auto auf.</p></div>
<div class="split">
<figure style="margin:0;display:grid;gap:12px"><div class="frame" style="aspect-ratio:3/4">{img("alex")}</div><figcaption><b>Alexander Fuchs</b><br><span class="muted">Mitgründer: dein Ansprechpartner für Anfragen, Termine und die passende Leistung.</span></figcaption></figure>
<figure style="margin:0;display:grid;gap:12px"><div class="frame" style="aspect-ratio:3/4">{img("richy")}</div><figcaption><b>Richy Schumacher</b><br><span class="muted">Mitgründer: Detailarbeit an Innenraum, Lack und Felgen.</span></figcaption></figure>
</div></div></section>
<section class="section" aria-labelledby="g-h"><div class="wrap">
<div class="section-head"><h2 id="g-h">Drei Grundsätze. Jedes Fahrzeug.</h2></div>
{steps([("Ehrliche Empfehlung", "Wir sagen dir offen, welche Leistung sinnvoll ist und welche nicht. Klarer Preis vorher, kein Verkaufsdruck."),
        ("Gründlich statt schnell", "Wir waschen von Hand, kneten den Lack vor jeder Politur und reinigen Lüftungsdüsen mit dem Pinsel."),
        ("Regional verwurzelt", "Halle in Walterschen, Hol- und Bringservice, Partner aus der Region.")])}
</div></section>
<section class="section paper" aria-labelledby="bf-h"><div class="wrap split">
<div><h2 id="bf-h">Mitglied im Bundesverband.</h2><p class="lead">Carcura ist Mitglied im Bundesverband Fahrzeugaufbereitung &amp; Detailing e.V. (BFA).</p></div>
<a class="bfa" href="{BFA_URL}" rel="noopener" target="_blank" style="color:var(--paper-muted)"><img src="{BFA_IMG}" alt="{escape(BFA_ALT)}" width="240" height="527" loading="lazy" style="width:80px"><span>Zur Website des BFA</span></a>
</div></section>
<section class="section" aria-labelledby="e-h"><div class="wrap"><div class="section-head"><h2 id="e-h">Aus Walterschen für den Westerwald.</h2><p class="lead">Gut erreichbar aus Altenkirchen, Weyerbusch, Flammersfeld, Asbach, Hachenburg, Neuwied, Eitorf und Hennef.</p></div>
<ul class="places">{"".join(f'<li><a href="{href(s)}">{t}</a></li>' for s, t in ORTE)}</ul></div></section>
{close("Dein Fahrzeug in guten Händen.", "Fahrzeug und Wunsch reichen. Wir melden uns mit Preis und Termin.")}"""
    return doc("ueber-uns", "Über uns | Carcura Fahrzeugaufbereitung Walterschen", "Alexander Fuchs und Richy Schumacher: inhabergeführte Fahrzeugaufbereitung in Walterschen.", body)


@page("treuekarte", "Treuekarte", "Carcura", "vorlage")
def treue():
    body = f"""
{pagehead("Treuekarte", "5 Felder sammeln. Innen &amp; Außen gratis.", "Die digitale Carcura-Treuekarte: Bei jedem Termin gibt es ein Feld. Sind alle fünf voll, bekommst du eine Innen- und Außenreinigung gratis.", ctas=False)}
<section class="section" aria-labelledby="tk"><div class="wrap split">
<div><h2 id="tk">So funktioniert’s.</h2>{steps([("Karte holen", "Beim nächsten Termin fragen, wir richten sie dir ein."), ("Felder sammeln", "Ein Feld pro Termin."), ("Einlösen", "Fünf Felder voll: Innen &amp; Außen gratis.")], row=False)}</div>
<div class="callout"><h3>Hinweis Prototyp</h3><p class="muted">Die Treuekarte ist live eine eigene Web-App (Plugin „carcura-treuekarte“, noindex). Sie bleibt technisch eigenständig und bekommt im Relaunch nur Schrift, Farben und Kopfzeile aus diesem Designsystem.</p></div>
</div></section>
{close("Noch keine Karte?", "Frag beim nächsten Termin danach oder schreib uns.")}"""
    return doc("treuekarte", "Treuekarte | Carcura", "Digitale Treuekarte: 5 Felder sammeln, Innen & Außen gratis.", body)


# ================================================================= Ortsseiten
ORT = {
    "altenkirchen": ("Altenkirchen", "Fahrzeugaufbereitung Altenkirchen. Abholung gratis.", 0, "Unsere Halle steht in Walterschen, direkt vor den Toren von Altenkirchen. Altenkirchen liegt in unserem kostenlosen Abholgebiet: Wir holen dein Auto zu Hause oder am Arbeitsplatz ab, bereiten es von Hand auf und bringen es zurück.", ("unter 10 km", "Abholung und Rückgabe kostenlos")),
    "asbach": ("Asbach", "Fahrzeugaufbereitung für Asbach. Gleich nebenan.", 11, "Von Asbach bis zu unserer Halle in Walterschen sind es rund 16 km, knapp 20 Minuten über die L 272. Du bringst dein Auto vorbei oder wir holen es ab.", ("16 km", "Abholung aus Asbach Mitte ca. 11 €")),
    "hachenburg": ("Hachenburg", "Fahrzeugaufbereitung für Hachenburg. Wir holen ab.", 28, "Von der Hachenburger Innenstadt bis zu unserer Halle sind es knapp 24 km, rund 25 Minuten über die B 414 und Altenkirchen. Auch aus Bad Marienberg und Nistertal holen wir dein Auto ab.", ("24 km", "Abholung aus Hachenburg Mitte ca. 28 €")),
    "neuwied": ("Neuwied", "Fahrzeugaufbereitung für Neuwied. Mit Abholung.", 51, "Von Neuwied bis zu unserer Halle in Walterschen sind es rund 36 km, etwa 40 Minuten über die B 256, vorbei an Rengsdorf und Straßenhaus. Für Politur und Keramik lohnt sich die Abholung.", ("36 km", "Abholung aus Neuwied Mitte ca. 51 €")),
    "wissen": ("Wissen", "Fahrzeugaufbereitung für Wissen. Wir holen ab.", 31, "Von Wissen bis zu unserer Halle sind es gut 25 km, knapp 30 Minuten über die B 62 und B 256 via Altenkirchen. Auch aus Betzdorf, Kirchen und Hamm (Sieg).", ("25 km", "Abholung aus Wissen Mitte ca. 31 €")),
    "waldbroel": ("Waldbröl", "Fahrzeugaufbereitung für Waldbröl. Wir holen ab.", 30, "Du wohnst in Waldbröl, Morsbach oder Nümbrecht? Unsere Halle in Walterschen liegt rund 25 km von Waldbröl. Wir holen dein Auto ab, bereiten es von Hand auf und bringen es zurück.", ("25 km", "Abholung aus Waldbröl Mitte ca. 30 €")),
    "westerwald": ("Westerwald", "Fahrzeugaufbereitung im Westerwald. Von Hand, in Walterschen.", None, "Carcura ist die inhabergeführte Autoaufbereitung im Westerwald. In unserer eigenen Halle in Walterschen bei Altenkirchen machen wir Innenraum, Lack und Scheinwerfer wieder richtig schön. Keine Zeit? Wir holen dein Auto ab.", ("10 km", "kostenloses Abholgebiet um Walterschen")),
}
ORT_FIX = {
    "Was kostet eine Innenreinigung?": "Innen komplett ab 180 €, für jeden PKW gleich. Schick uns Fotos per WhatsApp, dann nennen wir dir den Preis vor dem Termin.",
    "Was kostet eine Fahrzeugaufbereitung im Westerwald": "Außen komplett ab 130 €, innen komplett ab 180 €, innen und außen ab 270 €. Politur ab 480 €, Keramik inklusive Politur ab 990 € (große Autos mehr). Das Angebot bestätigen wir vor dem Termin.",
    "Macht ihr auch Keramikversiegelung für Bad Marienberg?": "Ja. Die Keramikversiegelung kostet ab 990 € (SUV und Van ab 1.190 €), inklusive Handwäsche, Kneten und 1-stufiger Politur. Wir holen dein Auto in Bad Marienberg ab: bis 10 km um Walterschen kostenlos, darüber 2 € pro Kilometer.",
}


def ort_page(key):
    name, h1, cost, lead, fact = ORT[key]
    slug = f"fahrzeugaufbereitung-{key}"
    rows = [prow("Innen komplett", "innen", link="auto-innenreinigung"), prow("Innen + Außen komplett", "ia"), prow("Politur 1-stufig", "pol1", link="autopolitur"),
            prow("Keramikversiegelung", "ker", link="keramikversiegelung"), prow("Scheinwerfer", "scheinw", link="scheinwerfer-aufbereiten")]
    if cost is None:
        cost_txt = "Bis 10 km um Walterschen holen wir kostenlos ab, darüber 2 € pro zusätzlichem Kilometer."
    elif cost == 0:
        cost_txt = "Abholung und Rückgabe in Altenkirchen sind kostenlos."
    else:
        cost_txt = f"Die ersten 10 km sind kostenlos, danach 2 € pro Kilometer, Hin- und Rückweg inklusive. Aus {name} Mitte sind das rund {cost} €."
    body = f"""
{pagehead(f"Einzugsgebiet / {name}", h1, lead, aside=f'<dl class="facts"><div><dt>{fact[0]}</dt><dd>{fact[1]}</dd></div><div><dt>Inhabergeführt</dt><dd>Alex &amp; Richy</dd></div></dl>', wa_text=f"Hallo Carcura, ich komme aus {name} und möchte einen Termin anfragen.")}
<section class="section" aria-labelledby="o-h"><div class="wrap split">
<div><h2 id="o-h">Aus {name} in drei Schritten.</h2><p class="lead">{cost_txt} Lieber selbst fahren? Dann entfällt die Abholung.</p></div>
{steps([("Anfragen", "Leistung wählen oder Fotos per WhatsApp. Angebot inklusive Abholung."), ("Abholen lassen", "Auch abends oder samstags nach Absprache."), ("Gepflegt zurück", "Aufbereitung von Hand in unserer Halle. Bezahlt wird bei Übergabe.")], row=False)}
</div></section>
{klasse_bar()}
{prices_section(f"Leistungen für {name}.", "Ab-Preise bei normaler Verschmutzung. Das Angebot bestätigen wir vor dem Termin.", rows)}
{faq_live(slug, drop=("☰",), fix=ORT_FIX)}
<section class="section--tight section"><div class="wrap"><h2 style="font-size:var(--fs-h3)">Weitere Orte</h2><ul class="places" style="margin-top:16px">{"".join(f'<li><a href="{href(s)}">{t}</a></li>' for s, t in ORTE if s != slug)}</ul></div></section>
{close(f"Dein Auto aus {name}. Abgeholt und gepflegt zurück.", wa_text=f"Hallo Carcura, ich komme aus {name} und möchte einen Termin anfragen.")}"""
    return doc(slug, f"Fahrzeugaufbereitung {name} – mit Abholung | Carcura", f"Fahrzeugaufbereitung für {name}: Abholung, Aufbereitung von Hand in Walterschen, Preise ab 130 €.", body)


for _k in ORT:
    page(f"fahrzeugaufbereitung-{_k}", ORT[_k][0], "Einzugsgebiet", "vorlage")(lambda k=_k: ort_page(k))


# ================================================================= Rechtliches
def legal_page(slug, title, h1, blocks, intro=""):
    out = []
    for t, x in blocks:
        if t == "h1" or (t == "p" and x in ("Carcura · Datenschutz", "RECHTLICHES", "Rechtliches")):
            continue
        tag = {"h2": "h2", "h3": "h3", "h4": "h3"}.get(t, "p")
        if t == "li":
            out.append(f"<p>– {escape(x)}</p>")
        else:
            out.append(f"<{tag}>{escape(x)}</{tag}>")
    body = f"""
{pagehead("Rechtliches", h1, intro, ctas=False)}
<section class="section paper"><div class="wrap legaltext" style="max-width:820px">{"".join(out)}</div></section>"""
    return doc(slug, title, h1, body)


@page("impressum", "Impressum", "Rechtliches", "vorlage")
def impressum():
    body = f"""
{pagehead("Rechtliches", "Impressum", "", ctas=False)}
<section class="section paper"><div class="wrap" style="max-width:820px">
<h2 style="font-size:var(--fs-h3)">Angaben gemäß § 5 DDG</h2><p>Carcura GbR<br>Hauptstr. 7<br>57632 Walterschen<br>Deutschland</p>
<p><b>Vertreten durch die Gesellschafter:</b><br>Alexander Fuchs und Richy Schumacher</p>
<p><b>Kontakt</b><br>Telefon: <a href="tel:{TEL}">+49 170 6669516</a><br>E-Mail: <a href="mailto:{MAIL}">{MAIL}</a></p>
<p><b>Verantwortlich für den Inhalt</b><br>Alexander Fuchs, Anschrift wie oben</p>
<p><b>Verbraucherstreitbeilegung</b><br>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
<p>Dieses Impressum gilt auch für unsere Auftritte bei Instagram (@_carcura_), TikTok (@_carcura_), Facebook und WhatsApp.</p>
</div></section>"""
    return doc("impressum", "Impressum | Carcura GbR Walterschen", "Impressum der Carcura GbR, Walterschen.", body)


@page("datenschutz", "Datenschutz", "Rechtliches", "vorlage")
def datenschutz():
    return legal_page("datenschutz", "Datenschutzerklärung | Carcura", "Deine Daten. Transparent geschützt.", LIVE["datenschutz"],
                      "Volltext von carcura.info (Stand 14.12.2026), nur neu gesetzt. Abschnitte zu Webfonts und Karten im Relaunch anpassen: Schrift wird selbst gehostet, Karte nur als Link.")


@page("abo-bedingungen", "Abo-Bedingungen", "Rechtliches", "vorlage")
def abo():
    blocks = [b.split(": ", 1) for b in LIVE["abo"]]
    blocks = [(t, x) for t, x in blocks if t in ("h2", "p", "li") and not x.startswith("RECHTLICHES")]
    return legal_page("abo-bedingungen", "Abo-Bedingungen | Carcura", "Abo-Bedingungen", blocks,
                      "Live-Text vom 19.10.2026 (Mindestlaufzeit dort 12 Monate). Für die Abos 2027 mit 3 Monaten Mindestlaufzeit muss der Text angepasst werden: offen, zu bestätigen.")


@page("kuendigen", "Vertrag kündigen", "Rechtliches", "vorlage")
def kuendigen():
    body = f"""
{pagehead("Rechtliches", "Vertrag kündigen", "Hier kannst du deinen Vertrag mit der Carcura GbR kündigen. Du bekommst sofort eine Eingangsbestätigung per E-Mail.", ctas=False)}
<section class="section paper"><div class="wrap">
<form class="form" data-proto novalidate>
<fieldset><legend>Kündigung</legend>
<div class="grid-2">
<div class="field" data-req="Bitte gib deinen Namen an."><label for="k-name">Vor- und Nachname</label><input class="input" id="k-name" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
<div class="field" data-req="Bitte gib deine E-Mail-Adresse an, damit wir bestätigen können."><label for="k-mail">E-Mail für die Bestätigung</label><input class="input" id="k-mail" type="email" inputmode="email" autocomplete="email" spellcheck="false" required><span class="err" aria-live="polite"></span></div>
</div>
<div class="grid-2">
<div class="field"><label for="k-vertrag">Welcher Vertrag?</label><select class="select" id="k-vertrag"><option>Pflege-Abo</option><option>Anderer Vertrag</option></select></div>
<div class="field"><label for="k-zeit">Kündigen zum</label><select class="select" id="k-zeit"><option>Nächstmöglichen Zeitpunkt</option><option>Bestimmten Datum</option></select></div>
</div>
<div class="field"><label for="k-nr">Kennzeichen oder Kundennummer <span class="hint">(optional, hilft beim Zuordnen)</span></label><input class="input" id="k-nr" autocomplete="off"></div>
</fieldset>
<div><button class="btn btn--ink" type="submit">Jetzt kündigen</button></div>
</form>
<div class="form-done" tabindex="-1" hidden><b>Kündigung eingegangen.</b> Die Bestätigung kommt per E-Mail. (Prototyp: Es wurde nichts gesendet.)</div>
</div></section>"""
    return doc("kuendigen", "Vertrag kündigen | Carcura", "Kündigungsbutton nach § 312k BGB: Verträge mit der Carcura GbR online kündigen.", body)


@page("cookie-richtlinie-eu", "Cookie-Richtlinie", "Rechtliches", "vorlage")
def cookies():
    secs = ["1. Einführung", "2. Was sind Cookies?", "3. Was sind Skripte?", "4. Was ist ein Web Beacon?", "5. Cookies", "6. Platzierte Cookies", "7. Einwilligung",
            "8. Aktivierung/Deaktivierung und Löschen von Cookies", "9. Deine Rechte in Bezug auf persönliche Daten", "10. Kontaktdaten"]
    body = f"""
{pagehead("Rechtliches", "Cookie-Richtlinie (EU)", "Der Inhalt wird vom Cookie-Plugin Complianz erzeugt und aktuell gehalten. Im Relaunch bleibt die Seite technisch gleich und bekommt nur das neue Layout.", ctas=False)}
<section class="section paper"><div class="wrap" style="max-width:820px">
<p>Diese Cookie-Richtlinie gilt für Bürger und Einwohner mit ständigem Wohnsitz im Europäischen Wirtschaftsraum und der Schweiz. Unsere Website https://carcura.info verwendet Cookies und ähnliche Technologien.</p>
{"".join(f"<h2 style='font-size:var(--fs-h3);margin-top:32px'>{s}</h2><p class='muted'>Abschnitt wird von Complianz eingefügt.</p>" for s in secs)}
</div></section>"""
    return doc("cookie-richtlinie-eu", "Cookie-Richtlinie (EU) | Carcura GbR", "Cookie-Richtlinie der Carcura GbR.", body)


# ================================================================= Übersicht
@page("index", "Übersicht", "Prototyp", "voll")
def index():
    groups = {}
    for p in PAGES:
        if p["slug"] == "index":
            continue
        groups.setdefault(p["group"], []).append(p)
    order = ["Kernseiten", "Leistungen", "Carcura", "Einzugsgebiet", "Rechtliches"]
    html = ""
    for g in order:
        li = "".join(f'<li><a href="{href(p["slug"])}">{p["title"]}</a><small>carcura.info/{"" if p["slug"] == "start" else p["slug"] + "/"}</small><span class="lvl{" lvl--full" if p["level"] == "voll" else ""}">{"ausgearbeitet" if p["level"] == "voll" else "Vorlage"}</span></li>' for p in groups.get(g, []))
        html += f'<section class="section--tight section"><div class="wrap"><h2 style="font-size:var(--fs-h3);margin-bottom:16px">{g}</h2><ul class="ov">{li}</ul></div></section>'
    body = f"""
{pagehead("Übersicht", "Carcura Relaunch 2027. Alle Seiten.", f"{len(PAGES) - 1} Seiten, jede bestehende Seite von carcura.info. „Ausgearbeitet“ = vollständig gestaltet, „Vorlage“ = aus den Bausteinen abgeleitet, mit echtem Hauptinhalt.", ctas=False, aside='<div class="callout"><h3>So prüfen</h3><p class="muted">Am Handy öffnen, Fahrzeugklasse auf „Leistungen“ umschalten und auf andere Seiten wechseln: Die Wahl bleibt. Nichts davon ist live.</p><a class="btn btn--y" href="start.html">Mit der Startseite beginnen</a></div>')}
{html}"""
    return doc("index", "Übersicht | Carcura Prototyp 2027", "Alle Seiten des Carcura-Prototyps 2027.", body)
