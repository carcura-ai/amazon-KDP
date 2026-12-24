// Quiet people win deals – Lichtfigur auf Schwarz, Gold nur für Geld und Zähler. Alles deterministisch über t (Sekunden).
const W=1080,H=1920,FL=1080,GOLD='#F2A21E',OFF=0.15;
const T=i=>WORDS[i].s+OFF, E=i=>WORDS[i].e+OFF;
const DUR=67.4;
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

// ---------- Szenen: [Start, Ende, Zeichnen, {zoom}] ----------
const at0=i=>T(i)-.09;
const SC=[];const add=(a,b,f,o={})=>SC.push({a,b,f,...o});
// 1 Hook: Preis knallt auf den Tisch, dann Stille
add(0,at0(12),t=>{bg();spot(540,FL,470,.14);floor();const sl=T(2),y=t<sl?lerp(430,772,inn(p(t,-.12,sl+.12))):772,q=T(4);
  if(t<sl)rays(540,y,.1,t*.5,'255,176,50');
  const nerv=p(t,3.4,2);fig(250,FL,480,{hero:1,look:2,al:[-.25,0],ar:t<q?[1.25,-.2+.25*Math.sin(t*14)]:[lerp(1.25,.3,out(p(t,q,.4))),lerp(-.2,.6,out(p(t,q,.4)))]});
  fig(830+nerv*3*Math.sin(t*38),FL,480,{v:165,look:-2,lean:-.03*nerv,al:[.25,.3],ar:[-.25+nerv*2.75,.1+nerv*1.5]});
  if(nerv>.1)for(let i=0;i<3;i++){const k=(t*1.1+i/3)%1;c.fillStyle=`rgba(255,255,255,${1-k})`;c.beginPath();c.ellipse(770+i*62,560+k*110,6,10,0,0,7);c.fill()}
  table(120,960);const am=t<q?46:46*(1-out(p(t,q,.75)));if(t<T(8))wave(345,560,640,Math.max(am,1.5),t);
  tag(540,y,t<sl?lerp(1.35,1,p(t,-.1,sl)):1+.12*(1-out(p(t,sl,.3))),'$10,000',{r:t<sl?-.12:0});burst(540,780,t,sl,18,GOLD);
  if(t>E(5)-.1){const u=t-E(5)+.1;cnt('SECONDS OF SILENCE',u.toFixed(1),{al:p(t,E(5)-.1,.2)})}
  if(t>T(8)){const k=out(p(t,T(8),.4)),sp=Math.cos((t-T(8))*8.5),no=sp<0;at(540,lerp(700,585,k),k,()=>{c.scale(Math.max(.04,Math.abs(sp)),1);rr(-120,-75,240,150,18);c.fillStyle=no?'#161616':'#fff';c.fill();c.strokeStyle='#fff';c.lineWidth=6;c.stroke();if(no){txt('NO',0,-28,48,'#fff');txt('DEAL',0,30,48,'#fff')}else txt('DEAL',0,4,70,'#000')})}
},{shake:[T(2)]});
// 2 Die meisten können das nicht
add(at0(12),at0(17),t=>{const s=at0(12);for(let r=0;r<4;r++)for(let k=0;k<3;k++){const i=r*3+k,x=210+k*330,y=500+r*205,a=out(p(t,s+i*.025,.3)),bad=t>T(14)+i*.05;if(!a)continue;at(x,y,a*.92,()=>{line(-130,0,130,0,3,'#555');fig(-82,0,150,{v:bad?120:235,ar:[1.2,.3*Math.sin(t*15+i)]});fig(82,0,150,{v:100});wave(-45,48,-108,bad?19:3,t+i,bad?'#fff':'#777',4,9);if(bad){const z=spr(p(t,T(14)+i*.05,.35));at(0,-52,z,()=>{c.fillStyle='#fff';c.beginPath();c.arc(0,0,24,0,7);c.fill();line(-9,-9,9,9,6,'#000');line(9,-9,-9,9,6,'#000')})}})}},{nofl:1,z:[1.12,1]});
// 3 Zahl nennen, Raum wird still
add(at0(17),at0(25),t=>{const q=T(23),d=out(p(t,q,.35));for(const [x,h,v] of [[120,760,34],[540,840,40],[960,760,34]])fig(x,FL,h*(1+.06*d),{v:v*(1-.25*d)});spot(540,FL,lerp(360,170,d),lerp(.18,.34,d));floor();
  fig(540,FL,430,{v:215,ar:t<q?[1.5,.3]:[.15,.1],nod:d});bub(540,520,440,150,0,{k:p(t,T(20)-.05,.4),text:'$10,000',size:92,tc:GOLD,al:1-.0*d});
  const am=60*(1-d);if(t>T(21))wave(60,1020,310,Math.max(am,1.4),t,'#fff',7,20)},{});
// 4 fühlt sich an wie NEIN
add(at0(25),at0(32),t=>{const k=out(p(t,at0(25),2.2)),z=lerp(.55,1.12,k)+(t>T(31)?.1*(1-out(p(t,T(31),.4))):0);at(540,640,z,()=>{c.font='900 620px Inter';c.textAlign='center';c.textBaseline='middle';c.lineWidth=10;c.strokeStyle=t>T(31)?'#fff':'#6a6a6a';if(t>T(31)){c.fillStyle='#fff';c.globalAlpha=.92;c.fillText('NO',0,0);c.globalAlpha=1}else c.strokeText('NO',0,0)});
  floor();spot(540,FL,140,.3);fig(540,FL,lerp(380,215,k),{v:t>T(31)?90:215,al:[2.5,1.1],ar:[2.5,1.1],nod:k*1.5})},{shake:[T(31)]});
// 5 Er erklärt
add(at0(32),at0(37),t=>{spot(540,FL,220,.2);floor();fig(540,FL,360,{v:220,al:[1.2+.5*Math.sin(t*13),.8],ar:[1.2+.5*Math.sin(t*13+2),.8],lean:.04*Math.sin(t*20)});
  const P=[[330,640],[770,600],[250,440],[540,470],[830,400],[380,280],[700,250],[190,850],[900,790],[930,570],[130,300]];P.forEach(([x,y],i)=>bub(x,y,210+rnd(i)*70,120,(540-x)*.12,{k:p(t,at0(32)+.1+i*.14,.32),lines:i+1,lw:5,r:(rnd(i+4)-.5)*.16}))},{});
// 6 Er entschuldigt sich
add(at0(37),at0(39),t=>{const k=io(p(t,T(38),.6));spot(400,FL,230,.2);floor();fig(780,FL,470,{v:120});fig(380,FL,400,{v:225,lean:.62*k,ar:[.3+.5*k,.2],al:[.3,.2],nod:k*2});bub(420,470,400,140,-20,{k:p(t,T(38),.35),text:'I’m sorry…',size:62})},{});
// 7 Er senkt den Preis, ungefragt
const st=()=>[T(42),T(44),T(46),T(49)],PR=[10000,9000,7500,6000,4500];
const drop=(t)=>{let i=0,k=1;st().forEach((s,j)=>{if(t>=s){i=j+1;k=out(p(t,s,.32))}});return i?lerp(PR[i-1],PR[i],k):PR[0]};
const lower=(t,v)=>{const y=lerp(1000,560,(v-4500)/5500);line(430,470,430,y-60,4,'#777');fig(215,FL,430,{v:225,look:1.5,ar:[lerp(1.0,1.75,(v-4500)/5500),.1],lean:.05});fig(860,FL,470,{v:120,look:-1});tag(440,y,.82,usd(v),{r:.05*Math.sin(t*6)})};
add(at0(39),at0(52),t=>{const v=drop(t);spot(300,FL,300,.14);floor();lower(t,v);cnt('HIS PRICE',usd(v),{s:1+.1*(1-out(p(t,Math.max(...st().filter(s=>s<=t),0),.3)))});
  if(t>T(46)){const k=spr(p(t,T(46),.4));at(860,520,k,()=>{rr(-150,-62,300,124,20);c.fillStyle='#0c0c0c';c.fill();c.strokeStyle='#fff';c.lineWidth=5;c.stroke();txt('ASKED FOR IT',0,-28,26,'#BDBDBD',{w:700,ls:2});txt('0 times',0,20,50,'#fff')})}},{});
// 8 Zurückspulen
add(at0(52),at0(57),t=>{const s=at0(52),k=io(p(t,s+.2,1.35)),v=lerp(4500,10000,k);c.save();rr(90,330,900,790,40);c.clip();c.fillStyle='#0a0a0a';c.fillRect(0,0,W,H);c.translate(540,790);c.scale(.8,.8);c.translate(-540,-760);line(0,FL,W,FL,3,'#666');lower(t,v);for(let i=0;i<7;i++){c.fillStyle='rgba(255,255,255,.06)';c.fillRect(-200,((i*173-t*1500)%1300+1300)%1300,1500,26)}c.restore();rr(90,330,900,790,40);c.strokeStyle='#fff';c.lineWidth=9;c.stroke();
  const b=(Math.sin(t*16)>-.4)?1:.4;c.fillStyle=`rgba(255,255,255,${b})`;for(const x of [0,44]){c.beginPath();c.moveTo(352+x,262);c.lineTo(396+x,234);c.lineTo(396+x,290);c.fill()}txt('REPLAY',610,265,62,'#fff',{ls:6})},{nofl:1});
// 9 Niemand hat Nein gesagt
add(at0(57),at0(60),t=>{const s=at0(57);spot(540,FL,300,.2);floor();const k=out(p(t,s+.1,.4));fig(540,FL,560,{v:185,al:[1.0*k+.1,1.3*k],ar:[1.0*k+.1,1.3*k],look:Math.sin(t*3)*1.2});txt('TIMES THEY SAID NO',540,235,30,'#BDBDBD',{w:700,ls:5});at(540,365,spr(p(t,s+.05,.45)),()=>txt('0',0,0,210,'#fff',{w:900,f:'Inter'}))},{});
// 10 Gegen sich selbst
add(at0(60),at0(64),t=>{const s=at0(60),pull=26*Math.sin(t*5.5)*p(t,T(61),.5),m=out(p(t,T(62),.5));bg(4);spot(540,FL,430,.15);floor();line(540,250,540,FL,3,`rgba(255,255,255,${.35*m})`);
  fig(250+pull*.4,FL,480,{v:230,ar:[1.35,.1],al:[.4,.5],lean:-.12-pull*.002,look:2});fig(830+pull*.4,FL,480,{v:lerp(120,230,m),al:[1.35,.1],ar:[.4,.5],lean:.12-pull*.002,look:-2});tag(540+pull,745,.95,'$4,500',{r:pull*.003});
  if(m>0){txt('HIM',250,520,44,'#fff',{ls:4});at(830,520,m,()=>txt('ALSO HIM',0,0,44,'#fff',{ls:4}))}},{});
// 11 NEIN zerbricht
add(at0(64),at0(69),t=>{const h=T(67),k=p(t,h,1.5);at(540,660,1+.03*Math.sin(t*2),()=>{c.font='900 620px Inter';c.textAlign='center';c.textBaseline='middle';if(t<h){c.fillStyle='#fff';c.fillText('NO',0,0);const n=p(t,h-.7,.7);c.strokeStyle='#000';c.lineWidth=9;c.lineJoin='miter';c.beginPath();[[-420,-160],[-230,-40],[-120,-120],[30,60],[190,-60],[300,120],[430,40]].forEach(([x,y],i,a)=>{if(i/(a.length-1)<=n+.01)i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
    else for(let i=0;i<30;i++){const gx=i%6,gy=Math.floor(i/6),x=-450+gx*150,y=-250+gy*100,a=Math.atan2(y+50,x+75),v=300+rnd(i)*500;c.save();c.translate(x+75+Math.cos(a)*v*out(k),y+50+Math.sin(a)*v*.7*out(k)+900*k*k);c.rotate((rnd(i+9)-.5)*7*k);c.beginPath();c.moveTo(-75,-50);c.lineTo(75,-50+rnd(i)*20-10);c.lineTo(75-rnd(i+3)*20,50);c.lineTo(-75+rnd(i+2)*20,50);c.clip();c.fillStyle='#fff';c.globalAlpha=1-inn(k);c.fillText('NO',-x-75,-y-50);c.restore()}});
  if(t>h){rays(540,700,.1*(1-k),t*.2)}floor();spot(540,FL,200,.26*p(t,h,.4));fig(540,FL,300,{v:235,al:[lerp(2.4,.2,out(p(t,h,.5))),lerp(1,.1,out(p(t,h,.5)))],ar:[lerp(2.4,.2,out(p(t,h,.5))),lerp(1,.1,out(p(t,h,.5)))]})},{shake:[T(67)]});
// 12 Jemand denkt nach
const gear=(x,y,r,n,a,col)=>at(x,y,1,()=>{c.fillStyle=col;c.beginPath();for(let i=0;i<n*4;i++){const q=i/(n*4)*6.283,R=(i%4<2)?r:r*.8;c.lineTo(Math.cos(q)*R,Math.sin(q)*R)}c.closePath();c.fill();c.fillStyle='#0b0b0b';c.beginPath();c.arc(0,0,r*.38,0,7);c.fill()},a);
add(at0(69),at0(76),t=>{const s=at0(69),k=out(p(t,s,.5)),b=out(p(t,T(75)+.1,.4));at(540,1080,lerp(.8,1,k),()=>{c.fillStyle='#0b0b0b';c.strokeStyle='#fff';c.lineWidth=11;c.beginPath();c.arc(0,-480,290,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-330,0);c.quadraticCurveTo(-310,-150,-150,-160);c.lineTo(150,-160);c.quadraticCurveTo(310,-150,330,0);c.closePath();c.fillStyle='#e8e8e8';c.fill()});
  gear(465,640,104,9,t*1.1,'#fff');gear(637,560,82,8,-t*1.35+.25,b>0?GOLD:'#BDBDBD');gear(612,718,62,7,t*1.8,'#8d8d8d');if(b>0){rays(540,600,.09*b,t*.25,'255,176,50')}
  wave(140,940,215,2,t,'#777',5,22)},{});
// 13 Forscher hören zu
add(at0(76),at0(86),t=>{const s=at0(76),off=(t-s)*150,hl=out(p(t,T(83),.35));c.save();c.translate(0,35);rr(70,420,940,330,34);c.fillStyle='#0b0b0b';c.fill();c.strokeStyle='#fff';c.lineWidth=7;c.stroke();c.clip();for(let i=0;i<150;i++){const x=70+i*18-off+20,u=(i%34),gap=u>=22;if(x<60||x>1020)continue;const a=gap?2:(20+100*rnd(i*3))*(.6+.4*Math.sin(t*7+i));line(x,585-a,x,585+a,8,gap?(hl?GOLD:'#777'):`rgba(255,255,255,${1-.55*hl})`)}
  if(hl)for(let n=0;n<5;n++){const x0=70+(n*34+22)*18-off+14,x1=x0+11*18;c.strokeStyle=GOLD;c.lineWidth=5;c.beginPath();c.moveTo(x0,505);c.lineTo(x0,480);c.lineTo(x1+8,480);c.lineTo(x1+8,505);c.stroke();txt('pause',(x0+x1)/2+4,454,30,GOLD)}c.restore();
  floor();spot(540,FL,230,.2);fig(540,FL,270,{v:235,al:[2.55,1.2],ar:[2.55,1.2]});c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(540,FL-232,47,Math.PI,0);c.stroke();if(t>T(78)-.1){txt('NEGOTIATION RESEARCH',540,255,30,'#BDBDBD',{w:700,ls:5});at(540,350,spr(p(t,T(78)-.1,.4)),()=>txt('MIT',0,0,118,'#fff',{w:900,f:'Inter'}))}},{});
// 14 Drei Sekunden
add(at0(86),at0(96),t=>{const a=T(91),k=p(t,a,1.25),n=Math.min(3,Math.floor(k*3)+(k>0?1:0));spot(540,FL,470,.12);floor();fig(200,FL,330,{hero:1,look:1.5});fig(880,FL,330,{v:150,look:-1.5,ar:[2.3,1.5],face:1});
  c.lineWidth=24;c.strokeStyle='#2a2a2a';c.beginPath();c.arc(540,590,230,0,7);c.stroke();c.strokeStyle=GOLD;c.lineCap='round';if(k>0){c.beginPath();c.arc(540,590,230,-1.571,-1.571+6.283*k);c.stroke()}
  at(540,600,1+.18*(1-out(p(t,a+Math.floor(k*3)*1.25/3,.25)))*(k>0&&k<1?1:0),()=>txt(k>0?String(n):'0',0,-16,230,k>0?'#fff':'#666',{w:900,f:'Inter'}));txt(t>T(94)?'SECONDS OR MORE':'SECONDS',540,712,24,'#BDBDBD',{w:700,ls:4});burst(540,590,t,a+1.25,20,GOLD,330)},{});
// 15 Durchbruch
add(at0(96),at0(100),t=>{const h=T(96)+.35,k=p(t,h,1.7);if(t>h)rays(540,800,.16*(1-.4*k),t*.2,'255,176,50');floor();fig(190,FL,380,{hero:1,look:2,ar:[lerp(1.4,2.7,out(p(t,h,.4))),0],al:[lerp(.2,2.7,out(p(t,h,.4))),0]});fig(890,FL,380,{v:195,look:-2,al:[lerp(1.4,2.7,out(p(t,h,.4))),0],ar:[lerp(.2,2.7,out(p(t,h,.4))),0]});
  for(let r=0;r<10;r++)for(let q=0;q<2;q++){const i=r*2+q,x=460+q*160-(r%2)*40+20,y=430+r*65;if(t<h){const cr=p(t,h-.35,.35);c.fillStyle='#262626';c.fillRect(x-76+ (rnd(i)-.5)*10*cr,y,152,59);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(x-76+(rnd(i)-.5)*10*cr,y,152,59)}else{const u=t-h,sx=(rnd(i)-.5)*1100,sy=-300-rnd(i+5)*600;const X=x+sx*u,Y=y+sy*u+1700*u*u;if(Y<FL)at(X,Y,1,()=>{c.fillStyle='#262626';c.fillRect(-76,-30,152,59);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(-76,-30,152,59)},(rnd(i+8)-.5)*9*u)}}},{shake:[T(96)+.35]});
// 16 Besser für beide
add(at0(100),at0(108),t=>{const k=io(p(t,T(103),1.7)),n=1+k*8,b=out(p(t,T(106),.4));rays(540,640,.07*b,t*.2,'255,176,50');floor();for(const [x,hero] of [[290,1],[790,0]]){for(let i=0;i<Math.ceil(n);i++){const u=cl(n-i),y=FL-24-i*46-(1-out(u))*160;c.globalAlpha=cl(u*2);rr(x-125,y-22,250,42,12);c.fillStyle=i%2?'#D98E14':GOLD;c.fill();c.fillStyle='#000';c.fillRect(x-20,y-22,40,42);c.globalAlpha=1}const y=FL-n*46;fig(x,y,290,{hero,v:hero?255:200,al:[lerp(.2,2.7,b),0],ar:[lerp(.2,2.7,b),0]})}if(b>0)txt('BOTH SIDES',540,300,84,'#fff',{ls:4})},{});
// 17 Reden füllt die Lücke / Stille macht Platz
const cliff=()=>{for(const [x,w] of [[-20,300],[800,300]]){c.fillStyle='#101010';c.fillRect(x,800,w,1500);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(x,800,w,1500)}};
add(at0(108),at0(118),t=>{const s=at0(108),q=T(112),k=out(p(t,q,.45)),br=io(p(t,q+.35,.8)),wk=p(t,T(115)-.2,1.5);c.translate(0,-190);for(let i=0;i<22;i++){const x=345+(i%4)*130+(Math.floor(i/4)%2)*26-10,ty=1290-Math.floor(i/4)*105,u=p(t,s+.05+i*.055,.38),y=lerp(-150,ty,inn(u));if(u<=0)continue;at(x,y,1,()=>{rr(-58,-42,116,84,20);c.fillStyle='#0f0f0f';c.fill();c.strokeStyle='#cfcfcf';c.lineWidth=5;c.stroke();line(-32,-12,30,-12,6,'#cfcfcf');line(-32,12,8,12,6,'#cfcfcf')},(rnd(i)-.5)*.5,1-k)}
  cliff();if(br>0){c.fillStyle=GOLD;c.fillRect(280,797,260*br,10);c.fillRect(800-260*br,797,260*br,10)}fig(150,800,330,{hero:1,look:2,ar:t<q?[1.2+.3*Math.sin(t*15),.5]:[.2,.1]});fig(lerp(930,330,io(wk)),800,330,{v:195,look:-2,walk:wk>0&&wk<1?t*13:0,ar:t<q?[2.4,1.4]:[.2,.2],al:t<q?[2.4,1.4]:[.2,.2]});},{nofl:1});
// 18 Nenn deine Zahl
add(at0(118),at0(126),t=>{const sl=T(125)-.02;bg();spot(540,FL,470,.14);floor();fig(250,FL,480,{hero:1,look:2,al:[-.25,0],ar:t<sl?[lerp(.3,2.2,out(p(t,sl-1.1,.7))),.2]:[1.0,.4]});fig(830,FL,480,{v:165,look:-2,ar:[-.25,0]});table(120,960);if(t>sl-1.1){const y=t<sl?lerp(lerp(700,470,out(p(t,sl-1.1,.7))),772,inn(p(t,sl-.25,.25))):772;tag(540,y,out(p(t,sl-1.1,.3))*(1+.12*(1-out(p(t,sl,.3)))*(t>sl)),'$10,000')}burst(540,780,t,sl,18,GOLD)},{shake:[T(125)]});
// 19 Mund zu
add(at0(126),at0(131),t=>{const q=T(128),k=out(p(t,q,.45));spot(540,FL,420,.12);at(540,1130,1,()=>{const f=c.createLinearGradient(0,-300,0,0);f.addColorStop(0,'#fff');f.addColorStop(1,'#777');c.fillStyle=f;c.beginPath();c.moveTo(-370,0);c.quadraticCurveTo(-350,-230,-140,-245);c.lineTo(140,-245);c.quadraticCurveTo(350,-230,370,0);c.fill();c.fillStyle='#000';c.beginPath();c.moveTo(-120,-246);c.lineTo(120,-246);c.lineTo(0,-20);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(-42,-235);c.lineTo(42,-235);c.lineTo(28,-180);c.lineTo(52,0);c.lineTo(-52,0);c.lineTo(-28,-180);c.fill();c.fillStyle='#f4f4f4';c.beginPath();c.arc(0,-480,265,0,7);c.fill()});
  for(let x=-120;x<=120;x+=20){const a=(1-k)*62*(.3+.7*Math.abs(Math.sin(x*.05+t*14)))*Math.cos(x/160);line(540+x,730-a,540+x,730+a,11,'#000')}if(k>0)line(420,730,420+240*k,730,13,'#000')},{nofl:1,z:[1,1.1]});
// 20 Eins, zwei, drei
add(at0(131),at0(134),t=>{const i=t>=at0(133)?2:t>=at0(132)?1:0,s=at0(131+i),k=p(t,s,.9);for(let r=0;r<3;r++){const u=cl(k*1.2-r*.14);if(u>0){c.strokeStyle=`rgba(255,176,50,${(1-u)*.8})`;c.lineWidth=9;c.beginPath();c.arc(540,660,170+430*out(u),0,7);c.stroke()}}at(540,660,1.0+.45*(1-out(p(t,s,.3))),()=>txt(String(i+1),0,0,520,GOLD,{w:900,f:'Inter'}));floor(.2);fig(170,FL,170,{hero:1,look:1.5});fig(910,FL,170,{v:150,look:-1.5,lean:.03*i*Math.sin(t*30)})},{});
// 21 Lass sie zuerst reden
add(at0(134),at0(138),t=>{const d=T(136)+.1;bg();spot(540,FL,470,.14);floor();fig(250,FL,480,{hero:1,look:2,al:[-.25,0]});fig(830,FL,480,{v:lerp(165,230,p(t,d,.3)),look:-2,al:t>d?[1.15,.5]:[.3,.3],ar:[-.25,0]});table(120,960);tag(540,772,1,'$10,000');bub(730,430,430,170,80,{k:p(t,d,.4),text:t<T(137)+.1?'…':'Deal.',size:104});burst(730,430,t,T(137)+.1,18,GOLD,330)},{});
// 22 Der Preis war nie das Problem
add(at0(138),at0(144),t=>{const k=out(p(t,at0(138),.5));rays(540,700,.07,t*.15,'255,176,50');spot(540,FL,330,.22);floor();c.fillStyle='#141414';c.fillRect(400,880,280,200);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(400,880,280,200);tag(540,780+8*Math.sin(t*2.4),lerp(.8,1.35,k),'$10,000')},{z:[1,1.08]});
// 23 Die Stille war es -> Rückkehr zum ersten Bild
add(at0(144),DUR,t=>{const s=at0(144),k=out(p(t,T(146),.4)),b=p(t,DUR-.75,.7);bg();spot(540,FL,470,.14);floor();fig(250,FL,480,{hero:1,look:2,al:[-.25,0],ar:[lerp(.3,1.25,io(b)),lerp(.6,-.2,io(b))]});fig(830,FL,480,{v:165,look:-2,ar:[-.25,0]});table(120,960);tag(540,lerp(772,430,io(b)),lerp(1,1.35,io(b)),'$10,000',{r:-.12*io(b)});
  c.globalAlpha=1-io(b);txt('SAY IT.',540,300,108,'#fff',{w:900});at(540,425,lerp(1.4,1,k),()=>txt('THEN WAIT.',0,0,108,GOLD,{w:900}),0,k);c.globalAlpha=1;wave(345,735,600,1.5,t)},{});

// ---------- Untertitel: Wortgruppen, aktuelles Wort hell ----------
const CAP=[];{let cl_=[];WORDS.forEach((w,i)=>{cl_.push(i);if(!/[.,?]$/.test(w.w))return;const len=q=>q.reduce((a,j)=>a+WORDS[j].w.length+1,-1),n=Math.ceil(len(cl_)/27),goal=len(cl_)/n;let cur=[];cl_.forEach(j=>{if(cur.length&&len([...cur,j])>goal+3&&CAP.length>=0){CAP.push(cur);cur=[]}cur.push(j)});CAP.push(cur);cl_=[]})}
const caps=t=>{const i=CAP.findIndex((q,k)=>t>=T(q[0])-.05&&t<(CAP[k+1]?Math.min(T(CAP[k+1][0])-.05,E(q[q.length-1])+.5):E(q[q.length-1])+.4));if(i<0)return;const q=CAP[i];M.font='800 58px Inter Display';M.textBaseline='middle';M.textAlign='left';const ws=q.map(j=>WORDS[j].w),sp=17,tot=ws.reduce((a,w)=>a+M.measureText(w).width+sp,-sp);let x=540-tot/2;ws.forEach((w,k)=>{const on=t>=T(q[k])-.05;M.lineWidth=12;M.strokeStyle='rgba(0,0,0,.85)';M.lineJoin='round';M.strokeText(w,x,1275);M.fillStyle=on?'#fff':'rgba(150,150,150,1)';M.fillText(w,x,1275);x+=M.measureText(w).width+sp})};

const frame=(t,cap=true)=>{let s=SC.findIndex(q=>t>=q.a&&t<q.b);if(s<0)s=SC.length-1;const q=SC[s];
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H);const [z0,z1]=q.z||[1,1.045],k=(t-q.a)/(q.b-q.a),pin=s?.05*(1-out(p(t,q.a,.35))):0,z=lerp(z0,z1,k)+pin;let dx=0,dy=0;(q.shake||[]).forEach(h=>{const u=t-h;if(u>=0&&u<.3){dx+=Math.sin(u*95)*16*(1-u/.3);dy+=Math.cos(u*80)*12*(1-u/.3)}});
  c.translate(540+dx,FL-300+dy);c.scale(z,z);c.translate(-540,-(FL-300));c.save();q.f(t);c.restore();
  M.globalAlpha=1;M.globalCompositeOperation='source-over';M.fillStyle='#050505';M.fillRect(0,0,W,H);const v=M.createRadialGradient(540,720,60,540,720,1000);v.addColorStop(0,'#1a1a1a');v.addColorStop(1,'#030303');M.fillStyle=v;M.fillRect(0,0,W,H);
  const fy=FL-300+dy+300*z;M.globalAlpha=s?cl((t-q.a)/.07+.35):1;
  if(q.nofl)M.drawImage(Sc,0,0);else{M.drawImage(Sc,0,0,W,fy+2,0,0,W,fy+2);R.setTransform(1,0,0,1,0,0);R.globalCompositeOperation='source-over';R.clearRect(0,0,W,420);R.save();R.translate(0,0);R.scale(1,-1);R.drawImage(Sc,0,-fy);R.restore();R.globalCompositeOperation='destination-in';const m=R.createLinearGradient(0,0,0,330);m.addColorStop(0,'rgba(0,0,0,.24)');m.addColorStop(1,'rgba(0,0,0,0)');R.fillStyle=m;R.fillRect(0,0,W,420);M.drawImage(Rf,0,fy)}
  B.globalCompositeOperation='copy';B.filter='blur(3px)';B.drawImage(Sc,0,0,135,240);B.filter='none';M.globalCompositeOperation='lighter';M.globalAlpha*=.3;M.imageSmoothingQuality='high';M.drawImage(Bl,0,0,W,H);M.globalAlpha=1;M.globalCompositeOperation='source-over';if(cap)caps(t)};
window.SCN=SC.map(q=>[+q.a.toFixed(2),+q.b.toFixed(2)]);
