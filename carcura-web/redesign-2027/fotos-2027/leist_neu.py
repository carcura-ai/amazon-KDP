import re
h=open('leist.html').read(); I='https://PV/'
a=h.index('<!-- ERGEBNISSE -->'); b=h.index('<div class="cc-sv__sec cc-sv__sec--paper" id="cc-sv-ablauf">'); sec=h[a:b]
b2=sec.rfind('<!--'); 
if b2>10 and sec.find('article',b2)<0: sec=sec[:b2]
end=a+len(sec)
cards=re.findall(r'<article class="cc-sv__pcard">[\s\S]*?</article>',sec); print(len(cards))
keep=[c for c in cards if not re.search(r'img_1693|img_2891|img_3670',c)]; print([re.search(r'<h3>(.*?)</h3>',c).group(1) for c in keep])
print('weg:',[re.search(r'<h3>(.*?)</h3>',c).group(1) for c in cards if c not in keep])
for c in cards:
    if c not in keep: sec=sec.replace(c,'')
ab=[c for c in keep if 'Abperleffekt nach der Keramik' in c][0]
sec=sec.replace(ab,f'<article class="cc-sv__pcard"><div class="cc-sv__pmedia"><span class="cc-sv__pbadge">Politur + Keramik</span><img src="{I}tt.webp" width="760" height="1350" loading="lazy" decoding="async" alt="Roter Audi TT nach Politur und Keramikversiegelung in der Carcura-Halle"></div><div class="cc-sv__pcap"><h3>Audi TT mit neuem Glanz.</h3><p>Erst poliert, dann mit Keramik versiegelt.</p></div></article>')
sec=re.sub(r'<video ([^>]*?)autoplay(?:="")?([^>]*?)preload="metadata"',r'<video \1\2preload="none"',sec)
sec=sec.replace('Vorher und nachher: Innenraum, Fußmatten, Keramik.','BMW M2, Keramik, Politur und Innenraum: so sieht das bei uns aus.')
sec=sec.replace(' – danach sauber und mit Tiefenglanz',', danach sauber und mit Tiefenglanz')
css='''<style id="cx-sv-foto">
#cc-sv-ergebnisse :is(img,video,figure){display:block!important}
#cc-sv-ergebnisse :is(.cc-sv__pmedia,.cc-sv__slider,.cc-sv__shot){display:block!important}#cc-sv-ergebnisse .cc-sv__ba{display:grid!important;grid-template-columns:1fr 1fr!important}
#cc-sv-ergebnisse :is(.cc-sv__pmedia,.cc-sv__slider){aspect-ratio:4/5!important}#cc-sv-ergebnisse .cc-sv__shot{position:relative;margin:0;aspect-ratio:2/5!important}
#cc-sv-ergebnisse .cc-sv__proof{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:900px){#cc-sv-ergebnisse .cc-sv__proof{display:flex;overflow-x:auto;scroll-snap-type:x proximity;margin-inline:-16px;padding:0 16px 14px;scrollbar-width:thin;scrollbar-color:#e8f320 transparent}#cc-sv-ergebnisse .cc-sv__pcard{flex:0 0 min(78vw,330px);scroll-snap-align:center}}
.cx-zu-btn{display:none}
@media(max-width:780px){
.cx-zu-btn{display:flex;width:100%;min-height:52px;align-items:center;justify-content:space-between;padding:0 18px;margin:0 0 14px;border:1px solid rgba(255,255,255,.2);border-radius:14px;background:rgba(255,255,255,.04);color:#fff;font:600 15px/1.2 inherit;font-family:inherit;cursor:pointer}
.cx-zu-btn::after{content:"";width:9px;height:9px;border:solid #e8f320;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px);transition:transform .3s}.cx-zu-btn[aria-expanded=true]::after{transform:rotate(225deg)}
.cx-zu-btn:focus-visible{outline:3px solid #e8f320;outline-offset:3px}
.cx-zu-btn[aria-expanded=false]+*{display:none!important}}
</style>'''
js='''<script id="cx-sv-zu">(function(){var d=document,T={'cc-sv-politur':'Politur-Preise','cc-sv-schutz':'Keramik-Preise','cc-sv-extras':'Extras','cc-sv-womo':'Wohnmobil-Preise','cc-sv-abos':'Pflege-Abos'};
Object.keys(T).forEach(function(id){var s=d.getElementById(id),x=s&&s.querySelector('.cc-sv__single,.cc-sv__tablewrap');if(!x)return;var g=d.createElement('div');x.parentNode.insertBefore(g,x);var b=d.createElement('button');b.type='button';b.className='cx-zu-btn';b.setAttribute('aria-expanded','false');b.textContent=T[id]+' anzeigen';g.parentNode.insertBefore(b,g);g.appendChild(x);b.onclick=function(){var o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);b.textContent=T[id]+(o?' ausblenden':' anzeigen')}});
function auf(){var t=d.getElementById(location.hash.slice(1)),b=t&&t.querySelector('.cx-zu-btn[aria-expanded=false]');if(b)b.click()}
addEventListener('hashchange',auf);auf();d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#cc-sv-"]');if(a&&a.getAttribute('href')===location.hash)auf()});
var v=d.querySelectorAll('#cc-sv-ergebnisse video');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;var o=new IntersectionObserver(function(l){l.forEach(function(e){e.target.muted=true;if(e.isIntersecting){var p=e.target.play();p&&p.catch(function(){})}else e.target.pause()})},{threshold:.35});v.forEach(function(x){o.observe(x)})})();</script>'''
h=h[:a]+h[end:]
i=h.index('id="cc-sv-abos"'); i=h.rfind('<div',0,i); j=h.rfind('<!--',0,i); 
if 0<i-j<80: i=j
h=h[:i]+css+sec+h[i:]
k=h.index('id="cc-sv-treue"'); k=h.rfind('<div',0,k); h=h[:k]+js+h[k:]
open('pv/leistungen.html','w').write(h)
