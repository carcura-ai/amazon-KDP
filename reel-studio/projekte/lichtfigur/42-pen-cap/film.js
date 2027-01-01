// Loch in der Stiftkappe. Quellen: BESCHREIBUNG.md. Hals nur als abstrakte Röhre, kein Mensch.
import {T,S,w,p,cl,lerp,out,io,back,rnd,V,std,glass,mesh,grp,tex,sky,air,shot,ALL,fx,accent} from '/why3d.js';
accent('#FFC247');
sky([[0,'#06444f'],[.4,'#0d7a80'],[.52,'#17a398'],[.7,'#0d7a80'],[1,'#06444f']]);
const wall=mesh(new T.PlaneGeometry(60,60),std('#149a92',{roughness:.9}),{to:S,p:[0,0,-2.2],cast:false});
const blue='#1f4fd8',PL=std(blue,{roughness:.32}),PLd=std('#173ba6',{roughness:.45}),brass=std('#d9a441',{metalness:.85,roughness:.28,envMapIntensity:1.4}),INK='#14267a';
const PI=Math.PI,R0=.24,BH=.35;
// Kappe: Öffnung unten, Ende oben bei y=1.3; o.solid geschlossen, o.half hintere Hälfte mit Schnittflächen, o.dent Bissspuren
const capG=(to,o={})=>{const g=grp(to),th=o.half?[PI/2,PI]:[0,PI*2],m=o.mat||PL,dbl=m.clone();dbl.side=T.DoubleSide;const H=o.hole??.13;
 const pr=[[.27,0],[.31,0],[.31,.06],[.285,.1],[.265,1.18],[.25,1.27],[.21,1.3],[H+.02,1.3],[H,1.28],[H,1.2],[.2,1.16],[.225,1.08],[.24,.1],[.27,0]].map(q=>new T.Vector2(...q));
 const lg=new T.LatheGeometry(pr,o.half?48:80,...th);if(o.dent){const P=lg.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(x,z);let d=0;for(let j=0;j<16;j++){const ay=.72+rnd(j)*.5,aa=rnd(j+30)*6.28,da=Math.atan2(Math.sin(a-aa),Math.cos(a-aa));d+=.055*Math.exp(-((y-ay)**2)/.0022-da*da/.05)}const r=Math.hypot(x,z),k=(r-Math.min(d,.075))/r;P.setX(i,x*k);P.setZ(i,z*k)}lg.computeVertexNormals()}
 mesh(lg,dbl,{to:g});
 if(!o.half){const c=mesh(new T.CapsuleGeometry(.05,1.02,8,18),m,{to:g,p:[.38,.62,0]});c.scale.z=1.5;mesh(new T.BoxGeometry(.16,.13,.13),m,{to:g,p:[.3,1.13,0]});mesh(new T.SphereGeometry(.075,20,14),m,{to:g,p:[.365,.1,0]})}
 else{const s=new T.Shape(pr.map(q=>new T.Vector2(q.x,q.y)));const f=new T.ShapeGeometry(s),fm=std('#6f97ff',{side:T.DoubleSide,roughness:.5,emissive:'#3e6cff',emissiveIntensity:.25});mesh(f,fm,{to:g,p:[0,0,.002],cast:false});const l=mesh(f,fm,{to:g,p:[0,0,.002],cast:false});l.scale.x=-1}
 if(o.solid){g.plug=mesh(new T.CylinderGeometry(H+.012,H+.012,.1,40,1,false,...th),o.half?std('#6f97ff',{side:T.DoubleSide,emissive:'#3e6cff',emissiveIntensity:.25}):PLd,{to:g,p:[0,1.25,0]})}return g};
const ringG=(to,r,tb=.014)=>mesh(new T.TorusGeometry(r,tb,14,56),std('#FFC247',{emissive:'#ffb020',emissiveIntensity:.6}),{to,cast:false});
// --- ganzer Stift: Kappe auf der Spitze, Kappenende oben (Stift steht kopf) ---
const pen=grp();ALL.push(pen);const body=grp(pen);
mesh(new T.CylinderGeometry(R0,R0,3.5,6),glass('#dff4ff',.34,{depthWrite:true}),{to:body,p:[0,-1.35,0]});mesh(new T.CylinderGeometry(.085,.085,3.4,24),std(INK,{roughness:.3}),{to:body,p:[0,-1.25,0]});
mesh(new T.CylinderGeometry(.235,.2,.2,40),PL,{to:body,p:[0,-3.16,0]});const pc=capG(body);pc.position.y=.22;
const bz=R0*Math.cos(PI/6)+.004;const bh=mesh(new T.CircleGeometry(.05,32),new T.MeshBasicMaterial({color:'#062c33'}),{to:body,p:[0,-.8,bz],cast:false});const bR=ringG(body,.062,.011);bR.position.set(0,-.8,bz);const cR=ringG(body,.14,.014);cR.rotation.x=PI/2;cR.position.y=1.53;
const halo=(to)=>{const m=mesh(new T.TorusGeometry(1,.05,12,64),new T.MeshBasicMaterial({color:'#FFC247',transparent:true}),{to,cast:false});m.go=(t,t0,r)=>{const u=((t-t0)%1.2)/1.2;m.visible=t>=t0;m.scale.setScalar(r*(1.2+1.8*out(cl(u))));m.material.opacity=1-cl(u)};return m};
const h1=halo(body);h1.position.copy(bR.position);const h2=halo(body);h2.rotation.x=PI/2;h2.position.copy(cR.position);
// --- Querschnitt Schaft: Spitze unten ---
const cutP=grp();ALL.push(cutP);{const gm=glass('#dff4ff',.4),em=glass('#eafaff',.95,{emissive:'#bfeaff',emissiveIntensity:.25,depthWrite:true});mesh(new T.CylinderGeometry(R0,R0,4,24,1,true,PI/2,PI),gm,{to:cutP,cast:false});
 const st=(x,a,b)=>mesh(new T.BoxGeometry(.045,b-a,.05),em,{to:cutP,p:[x,(a+b)/2,0],cast:false});st(-R0,-2,2);st(R0,-2,BH-.075);st(R0,BH+.075,2);
 mesh(new T.CylinderGeometry(.085,.085,3.55,28,1,true),glass('#ffffff',.3),{to:cutP,p:[0,-.35,0],cast:false});mesh(new T.CylinderGeometry(.25,.25,.16,40),PL,{to:cutP,p:[0,2.05,0]});mesh(new T.CylinderGeometry(.2,.12,.34,40),PL,{to:cutP,p:[0,-2.12,0]});mesh(new T.CylinderGeometry(.085,.03,.42,32),brass,{to:cutP,p:[0,-2.46,0]});mesh(new T.SphereGeometry(.034,20,14),std('#cfd6de',{metalness:.9,roughness:.15}),{to:cutP,p:[0,-2.68,0]})}
const ink=mesh(new T.CylinderGeometry(.072,.072,1,28),std(INK,{roughness:.22}),{to:cutP});const hR=ringG(cutP,.1,.013);hR.rotation.y=PI/2;hR.position.set(R0+.03,BH,0);const pa=air(44,'#ffd26a',.032,cutP);
const inkTo=y=>{const h=y+2.1;ink.scale.y=h;ink.position.y=-2.1+h/2};
// Weg der Luft: Loch → Schaft hoch → oben in die Mine → auf die Tinte
const path=new T.CatmullRomCurve3([V(1.25,.15,.1),V(.7,.3,.05),V(.26,BH,0),V(.165,.55,0),V(.16,1.1,0),V(.15,1.45,0),V(.03,1.6,0),V(0,1.4,0),V(0,.95,0)]);
// --- einzelne Kappe ---
const one=grp();ALL.push(one);const c1=capG(one);const c1R=ringG(c1,.14);c1R.rotation.x=PI/2;c1R.position.y=1.31;const h3=halo(c1);h3.rotation.x=PI/2;h3.position.y=1.32;
const punch=grp();ALL.push(punch);const c2=capG(punch,{solid:1});const pR=ringG(c2,.14);pR.rotation.x=PI/2;pR.position.y=1.31;
// --- Kappen auf dem Tisch ---
const desk=grp();ALL.push(desk);mesh(new T.BoxGeometry(30,.3,14),std('#e9a15c',{roughness:.55}),{to:desk,p:[0,-.15,0]});
const cols=['#e5484d','#1f4fd8','#1b1f2a','#1f9d55','#1f4fd8'];for(let i=0;i<5;i++){const q=capG(desk,{mat:std(cols[i],{roughness:.35}),dent:i==1||i==4});q.position.set([-1.25,-.15,.95,-.75,.55][i],[0,0,0,.31,.31][i],[-.9,.1,-.7,1.05,1.3][i]);if(i>2){q.rotation.set(PI/2,0,i==3?.7:-.5)}}
// --- Zähne ---
const bite=grp();ALL.push(bite);const tooth=std('#fbf7ee',{roughness:.18,envMapIntensity:.9}),gum=std('#e8636f',{roughness:.4});
const jaw=s=>{const g=grp(bite);for(let i=0;i<7;i++){const a=(i-3)*.3,x=Math.sin(a)*1.35,z=Math.cos(a)*1.05-.75,m=mesh(new T.CapsuleGeometry(.17,.22,10,22),tooth,{to:g,p:[x,s*.26,z],r:[0,a,0]});m.scale.set(1.05,1,.62)}const c=new T.CatmullRomCurve3([...Array(9)].map((_,i)=>{const a=(i-4)*.3;return V(Math.sin(a)*1.35,s*.58,Math.cos(a)*1.05-.8)}));mesh(new T.TubeGeometry(c,60,.24,18),gum,{to:g});return g};const up=jaw(1),lo=jaw(-1);
const bc=capG(bite,{dent:1}),bn=capG(bite);[bc,bn].forEach(q=>{q.rotation.set(PI/2-.12,0,0);q.position.set(0,.05,-.75)});
// --- abstrakte Röhre ---
const tube=grp();ALL.push(tube);{const a=std('#f2a0a0',{side:T.DoubleSide,roughness:.55}),b=std('#ffd0c8',{roughness:.5});mesh(new T.CylinderGeometry(.35,.35,7,48,1,true,PI/2,PI),a,{to:tube});mesh(new T.CylinderGeometry(.56,.56,7,48,1,true,PI/2,PI),a,{to:tube});for(const s of [-1,1])mesh(new T.BoxGeometry(.21,7,.03),b,{to:tube,p:[s*.455,0,0]});for(let i=0;i<14;i++)mesh(new T.TorusGeometry(.35,.022,10,40,PI),std('#dd8484'),{to:tube,p:[0,-3.3+i*.5,0],r:[PI/2,0,PI]}).rotation.set(-PI/2,0,0)}
const tS=capG(tube,{half:1,solid:1}),tH=capG(tube,{half:1});[tS,tH].forEach(q=>q.scale.setScalar(1.1));const ta=air(70,'#dff6ff',.04,tube);
// --- Norm ---
const iso=grp();ALL.push(iso);{const t=tex(1000,1300,x=>{x.fillStyle='#fbfaf6';x.fillRect(0,0,1000,1300);x.fillStyle='#14305c';x.fillRect(0,0,1000,190);x.fillStyle='#fff';x.font='800 64px Inter';x.fillText('International Standard',70,120);x.fillStyle='#14305c';x.font='900 190px "Inter Display"';x.fillText('ISO',70,430);x.fillText('11540',70,620);x.font='700 58px Inter';x.fillStyle='#4b5a70';x.fillText('Caps to reduce the risk',70,740);x.fillText('of asphyxiation',70,812);x.fillStyle='#cfd5de';for(let i=0;i<6;i++)x.fillRect(70,910+i*52,i==5?480:860-60*rnd(i),16)});
 const m=mesh(new T.BoxGeometry(2,2.6,.05),[0,0,0,0,1,0].map(q=>q?new T.MeshStandardMaterial({map:t,roughness:.7,envMapIntensity:.4}):std('#e8e6df')),{to:iso});}
const isoC=capG(iso);isoC.position.set(.62,-1.3,.42);isoC.rotation.set(.45,0,-.3);
const X=(a,o)=>shot(a-.08,o);const tilt=(t)=>{pen.rotation.set(.5,Math.sin(t*.5)*.1,-.42);pen.position.set(-.15,.35,0);bR.visible=cR.visible=true};
const wob=(g,t,x,z)=>{g.rotation.set(x+.05*Math.sin(t*1.1),t*.5,z+.04*Math.sin(t*.8))};
const loc=(y,z=0)=>{const e=new T.Euler(.5,0,-.42);const v=V(0,y,z).applyEuler(e);return [v.x-.15,v.y+.35,v.z]};
const PB=loc(-.8,.2),PC=loc(1.53,0);const off=(a,d)=>a.map((v,i)=>v+d[i]);
// --- Einstellungen ---
shot(0,{show:[pen],cam:[[.9,1,11.2],[.1,.75,0],[-.1,1.1,9.2],[.2,.95,0]],f:t=>{tilt(t);h1.go(t,w('two'),.07);h2.go(t,w('holes')-.1,.15)},title:[['*Two* holes',.05]]});fx('pop',w('two'));fx('pop',w('holes'));
X(w('one'),{show:[pen],cam:[off(PB,[.6,.3,4]),PB,off(PB,[-.2,.1,2]),PB],f:t=>{tilt(t);h2.visible=false;h1.go(t,w('one'),.07)},title:[['For the *ink*',w('for')]]});fx('whoosh',w('one'),.4);fx('ding',w('ink'),.35);
X(w('the',2),{show:[pen],cam:[off(PC,[1.4,2.2,3.2]),PC,off(PC,[.5,1.9,1.5]),PC],f:t=>{tilt(t);h1.visible=false;h2.go(t,w('the',2),.15)},title:[['For *you?*',w('for',2)+.1]]});fx('whoosh',w('the',2),.4);fx('impact',w('you'),.5);
X(w('start'),{show:[pen],cam:[off(PB,[-1.3,.4,2.6]),PB,off(PB,[.5,.2,1.5]),PB],f:t=>{tilt(t);h2.visible=false;h1.go(t,w('small'),.07)},title:[['The one on the *side*',w('small')]]});fx('pop',w('side'));
X(w('as'),{show:[cutP],cam:[[1.4,.5,11.6],[0,-.1,0],[-.4,.5,10],[0,.1,0]],f:t=>{inkTo(lerp(1.15,.1,io(p(t,w('ink',2),2.8))));pa.visible=false;hR.visible=true},title:[['Ink runs *down*',w('ink',2)],['What takes its *place?*',w('something')]]});fx('whoosh',w('as'),.35);fx('drop',w('down'),.4);
X(w('air'),{show:[cutP],cam:[[1.9,.75,4.6],[.25,BH+.1,0],[.7,1.1,7.2],[.05,.8,0]],f:t=>{inkTo(.1-.25*p(t,w('air'),7));pa.visible=true;pa.run(t,(i,t,v)=>{const u=(t*.3+i/44)%1;path.getPoint(u,v);v.y+=(rnd(i)-.5)*.05;v.z+=(rnd(i+7)-.5)*.05;return cl(out(p(t,w('air')-.15,.4))*(u>.94?(1-u)/.06:1))})},title:[['*Air*',w('air')]]});fx('pop',w('air'),.6);fx('airsnd',w('slips'),.35,2);
X(w('so'),{show:[cutP],cam:[[-1,.9,9.4],[0,.35,0],[.5,.4,11.4],[0,-.1,0]],f:t=>{inkTo(lerp(-.05,-1,io(p(t,w('and'),2))));pa.visible=true;pa.run(t,(i,t,v)=>{const u=(t*.3+i/44)%1;path.getPoint(u,v);if(u>.9)v.y-=(u-.9)*6;return u>.94?(1-u)/.06:1})},title:[['Same *pressure*',w('pressure')],['Ink keeps *flowing*',w('ink',3)]]});fx('ding',w('even'),.35);fx('whoosh',w('flowing')-.1,.35);
X(w('but'),{show:[one],cam:[[.3,2.6,5.6],[0,.5,0],[.1,2.6,3],[0,.75,0]],f:t=>{one.rotation.set(.3,0,0);c1.rotation.set(0,t*.35+1,0);c1.position.set(0,-.3,0);h3.go(t,w('hole',2),.16)},title:[['Why the *cap?*',w('why')]]});fx('whip',w('but'),.45);fx('pop',w('hole',2));
X(w('the',9),{show:[one],cam:[[-1.2,.2,6],[0,0,0],[-.6,.1,5],[0,0,0]],f:t=>{one.rotation.set(0,0,0);h3.visible=false;const s=t>w('not')-.1?Math.sin((t-w('not'))*26)*.09*(1-p(t,w('not')+.2,.8)):0;c1.rotation.set(.55,t*.3,.35+s);c1.position.set(-.1,-.6+s*.6,0)},title:[['*No* ink in here',w('not')-.1]]});fx('pop',w('not'));
X(w('think'),{show:[desk],cam:[[3,3.6,9.6],[0,.3,.1],[.4,3.1,7.8],[-.1,.35,.1]],f:()=>{wall.visible=true},title:[['Where do caps *end up?*',w('where')]]});fx('whoosh',w('think'),.35);
X(w('in',3),{show:[bite],cam:[[1.3,.5,6],[0,0,0],[.5,.2,4.4],[0,0,0]],f:t=>{const a=io(p(t,w('mouth')-.45,.4));up.position.y=lerp(1.1,.27,a);lo.position.y=lerp(-1.1,-.06,a);bc.visible=false;bn.visible=true},hit:[w('mouth')],title:[['In your *mouth*',w('mouth')-.1]]});fx('click',w('mouth')-.04,.6);fx('impact',w('mouth'),.35);
X(w('people'),{show:[bite],cam:[[-1.5,.4,4.6],[0,0,0],[-.8,.2,3.8],[0,0,.1]],f:t=>{const u=(t-w('chew'))*2.4,a=t<w('chew')?1:.5+.5*Math.cos(u*PI*2);up.position.y=.27+.2*(1-a);lo.position.y=-.06-.3*(1-a);bn.visible=t<w('chew')+.1;bc.visible=!bn.visible;bc.rotation.z=.12*Math.sin(u*3)},title:[['People *chew* them',w('chew')-.1]]});[0,.42,.83].forEach(d=>fx('click',w('chew')+d,.5));
X(w('and',2),{show:[tube],cam:[[1.1,1.3,8.2],[0,.4,0],[.3,.5,6.4],[0,.15,0]],f:t=>{tS.visible=true;tH.visible=false;tS.position.y=lerp(3.6,-.55,io(p(t,w('and',2)+.1,1.9)));ta.visible=false},title:[['The *wrong* way',w('wrong')-.1]]});fx('whoosh',w('swallowed')-.2,.45);fx('drop',w('way'),.4);
X(w('a',2),{show:[tube],cam:[[-.9,.6,5.6],[0,.45,0],[.3,.9,4.8],[0,.6,0]],f:t=>{tS.visible=true;tH.visible=false;tS.position.y=-.55;ta.visible=true;ta.run(t,(i,t,v)=>{const u=(t*.55+rnd(i))%1,y=.98+rnd(i+4)*.75;v.set((rnd(i+1)-.5)*.5,Math.max(y+.03*Math.sin(t*9+i),lerp(3.2,.8,u*1.5)),-rnd(i+2)*.2)})},title:[['Like a *cork*',w('cork')-.2],['*No* air',w('no')]]});fx('stamp',w('cork'),.55);fx('impact',w('no'),.4);
X(w('so',2),{show:[punch],cam:[[.9,2.7,4.4],[0,.35,0],[.2,2.9,3.2],[0,.55,0]],hit:[w('opened')],f:t=>{punch.rotation.set(.3,0,0);c2.position.y=-.3;c2.rotation.y=.5+t*.25;const k=p(t,w('opened')-.05,.9);c2.plug.position.set(.9*k,1.25+2.4*k-1.1*k*k,.5*k);c2.plug.rotation.set(k*9,0,k*5);pR.visible=k>.12},title:[['So they *opened* it',w('opened')-.1]]});fx('pop',w('opened')-.05,.8);fx('whoosh',w('opened'),.4);
X(w('now'),{show:[tube],cam:[[1,.7,6.2],[0,.3,0],[-.5,.5,5.2],[0,.1,0]],f:t=>{tS.visible=false;tH.visible=true;tH.position.y=-.55;const g=w('some');ta.visible=true;ta.run(t,(i,t,v)=>{const u=(t*.3+i/70)%1,y=lerp(3,-3,u),c=V(0,0,0),q=(a,b)=>io(cl((y-a)/(b-a))),r=y>.9?lerp(.085,.55,q(.95,1.9)):y>-.5?lerp(.09,.3,q(.8,.3)):.5;v.set((rnd(i+1)-.5)*r,y,-rnd(i+2)*r*.45-.02);return y<.9&&t<g+(.9-y)*.18?0:1})},title:[['If one gets *stuck*',w('stuck')-.15],['*Some* air gets through',w('some')]]});fx('airsnd',w('some'),.45,2.2);fx('ding',w('through',2),.35);
X(w('there',2),{show:[iso],cam:[[-1.7,.5,10.4],[0,.45,0],[1,.4,9.2],[0,.45,0]],f:t=>{iso.rotation.set(-.06,.18*Math.sin(t*.7),0);iso.position.y=-2.6*(1-out(p(t,w('there',2)-.08,.6)))},title:[['There is a *standard*',w('even')]]});fx('paper',w('there',2)-.05,.5,1);fx('stamp',w('standard'),.5);
X(w('the',12),{show:[bite],cam:[[1.6,.5,5],[0,0,0],[.9,.3,4.2],[0,0,0]],f:t=>{const a=io(p(t,w('not',2)-.1,.5));up.position.y=lerp(.27,1.5,a);lo.position.y=lerp(-.06,-1.5,a);bn.visible=false;bc.visible=true;bc.rotation.z=.15*Math.sin(t)},title:[['Still *not* safe to chew',w('not',2)]]});fx('whip',w('not',2),.45);
X(w('so',3),{show:[one],cam:[[1.4,2.4,4.6],[0,.55,0],[.02,3.3,1.15],[0,.72,.08]],ease:[.5,3.6],f:t=>{one.rotation.set(.3,0,0);c1.rotation.set(0,t*.3,0);c1.position.set(0,-.3,0);h3.go(t,w('missing')-.1,.16)},title:[['The most *important* part',w('most')],['Is the *missing* one',w('missing')-.5]]});fx('riser',w('pen',3)-.1,.4);fx('impact',w('missing'),.6);
X(w('do'),{show:[pen],cam:[[-.7,1.1,9.4],[.2,.9,0],[.8,1,11],[.1,.75,0]],f:t=>{tilt(t);h1.visible=false;h2.go(t,w('honest'),.15)},title:[['Do *you* chew yours?',w('do')]]});fx('pop',w('do'),.5);fx('pop',w('comments'),.5);
