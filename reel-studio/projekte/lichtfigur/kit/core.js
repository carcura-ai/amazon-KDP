// Baukasten „Lichtfigur“: weiße Figur auf Schwarz, Gold nur für Geld und Zähler. Alles hängt nur von t (Sekunden) ab.
const W=1080,H=1920,FL=1080,GOLD='#F2A21E',OFF=0.15;
const T=i=>WORDS[i].s+OFF, E=i=>WORDS[i].e+OFF;
// N('wort',n) = Index des n-ten Vorkommens (ab 1), Satzzeichen egal
const N=(w,n=1)=>{const k=s=>s.toLowerCase().replace(/[^a-z0-9’'-]/g,'');for(let i=0;i<WORDS.length;i++)if(k(WORDS[i].w)===w&&!--n)return i;throw new Error('Wort fehlt: '+w)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const out=k=>1-Math.pow(1-cl(k),4), io=k=>{k=cl(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}, inn=k=>cl(k)**3;
const spr=k=>{k=cl(k);return k===0?0:k===1?1:1+Math.pow(2,-9*k)*Math.sin((k*9-.75)*2.094)*1};
const p=(t,a,d)=>cl((t-a)/d), rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const g=v=>`rgb(${v|0},${v|0},${v|0})`;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const out_=document.getElementById('c'),M=out_.getContext('2d'),Sc=mk(W,H),c=Sc.getContext('2d'),Bl=mk(135,240),B=Bl.getContext('2d'),Rf=mk(W,420),R=Rf.getContext('2d');
let light=255;
const at=(x,y,s,f,r=0,al=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);c.globalAlpha*=al;f();c.restore()};
const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const txt=(s,x,y,size,col='#fff',o={})=>{c.font=`${o.w||800} ${size}px ${o.f||'Inter Display'}`;c.textAlign=o.a||'center';c.textBaseline='middle';c.letterSpacing=(o.ls||0)+'px';c.fillStyle=col;c.fillText(s,x+(o.ls||0)/2,y);c.letterSpacing='0px'};
const line=(x1,y1,x2,y2,w,col='#fff')=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const spot=(x,y,w,a=.2)=>{const q=c.createLinearGradient(0,150,0,y);q.addColorStop(0,`rgba(255,255,255,0)`);q.addColorStop(1,`rgba(255,255,255,${a})`);c.fillStyle=q;c.beginPath();c.moveTo(x-w*.22,150);c.lineTo(x+w*.22,150);c.lineTo(x+w,y);c.lineTo(x-w,y);c.fill();c.save();c.translate(x,y);c.scale(1,.1);const e=c.createRadialGradient(0,0,0,0,0,w*1.2);e.addColorStop(0,`rgba(255,255,255,${a*1.6})`);e.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=e;c.beginPath();c.arc(0,0,w*1.2,0,7);c.fill();c.restore()};
const floor=(a=.35)=>line(0,FL,W,FL,2,`rgba(255,255,255,${a})`);
const rays=(x,y,a,rot,col='255,255,255')=>{c.save();c.translate(x,y);c.rotate(rot);for(let i=0;i<16;i++){c.rotate(Math.PI/8);const q=c.createLinearGradient(0,0,0,-1300);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.lineTo(-120,-1300);c.lineTo(120,-1300);c.fill()}c.restore()};
// Figur: Füße bei (x,y), Höhe h. al/ar = Arm [Schulterwinkel, Ellbogenwinkel] (0 = hängt, positiv = nach außen/oben), hero = goldene Krawatte
const fig=(x,y,h,o={})=>{const v=o.v??255,hero=o.hero,f=o.face||1;c.save();c.translate(x,y);c.scale(h/100*f*(o.sx||1),h/100*(o.sy||1));
  const q=c.createLinearGradient(0,-80,0,0);q.addColorStop(0,g(v));q.addColorStop(1,g(v*.62));
  const step=o.walk?Math.sin(o.walk)*9:0;c.lineCap='round';c.strokeStyle=g(v*.66);c.lineWidth=10;c.beginPath();c.moveTo(-6,-30);c.lineTo(-7-step,-5);c.moveTo(6,-30);c.lineTo(7+step,-5);c.stroke();
  c.translate(0,-28);c.rotate((o.lean||0));c.translate(0,28);
  const arm=(d,a)=>{const s=[d*15,-61],e=[s[0]+Math.sin(a[0])*17*d,s[1]+Math.cos(a[0])*17],b=a[0]+a[1],hd=[e[0]+Math.sin(b)*17*d,e[1]+Math.cos(b)*17];c.strokeStyle=g(v*.86);c.lineWidth=8.5;c.lineJoin='round';c.beginPath();c.moveTo(...s);c.lineTo(...e);c.lineTo(...hd);c.stroke()};
  const al=o.al||[.12,.05],ar=o.ar||[.12,.05];if(!o.front)arm(-1,al),arm(1,ar);
  c.fillStyle=q;c.beginPath();c.moveTo(-19,-56);c.quadraticCurveTo(-18,-69,-6,-70);c.lineTo(6,-70);c.quadraticCurveTo(18,-69,19,-56);c.lineTo(15,-22);c.quadraticCurveTo(0,-18,-15,-22);c.closePath();c.fill();
  if(hero){c.fillStyle='#000';c.beginPath();c.moveTo(-7,-70);c.lineTo(7,-70);c.lineTo(0,-54);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(-3,-69);c.lineTo(3,-69);c.lineTo(2,-65);c.lineTo(4.4,-44);c.lineTo(0,-39);c.lineTo(-4.4,-44);c.lineTo(-2,-65);c.fill()}
  if(o.front)arm(-1,al),arm(1,ar);
  c.save();c.translate((o.look||0)*2,-86+(o.nod||0)*4);c.beginPath();c.arc(0,0,13.2,0,7);const hq=c.createRadialGradient(-3,-4,1,0,0,14);hq.addColorStop(0,g(Math.min(255,v*1.1)));hq.addColorStop(1,g(v*.84));c.fillStyle=hq;c.fill();c.restore();c.restore()};
const bub=(x,y,w,h,tx,o={})=>{const s=spr(o.k??1);if((o.k??1)<=0)return;at(x+tx,y+h/2+34,s,()=>{c.translate(-tx,-h/2-34);rr(-w/2,-h/2,w,h,Math.min(34,h/2.4));c.fillStyle=o.fill||'#101010';c.fill();c.lineWidth=o.lw||6;c.strokeStyle=o.col||'#fff';c.stroke();c.beginPath();c.moveTo(tx-20,h/2-1);c.lineTo(tx+(o.tl||0),h/2+32);c.lineTo(tx+20,h/2-1);c.fillStyle=o.fill||'#101010';c.fill();c.stroke();c.fillStyle=o.fill||'#101010';c.fillRect(tx-17,h/2-9,34,10);
  if(o.text)txt(o.text,0,3,o.size||h*.5,o.tc||'#fff');if(o.lines){for(let i=0;i<3;i++)line(-w*.32,-h*.2+i*h*.2,-w*.32+w*.64*(i==2?.55:.75+.25*rnd(o.lines+i)),-h*.2+i*h*.2,h*.07,o.col||'#fff')}},o.r||0,o.al??1)};
const tag=(x,y,s,text,o={})=>at(x,y,s,()=>{rr(-190,-70,380,140,22);c.fillStyle=o.fill||GOLD;c.fill();c.fillStyle='#000';c.beginPath();c.arc(-152,0,13,0,7);c.fill();txt(text,22,4,76,'#000',{w:900})},o.r||0,o.al??1);
const wave=(x0,x1,y,amp,t,col='#fff',w=7,sp=17)=>{for(let x=x0;x<=x1+1;x+=sp){const k=(x-x0)/(x1-x0),env=Math.sin(Math.PI*cl(k)),a=amp*env*(.25+.75*Math.abs(Math.sin(x*.043+t*9)*Math.sin(x*.019-t*13+1)));line(x,y-a,x,y+a,w,col)}};
const cnt=(label,val,o={})=>{const al=o.al??1;c.save();c.globalAlpha*=al;txt(label,540,300,30,'#BDBDBD',{w:700,ls:5});at(540,385,o.s||1,()=>txt(val,0,0,o.size||120,o.col||GOLD,{w:900,f:'Inter'}));c.restore()};
const table=(x0,x1,y=850)=>{c.fillStyle='#0B0B0B';c.fillRect(x0,y,x1-x0,FL-y);rr(x0-20,y-13,x1-x0+40,26,13);c.fillStyle='#fff';c.fill();c.strokeStyle='#8a8a8a';c.lineWidth=5;c.strokeRect(x0+16,y+13,x1-x0-32,FL-y-13)};
const usd=v=>'$'+Math.round(v).toLocaleString('en-US');
const bg=(n=0)=>{for(let i=0;i<9;i++){const w=90+rnd(i+n)*70,h=260+rnd(i*3+n)*330,x=i*130-60;c.fillStyle='#0D0D0D';c.fillRect(x,FL-h,w,h);for(let a=0;a<4;a++)for(let b=0;b<9;b++)if(b*44+30<h&&rnd(i*50+a*9+b+n)>.62){c.fillStyle=rnd(i+a*7+b*3)>.8?'#3a3a3a':'#1c1c1c';c.fillRect(x+12+a*(w-20)/4,FL-h+18+b*44,14,20)}}};
const burst=(x,y,t,t0,n=16,col='#fff',r=240)=>{const k=p(t,t0,.45);if(k<=0||k>=1)return;for(let i=0;i<n;i++){const a=i/n*6.283,o=out(k);line(x+Math.cos(a)*(60+r*o*.8),y+Math.sin(a)*(60+r*o*.8),x+Math.cos(a)*(60+r*o),y+Math.sin(a)*(60+r*o),6*(1-k)+.5,col)}};
const at0=i=>T(i)-.09;const SC=[];const add=(a,b,f,o={})=>SC.push({a,b,f,...o});
const gear=(x,y,r,n,a,col)=>at(x,y,1,()=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n*4;i++){const q=i/(n*4)*6.283,R=(i%4<2)?r:r*.8;c.lineTo(Math.cos(q)*R,Math.sin(q)*R)}c.closePath();c.fill();c.fillStyle='#0b0b0b';c.beginPath();c.arc(0,0,r*.38,0,7);c.fill()},a);
const cliff=()=>{for(const [x,w] of [[-20,300],[800,300]]){c.fillStyle='#101010';c.fillRect(x,800,w,1500);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(x,800,w,1500)}};
// --- Zusatzteile der Reihe ---
const word=(s,x,y,size,col='#fff',k=1,o={})=>{if(k>0)at(x,y,lerp(1.35,1,out(k)),()=>txt(s,0,0,size,col,{w:900,f:'Inter',...o}),0,cl(k*2))};
const lab=(s,x=540,y=255,size=30,col='#BDBDBD')=>txt(s,x,y,size,col,{w:700,ls:5});
const box=(x,y,w,h,r=16,fill='#141414',col='#fff',lw=6)=>{rr(x-w/2,y-h/2,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(col){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}};
const ped=(x,top,w=220)=>{c.fillStyle='#141414';c.fillRect(x-w/2,top,w,FL-top);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(x-w/2,top,w,FL-top)};
const cross=(x,y,r,k,col='#fff',w=16)=>{if(k<=0)return;const a=cl(k*2),b=cl(k*2-1);line(x-r,y-r,x-r+2*r*a,y-r+2*r*a,w,col);if(b)line(x+r,y-r,x+r-2*r*b,y-r+2*r*b,w,col)};
const E3=(t,a,d=.4)=>out(p(t,a,d));
// --- Geld-Teile ---
const coinF=(x,y,r,sp=0,text='1¢')=>at(x,y,1,()=>{c.scale(Math.max(.06,Math.abs(Math.cos(sp))),1);c.fillStyle='#8a5a10';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle=GOLD;c.beginPath();c.arc(0,0,r*.9,0,7);c.fill();c.strokeStyle='#8a5a10';c.lineWidth=r*.06;c.beginPath();c.arc(0,0,r*.74,0,7);c.stroke();txt(text,0,r*.05,r*.8,'#3a2504',{w:900,f:'Inter'})});
const coinS=(x,y,w=70,i=0)=>{rr(x-w/2,y-9,w,17,6);c.fillStyle=i%2?'#D98E14':GOLD;c.fill();c.strokeStyle='#3a2504';c.lineWidth=2;c.stroke()};
const bill=(x,y,s,text='$',o={})=>at(x,y,s,()=>{rr(-200,-95,400,190,16);c.fillStyle=o.fill||GOLD;c.fill();c.strokeStyle='rgba(0,0,0,.65)';c.lineWidth=5;rr(-182,-77,364,154,10);c.stroke();if(!o.blank){c.beginPath();c.arc(-118,0,42,0,7);c.stroke();c.beginPath();c.arc(-118,-10,14,0,7);c.fillStyle='rgba(0,0,0,.65)';c.fill();c.beginPath();c.arc(-118,30,24,Math.PI,0);c.fill();txt(text,58,4,o.size||64,'#000',{w:900,f:'Inter'})}},o.r||0,o.al??1);
const num=(v,d=0)=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const Bg=(s,x,y,size,col='#fff')=>txt(s,x,y,size,col,{w:900,f:'Inter'});
// --- Auto, Haus, Stempel ---
const carS=(x,y,s,o={})=>at(x,y,s,()=>{const col=o.col||'#f2f2f2',ink=o.ink||'#0a0a0a';c.fillStyle=col;c.beginPath();
 if(o.old){c.moveTo(-205,-40);c.lineTo(-205,-98);c.lineTo(-120,-104);c.lineTo(-92,-172);c.lineTo(78,-172);c.lineTo(112,-104);c.lineTo(200,-96);c.lineTo(205,-40)}
 else{c.moveTo(-235,-42);c.quadraticCurveTo(-240,-92,-190,-104);c.quadraticCurveTo(-120,-112,-92,-132);c.quadraticCurveTo(-30,-178,50,-170);c.quadraticCurveTo(110,-162,150,-112);c.quadraticCurveTo(225,-100,236,-70);c.lineTo(236,-42)}
 c.closePath();c.fill();c.fillStyle=ink;c.beginPath();
 if(o.old){c.moveTo(-82,-156);c.lineTo(-14,-156);c.lineTo(-14,-110);c.lineTo(-102,-110);c.closePath();c.moveTo(4,-156);c.lineTo(68,-156);c.lineTo(92,-110);c.lineTo(4,-110)}
 else{c.moveTo(-70,-124);c.quadraticCurveTo(-30,-156,14,-157);c.lineTo(14,-116);c.lineTo(-78,-116);c.closePath();c.moveTo(30,-157);c.quadraticCurveTo(86,-152,116,-116);c.lineTo(30,-116)}
 c.closePath();c.fill();if(o.old){c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(-190,-70);c.lineTo(-150,-58);c.lineTo(-135,-74);c.stroke();c.beginPath();c.arc(150,-66,13,0,7);c.stroke()}
 [-130,132].forEach(q=>{c.fillStyle=ink;c.beginPath();c.arc(q,-40,48,0,7);c.fill();c.save();c.translate(q,-40);c.rotate(o.sp||0);c.fillStyle=col;c.beginPath();c.arc(0,0,37,0,7);c.fill();c.fillStyle=ink;for(let i=0;i<5;i++){c.rotate(1.2566);c.beginPath();c.arc(0,-21,8,0,7);c.fill()}c.restore()})},0,o.al??1);
const house=(x,y,s,o={})=>at(x,y,s,()=>{const col=o.col||'#e6e6e6',ink='#0a0a0a';c.fillStyle=col;c.fillRect(-100,-130,200,130);c.beginPath();c.moveTo(-125,-125);c.lineTo(0,-225);c.lineTo(125,-125);c.fill();c.fillStyle=o.dark?'#333':ink;c.fillRect(-22,-72,44,72);c.fillStyle=o.lit?GOLD:ink;c.fillRect(-78,-104,40,36);c.fillRect(38,-104,40,36)},0,o.al??1);
const stamp=(s,x,y,k,size=90,col=GOLD,r=-.12)=>{if(k<=0)return;c.font=`900 ${size}px Inter`;const w=c.measureText(s).width+60;at(x,y,lerp(1.7,1,out(k)),()=>{rr(-w/2,-size*.72,w,size*1.44,16);c.fillStyle='rgba(8,8,8,.88)';c.fill();c.strokeStyle=col;c.lineWidth=10;c.stroke();Bg(s,0,4,size,col)},r,cl(k*3))};
const cap=(x,y,s)=>at(x,y,s,()=>{c.fillStyle='#111';c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(-70,0);c.lineTo(0,-28);c.lineTo(70,0);c.lineTo(0,28);c.closePath();c.fill();c.stroke();line(52,6,52,46,5,GOLD)});
const bar=(x,w,h,col)=>{c.fillStyle=col;c.fillRect(x-w/2,FL-h,w,h)};
const pileB=(x,y,s=1,n=6)=>{for(let r=0;r<n;r++)for(let k=0;k<3;k++)bill(x+(k-1)*88*s,y-20*s-r*40*s,.21*s,'$',{size:110,fill:(r+k)%2?'#D98E14':GOLD})};
