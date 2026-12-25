import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.setContent('<canvas id=c width=1080 height=1920></canvas>');await p.evaluate(()=>document.fonts.load('900 20px Inter'));
await p.addScriptTag({content:'const WORDS=[];const DUR=1;\n'+fs.readFileSync('../kit/core.js')+`
window.pb=v=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,1080,1920);
const g0=c.createRadialGradient(540,470,40,540,540,620);g0.addColorStop(0,v==2?'#4a3208':'#3a3a3a');g0.addColorStop(1,'#050505');c.fillStyle=g0;c.fillRect(0,0,1080,1080);
if(v==1){rays(540,430,.16,.2,'255,176,50');fig(540,1560,1300,{hero:1,v:255})}
if(v==2){rays(540,540,.12,.2,'255,176,50');c.lineWidth=74;[[-1,.0],[1,0],[0,0]].forEach(([i])=>{});txt('000',540,300,330,GOLD,{w:900,f:'Inter'});fig(540,1400,960,{hero:1,v:255})}
if(v==3){c.strokeStyle='#8a5a10';c.lineWidth=120;c.beginPath();c.ellipse(540,548,330,400,0,0,7);c.stroke();c.strokeStyle=GOLD;c.lineWidth=104;c.beginPath();c.ellipse(540,540,330,400,0,0,7);c.stroke();c.save();c.beginPath();c.ellipse(540,540,276,346,0,0,7);c.clip();c.fillStyle='#0a0a0a';c.fillRect(0,0,1080,1080);spot(540,1000,300,.25);fig(540,1190,820,{hero:1,v:255});c.restore()}
const o=document.createElement('canvas');o.width=o.height=1080;o.getContext('2d').drawImage(Sc,0,0,1080,1080,0,0,1080,1080);return o.toDataURL('image/png').slice(22)}`});
for(const v of[1,2,3])fs.writeFileSync('pb'+v+'.png',Buffer.from(await p.evaluate(v=>pb(v),v),'base64'));await b.close();
