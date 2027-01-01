import re
h=open('home.html').read(); I='https://PV/'
css='''<style id="cx-foto">
.fx-s{position:relative;overflow:clip}.fx-s h2{max-width:15ch}
.fx-ba{display:grid;gap:clamp(28px,5vw,84px);align-items:center}
.fx-ba .tx{display:grid;gap:16px;justify-items:start}.fx-ba .tx p{max-width:44ch;color:var(--muted)}
.fx-sl{--pos:50%;position:relative;aspect-ratio:4/5;border-radius:18px;overflow:hidden;touch-action:pan-y;background:#101014}
.fx-sl img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%}
.fx-sl .v{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
.fx-sl i{position:absolute;top:0;bottom:0;left:var(--pos);width:2px;margin-left:-1px;background:#fff;pointer-events:none}
.fx-sl i::after{content:"";position:absolute;top:50%;left:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:var(--acc) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2307070a' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 7-5 5 5 5M15 7l5 5-5 5'/%3E%3C/svg%3E") center/24px no-repeat;box-shadow:0 8px 24px rgba(0,0,0,.45)}
.fx-sl span{position:absolute;bottom:14px;padding:6px 12px;border-radius:99px;background:rgba(7,7,10,.78);color:#fff;font-size:.78rem;pointer-events:none}.fx-sl .l{left:14px}.fx-sl .r{right:14px}
.fx-sl input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}.fx-sl:focus-within{outline:3px solid var(--acc);outline-offset:3px}
.fx-bahn{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px max(20px,calc((100vw - 1160px)/2)) 18px;scrollbar-width:thin;scrollbar-color:var(--acc) transparent}
.fx-bahn figure{flex:0 0 auto;width:min(66vw,300px);margin:0;scroll-snap-align:center}
.fx-bahn figure.g{width:min(78vw,380px)}
.fx-bahn img{display:block;width:100%;height:clamp(380px,46vw,500px);object-fit:cover;border-radius:16px}
.fx-bahn figcaption{padding:12px 2px 0;font-size:.86rem;color:var(--muted)}.fx-bahn figcaption b{display:block;color:var(--txt,#fff);font-weight:600;font-size:.98rem}
.fx-gef{min-height:min(92svh,820px);display:flex;align-items:flex-end;isolation:isolate}
.fx-gef>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 78%;z-index:-2}
.fx-gef::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#07070a 0,rgba(7,7,10,.05) 24%,rgba(7,7,10,.35) 52%,rgba(7,7,10,.95) 100%)}
.fx-gef .w{display:grid;gap:16px;justify-items:start;width:100%}.fx-gef p{max-width:46ch;color:#e9e7e0}
.fx-k{display:grid;gap:14px}.fx-k a{position:relative;display:flex;align-items:flex-end;min-height:300px;border-radius:18px;overflow:hidden;isolation:isolate;text-decoration:none;color:#fff}
.fx-k img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:transform .9s var(--ease)}
.fx-k a::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(7,7,10,0) 30%,rgba(7,7,10,.92))}
.fx-k a:hover img{transform:scale(1.04)}.fx-k a:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.fx-k div{padding:22px}.fx-k h3{font-size:1.25rem;color:#fff}.fx-k p{color:#d9d7d0;margin:4px 0 8px}.fx-k b{color:var(--acc)}
@media(min-width:900px){.fx-ba{grid-template-columns:1fr minmax(0,500px)}.fx-k{grid-template-columns:1.35fr 1fr 1fr}.fx-k a{min-height:440px}
.fx-gef{min-height:760px}.fx-gef>img{left:38%;width:62%;object-position:50% 72%}.fx-gef::after{background:linear-gradient(90deg,#07070a 38%,rgba(7,7,10,.15) 72%),linear-gradient(180deg,#07070a 0,transparent 22%,transparent 72%,#07070a)}.fx-gef{align-items:center}}
@media(prefers-reduced-motion:reduce){.fx-k img{transition:none}.fx-k a:hover img{transform:none}}
</style>'''
wa=re.search(r'href="(https://wa\.me/491706669516\?text=Hallo%20Carcura%2C%20ich%20h[^"]+)"',h).group(1)
ba=f'''{css}<section class="fx-s" id="vorher-nachher"><div class="w fx-ba">
<div class="tx rv"><h2>Derselbe BMW M2. Nur ohne den Dreck.</h2><p>Wasserflecken und Schmutz saßen in jeder Ritze der Niere. Danach ist sie sauber und der Lack hat wieder Tiefe.</p><p>Zieh den Regler und schau selbst.</p><a class="btn btn-g" href="#autos">Mehr Autos ansehen</a></div>
<div class="fx-sl rv"><img src="{I}niere-nachher.webp" width="720" height="1280" loading="lazy" decoding="async" alt="BMW M2 Frontniere nach der Aufbereitung: sauber und glänzend"><img class="v" src="{I}niere-vorher.webp" width="720" height="1280" loading="lazy" decoding="async" alt="BMW M2 Frontniere vor der Aufbereitung: Wasserflecken und Schmutz"><span class="l" aria-hidden="true">Vorher</span><span class="r" aria-hidden="true">Nachher</span><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="Vergleich BMW M2: nach links ziehen zeigt nachher, nach rechts vorher" oninput="this.parentNode.style.setProperty('--pos',this.value+'%')"></div>
</div></section>
'''
A=[('m2-front','BMW M2','Vorwäsche mit Schaum','BMW M2 mit Schaum in der Carcura-Halle in Walterschen','g',900,1598),('tt','Audi TT','Politur und Keramikversiegelung','Roter Audi TT nach Politur und Keramikversiegelung in Walterschen','',760,1350),('m2-heck','BMW M2','Von Hand gewaschen','Heck eines BMW M2 bei der Handwäsche','',760,1350),('ford','Ford','Schaum löst den groben Schmutz','Ford komplett mit Schaum bedeckt in der Halle','',760,1350),('weiss','Weißer Lack','Glanz unter Hallenlicht','Glänzender weißer Lack mit Lichtspiegelungen','',760,1350),('felge','Opel','Felgenreiniger bei der Arbeit','Opel-Felge mit Felgenreiniger','',760,1351),('m2-seite','BMW M2','Felgen und Radkästen','BMW M2 von der Seite mit Schaum','g',760,1350)]
bahn='<section class="fx-s" id="autos" style="padding-inline:0"><div class="w"><div class="head rv"><h2>Die standen schon bei uns.</h2><p class="lead">Echte Autos aus unserer Halle in Walterschen.<br><a href="/galerie/">Zur ganzen Galerie</a></p></div></div><div class="fx-bahn" tabindex="0" role="region" aria-label="Autos aus unserer Halle, seitlich scrollen">'+''.join(f'<figure class="{k}"><img src="{I}{f}.webp" width="{w}" height="{g}" loading="lazy" decoding="async" alt="{alt}"><figcaption><b>{n}</b>{d}</figcaption></figure>' for f,n,d,alt,k,w,g in A)+'</div></section>\n'
gef=f'''<section class="fx-s fx-gef"><img src="{I}m2-innen.webp" width="900" height="1598" loading="lazy" decoding="async" alt="Cockpit eines BMW M2 nach der Innenreinigung bei Carcura"><div class="w rv"><h2>Einsteigen und wieder stolz sein.</h2><p>Du machst die Tür auf und alles ist sauber: Lenkrad, Sitze, jede Ritze. Dafür nehmen wir uns Zeit und machen es von Hand.</p><a class="btn btn-p" href="{wa}" data-wa-service="allgemein">Termin per WhatsApp</a></div></section>
'''
def one(a,b,s=1):
    global h
    assert h.count(a)==s,(a[:60],h.count(a)); h=h.replace(a,b)
i=h.index('<section class="lt">'); h=h[:i]+ba+h[i:]
# Karten mit Fotos
i=h.index('<div class="cards">',h.index('Innenreinigung, Politur, Keramikversiegelung</h2>')); j=h.index('</div></div></section>',i)
def K(u,f,t,p,b,alt):return f'<a class="rv" href="{u}"><img src="{I}{f}.webp" width="640" height="1138" loading="lazy" decoding="async" alt="{alt}"><div><h3>{t}</h3><p>{p}</p><b>{b}</b></div></a>'
old=h[i:j+6]
h=h[:i]+'<div class="fx-k">'+K('/keramikversiegelung/','politur','Politur &amp; Keramik','Bis zu 5 Jahre Schutz laut Hersteller.','Keramik ab 990&nbsp;€','Maschinenpolitur am schwarzen Lack')+K('/auto-innenreinigung/','cockpit','Einfach wieder sauber','Innenreinigung, außen oder beides.','Innen + außen ab 270&nbsp;€','Mercedes-Cockpit nach der Innenreinigung')+K('/autositz-reinigen-flecken/','fuss-nachher','Fleck, Haare, Geruch','Auch Notfälle wie Erbrochenes.','Fleck + Geruch ab 140&nbsp;€','Sauberer Fahrzeugboden nach der Detailreinigung')+'</div>'+h[j+6:]
i=h.index('<section id="ablauf"'); h=h[:i]+bahn+h[i:]
one('<section id="ablauf" style="padding-top:0">','<section id="ablauf">')
i=h.index('<section class="gsec">'); j=h.index('</section>',i)+10; h=h[:i]+gef+h[j:]
open('pv/home.html','w').write(h)
