const {chromium}=require('playwright'),fs=require('fs');const [,,page,...rest]=process.argv;(async()=>{const b=await chromium.launch();
await Promise.all([['m',390,844],['t',820,1180],['d',1440,900]].map(async([n,w,h])=>{const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500});const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,90)));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('https://PV/')||u.startsWith('https://pv/'))return r.fulfill({body:fs.readFileSync('img/'+u.split('/').pop()),contentType:'image/webp'});if(/googletag|google-analytics|cmplz|complianz/.test(u))return r.abort();if(r.request().isNavigationRequest())return r.fulfill({body:fs.readFileSync('pv/'+page+'.html'),contentType:'text/html'});return r.continue()});
await p.goto('https://carcura.info/'+(page=='home'?'':page+'/'),{waitUntil:'load'});
const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(70)}await p.waitForTimeout(900);
console.log(n,await p.evaluate(()=>({H:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,kaputt:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src.slice(-40))})),er);
for(const s of rest){const e=p.locator(s).first();if(await e.isVisible())await e.screenshot({path:`pv/${page}-${n}-${s.replace(/\W/g,'')}.png`})}
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);await p.screenshot({path:`pv/${page}-${n}.png`,fullPage:true});await p.close()}));await b.close()})()
