// Lockerer Haken am Maßband. GROSS = große Untertitel. Quellen: BESCHREIBUNG.md. Dicke des Hakens und Spiel stark vergrößert.
import {T,S,w,p,cl,lerp,out,io,back,rnd,V,std,glass,mesh,grp,tex,sky,arrow,shot,ALL,fx,accent,DUR} from '/why3d.js';
import {why} from '/why-figur.js';
accent('#FFC93C');sky([[0,'#173a7a'],[.42,'#2f6fc4'],[.52,'#6fb2ea'],[.6,'#2f6fc4'],[1,'#122c5e']]);
const PI=Math.PI,TH=.2,steel=std('#d5dbe3',{metalness:.85,roughness:.28,envMapIntensity:1.3});
const set=grp();ALL.push(set);
// Werkbank, Rückwand mit Lochplatte
const wood=(a,b,sd)=>tex(1024,512,x=>{x.fillStyle=a;x.fillRect(0,0,1024,512);for(let i=0;i<90;i++){x.strokeStyle=b;x.globalAlpha=.12+.25*rnd(i+sd);x.lineWidth=1+4*rnd(i+sd+9);x.beginPath();const y=rnd(i*3+sd)*512;x.moveTo(0,y);x.bezierCurveTo(300,y+30*rnd(i)-15,700,y+30*rnd(i+5)-15,1024,y+12*rnd(i+8));x.stroke()}});
const wt=wood('#c98a4b','#7a4716',0);wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(3,2);mesh(new T.BoxGeometry(40,.4,16),new T.MeshStandardMaterial({map:wt,roughness:.6,envMapIntensity:.4}),{to:set,p:[4,-.2,2]});
mesh(new T.BoxGeometry(40,14,.2),std('#2b62b0',{roughness:.9}),{to:set,p:[4,6,-5]});{const q=new T.InstancedMesh(new T.CircleGeometry(.06,14),new T.MeshBasicMaterial({color:'#183f7c'}),600),M=new T.Matrix4();for(let i=0;i<600;i++){M.makeTranslation(-8+(i%40)*.6,.5+Math.floor(i/40)*.6,-4.89);q.setMatrixAt(i,M)}set.add(q)}
// Brett / Wand
const bt=wood('#f0cf9a','#b98243',40),bm=new T.MeshStandardMaterial({map:bt,roughness:.65,envMapIntensity:.4});const board=mesh(new T.BoxGeometry(9,1,1.24),bm,{to:set,p:[4.5,.5,0]}),low=mesh(new T.BoxGeometry(9,1,1.24),bm,{to:set,p:[5.6,.5,0]});
const wl=grp(set);mesh(new T.BoxGeometry(1.2,5,6),std('#e8705a',{roughness:.85}),{to:wl,p:[-.6,2.5,0]});{const m=std('#f4d9cf',{roughness:.9});for(let r=0;r<11;r++){mesh(new T.BoxGeometry(1.22,.05,6.02),m,{to:wl,p:[-.6,.02+r*.46,0],cast:false});for(let k=0;k<5;k++)mesh(new T.BoxGeometry(1.22,.42,.05),m,{to:wl,p:[-.6,.25+r*.46,-2.4+k*1.25+(r%2?.6:0)],cast:false})}}
// Maßband: Null bei x=0 der Gruppe; Blatt beginnt knapp dahinter
const tape=grp(set);const tt=tex(4096,512,x=>{x.fillStyle='#ffd43b';x.fillRect(0,0,4096,512);x.fillStyle='#14171f';for(let i=0;i<=80;i++){const X=i*51.2,L=i%8==0?300:i%4==0?200:110;x.fillRect(X-3,0,i%8==0?8:5,L);}x.font='900 190px Inter';x.textAlign='center';for(let i=1;i<10;i++){x.fillStyle='#14171f';x.fillText(i,i*409.6-78,440)}});
{const X0=TH+.06,X1=8,g=new T.PlaneGeometry(X1-X0,1.1,60,16),A=g.attributes.position,U=g.attributes.uv;for(let i=0;i<A.count;i++){const x=A.getX(i)+(X0+X1)/2,z=-A.getY(i);A.setXYZ(i,x,.13*Math.pow(z/.55,2),z);U.setXY(i,x/8,1-(z+.55)/1.1)}g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({map:tt,roughness:.35,metalness:.1,side:T.DoubleSide,envMapIntensity:.6}),{to:tape,p:[0,.03,0]})}
const hook=grp(tape);{const s=new T.Shape();s.moveTo(-TH,-.42);s.lineTo(1.25,-.3);s.lineTo(1.25,.3);s.lineTo(-TH,.42);for(const z of [-.14,.14]){const h=new T.Path();h.absarc(.62,z,.075,PI/2,PI*1.5,false);h.absarc(.62+TH,z,.075,-PI/2,PI/2,false);s.holes.push(h)}const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:16});g.rotateX(PI/2);mesh(g,steel,{to:hook,p:[0,.14,0]});
 const s2=new T.Shape();s2.moveTo(-.42,.1);s2.lineTo(.42,.1);s2.lineTo(.42,-.5);s2.quadraticCurveTo(.42,-.68,.24,-.68);s2.lineTo(-.24,-.68);s2.quadraticCurveTo(-.42,-.68,-.42,-.5);s2.lineTo(-.42,.1);const g2=new T.ExtrudeGeometry(s2,{depth:TH-.024,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});g2.rotateY(-PI/2);mesh(g2,[steel,steel],{to:hook,p:[-.012,.04,0]})}
const gl=mesh(new T.BoxGeometry(TH+.01,.64,.9),new T.MeshBasicMaterial({color:'#ff4d6d',transparent:true,opacity:.75}),{to:hook,p:[-TH/2,-.3,0],cast:false,recv:false});gl.scale.set(1.03,1.03,1);
for(const z of [-.14,.14]){mesh(new T.CylinderGeometry(.065,.065,.2,24),std('#8b95a3',{metalness:.9,roughness:.3}),{to:tape,p:[.62+TH,.12,z]});mesh(new T.SphereGeometry(.105,24,14,0,PI*2,0,PI/2),std('#aab3c0',{metalness:.9,roughness:.25}),{to:tape,p:[.62+TH,.155,z]}).scale.y=.6}
const kase=grp(tape);{const rr=(a,b,r)=>{const s=new T.Shape();s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r*1.6);s.quadraticCurveTo(a,b,a-r*1.6,b);s.lineTo(-a+r*1.6,b);s.quadraticCurveTo(-a,b,-a,b-r*1.6);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s},e=(s,d,m)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:5,curveSegments:20});g.translate(0,0,-d/2);return mesh(g,m,{to:kase})};
 e(rr(1.35,1.3,.45),1.3,std('#e5484d',{roughness:.35}));e(rr(1.42,1.37,.48),.5,std('#1c2230',{roughness:.7}));for(const z of [.74,-.74]){mesh(new T.CylinderGeometry(.85,.85,.06,48),std('#1c2230',{roughness:.5}),{to:kase,r:[PI/2,0,0],p:[0,0,z]});mesh(new T.CylinderGeometry(.62,.62,.09,48),std('#ffd43b',{roughness:.4}),{to:kase,r:[PI/2,0,0],p:[0,0,z]})}}
// Nulllinie, Hammer, Pfeil
const zero=grp(set);mesh(new T.BoxGeometry(.035,2.5,.02),new T.MeshBasicMaterial({color:'#7CFFB2',transparent:true,opacity:.95}),{to:zero,p:[0,.35,.64],cast:false});{const t=tex(256,256,x=>{x.fillStyle='#7CFFB2';x.beginPath();x.arc(128,128,120,0,7);x.fill();x.fillStyle='#0c1f40';x.font='900 180px Inter';x.textAlign='center';x.textBaseline='middle';x.fillText('0',128,138)});mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:t,transparent:true}),{to:zero,p:[0,1.85,.65],cast:false,recv:false})}
const ham=grp(set);{const m=std('#4a5364',{metalness:.85,roughness:.3});mesh(new T.CylinderGeometry(.34,.34,.9,36),m,{to:ham,p:[0,.1,0]});mesh(new T.CylinderGeometry(.4,.4,.22,36),steel,{to:ham,p:[0,-.42,0]});mesh(new T.BoxGeometry(.34,.5,1.1),m,{to:ham,p:[0,.62,0]});mesh(new T.CapsuleGeometry(.16,3.4,10,24),std('#d98a3d',{roughness:.5}),{to:ham,r:[0,0,PI/2],p:[2,.62,0]});mesh(new T.CapsuleGeometry(.2,1.2,10,24),std('#1c2230',{roughness:.8}),{to:ham,r:[0,0,PI/2],p:[3.3,.62,0]})}
const ar=arrow('#7CFFB2',set);ar.scale.setScalar(2.2);
const Wy=why(set);
// o: mode board|wall|free, h 0=ausgezogen … 1=hineingeschoben
const B=(t,o={})=>{const wall=o.mode==='wall';board.visible=!wall&&o.mode!=='free';low.visible=!board.visible;wl.visible=wall;tape.position.set(o.x||0,1.03,0);tape.rotation.set(0,0,0);hook.position.x=TH*(o.h||0);kase.position.set(o.kx||6.6,1.33-.0,0);gl.visible=!!o.gl;if(o.gl)gl.material.opacity=.55+.3*Math.sin(t*9);zero.visible=!!o.zero;zero.children[1].position.x=wall?.36:0;ham.visible=!!o.ham;ar.visible=!!o.ar;
 if(o.ham){ham.position.set(.35,o.ham[0],0);ham.rotation.z=o.ham[1]||0}if(o.ar){ar.position.set(...o.ar[0]);ar.rotation.set(0,o.ar[1],0)}Wy.root.visible=!!o.w;if(o.w)Wy.pose(t,o.w)};
const wig=t=>.5+.5*Math.sin(t*15);const X=(a,o)=>shot(a-.08,o);
const hop=(t,t0,h=.7)=>{const u=p(t,t0,.42);return {hop:h*4*u*(1-u),sq:u<=0||u>=1?0:.12*Math.sin(u*PI)-.18*(u<.15?1-u/.15:0)}};
// --- Einstellungen ---
shot(0,{show:[set],cam:[[-1.3,2.9,8.6],[-.15,1.75,0],[-.8,2.5,7.4],[-.2,1.65,0]],f:t=>{const k=io(p(t,.15,1));B(t,{h:wig(t),ham:[lerp(3.3,2.6,k)+.1*Math.sin(t*5),.22-.12*k],w:{x:-.82,z:-.25,s:.34,ry:.35,lx:.9,ly:-.2,wide:.6}})},title:[['It is *loose*',w('loose')-.1]]});
X(w('please'),{show:[set],cam:[[-.7,2.1,6.8],[-.25,1.65,0],[-.5,1.9,6],[-.25,1.6,0]],hit:[w('not')],f:t=>{const k=p(t,w('do')-.1,.25),u=out(p(t,w('not'),.5));B(t,{h:0,ham:[lerp(2.6,1.95,inb(k))+1.9*u,.1+.5*u],w:{x:-.82,z:-.25,s:.34,ry:.3,lx:.7,ly:.5,wide:1,...hop(t,w('not')-.05,.9)}})},title:[["*Don't* fix it",w('not')-.1]]});
X(w('it',2),{show:[set],cam:[[-1.7,2.4,3.1],[.25,1.05,0],[-.9,2.2,2.5],[.25,1,0]],f:t=>B(t,{h:wig(t)})});
X(w('it',3),{show:[set],cam:[[-.2,1.7,4.6],[-.7,1.75,.4],[-.3,1.8,3.8],[-.75,1.8,.4]],f:t=>B(t,{h:wig(t),w:{x:-.85,z:.5,s:.36,ry:.35,lx:.7,ly:-.7,lid:1,tilt:-.1}})});
X(w('it',4),{show:[set],cam:[[1.9,2.6,3],[.3,1.05,0],[1.1,1.9,2.4],[.2,1,0]],f:t=>B(t,{h:wig(t*1.2)}),title:[['*Broken?*',w('broken')-.1]]});
X(w('so'),{show:[set],cam:[[1.2,3.4,14],[2.65,2,0],[2.3,3,13],[2.65,1.95,0]],f:t=>B(t,{h:wig(t),kx:3.3,w:{x:1.45,y:1.12,z:0,s:.4,ry:.15,lx:.8*Math.sin(t*2.6),ly:-.1,tilt:.12*Math.sin(t*2.6),...hop(t,w('moves')-.1,.6)}})});
X(w('look'),{show:[set],cam:[[-3.2,1.8,4.4],[0,1,0],[-2.1,1.25,2.3],[-.05,.85,0]],ease:[0,1],f:t=>B(t,{h:0}),title:[['The *hook*',w('hook')-.1]]});
X(w('it',5),{show:[set],cam:[[-2.9,.9,1.4],[-.1,.8,0],[-2.1,1.1,2],[-.05,.8,0]],f:t=>B(t,{h:0})});
X(w('and'),{show:[set],cam:[[-.9,1.1,4],[-.1,.9,0],[-.2,1,3.1],[-.05,.85,0]],f:t=>B(t,{h:0,gl:t>w('thickness')-.15}),title:[['*Thickness*',w('thickness')-.1]]});
X(w('that',2),{show:[set],cam:[[-.5,1.8,6.4],[-.35,1.35,0],[-.4,1.7,5.6],[-.35,1.35,0]],f:t=>B(t,{h:0,gl:1,w:{x:-.82,z:-.25,s:.34,ry:.35,lx:.5,ly:-.8,wide:.5+.5*p(t,w('ruin'),.2),...hop(t,w('ruin')-.05,.35)}})});
X(w('every'),{show:[set],cam:[[1.4,4.4,4.6],[2.3,1,0],[2.6,4.2,4.2],[3.2,1,0]],f:t=>{const k=back(p(t,w('single')-.1,.3));B(t,{h:0,x:-TH*1.3*k})},title:[['All *wrong*',w('measurement')-.1]]});
X(w('so',2),{show:[set],cam:[[-2.4,2.6,5.4],[.3,1.2,0],[-1.5,1.9,4],[.1,1,0]],f:t=>{const k=io(p(t,w('hook',2)-.1,.6));B(t,{h:.5,x:0});tape.position.y=1.03+1.3*(1-k);tape.rotation.z=.16*(1-k)}});
X(w('pull')-.1,{show:[set],cam:[[-.6,1.9,6.6],[.45,1.35,0],[-.1,1.8,6.2],[.45,1.3,0]],f:t=>B(t,{h:.5*(1-io(p(t,w('pull')+.1,.35))),ar:[[1.0+.2*Math.sin(t*7),1.75,.2],-PI/2]}),title:[['*Pull*',w('pull')-.05]]});
X(w('the',3),{show:[set],cam:[[-.7,1.25,3.3],[0,.95,0],[-.3,1.15,2.5],[0,.9,0]],hit:[w('out')+.02],f:t=>B(t,{h:1-back(p(t,w('slides'),.4))}),title:[['It slides *out*',w('slides')]]});
X(w('by'),{show:[set],cam:[[-.4,1.15,3.6],[-.05,.95,0],[-.1,1.05,3],[-.05,.9,0]],f:t=>B(t,{h:0,gl:1,zero:t>w('thickness',3)-.1}),title:[['Its own *thickness*',w('own')-.1]]});
X(w('now'),{show:[set],cam:[[-.9,2.1,7.6],[-.25,1.55,0],[-.5,1.9,6.8],[-.25,1.5,0]],f:t=>B(t,{h:0,gl:1,zero:1,w:{x:-.82,z:-.25,s:.36,ry:.4,lx:.9,ly:-.3,...hop(t,w('count')-.05,.5)}}),title:[['Metal does *not* count',w('not',2)-.1]]});
X(w('then'),{show:[set],cam:[[3.4,3,7.2],[1.1,1.5,0],[2.5,2.3,5.4],[.7,1.3,0]],hit:[w('wall')-.1],f:t=>{const k=io(p(t,w('push')-.1,.75));B(t,{mode:'wall',h:.0+1*p(t,w('wall')-.12,.1),x:1.5*(1-k),ar:[[1.05+.5*(1-k),1.75,.2],PI/2]})},title:[['*Push*',w('push')-.1]]});
X(w('this'),{show:[set],cam:[[.9,1.5,3.6],[.25,1,0],[.5,1.3,2.9],[.2,.95,0]],hit:[w('in')],f:t=>{const k=io(p(t,w('slides',2),.4));B(t,{mode:'wall',h:k,x:TH*(1-k)})},title:[['It slides *in*',w('slides',2)]]});
X(w('and',3),{show:[set],cam:[[1.5,2.4,8.6],[.75,1.75,0],[1.1,2.1,7.8],[.7,1.7,0]],f:t=>B(t,{mode:'wall',h:1,gl:1,zero:1,w:{x:1.45,y:1.05,z:-.4,s:.32,ry:-.35,lx:-.9,ly:-.6,...hop(t,w('does',2)-.05,.5)}}),title:[['Now it *does*',w('does',2)-.1]]});
X(w('pull',2),{show:[set],cam:[[-.5,1.3,3.9],[.05,1.1,0],[-.3,1.25,3.5],[.05,1.1,0]],f:t=>B(t,{h:0,zero:1}),title:[['*Pull*',w('pull',2)-.1]]});
X(w('push',2)-.1,{show:[set],cam:[[.7,1.3,3.9],[.1,1.1,0],[.5,1.25,3.5],[.1,1.1,0]],f:t=>B(t,{mode:'wall',h:1,zero:1}),title:[['*Push*',w('push',2)-.1]]});
X(w('zero'),{show:[set],cam:[[-.9,2,7.6],[-.25,1.55,0],[-.5,1.8,6.7],[-.25,1.5,0]],f:t=>B(t,{h:0,zero:1,w:{x:-.82,z:-.25,s:.36,ry:.4,lx:.8,ly:-.1,...hop(t,w('right')-.1,.35)}}),title:[['Zero stays *right*',w('always')-.1]]});
X(w('so',3),{show:[set],cam:[[-1.2,2.5,3.4],[.3,1.05,0],[-.6,2.3,2.8],[.3,1,0]],f:t=>B(t,{h:wig(t)}),title:[['Not the *mistake*',w('not',3)-.1]]});
X(w('the',10),{show:[set],cam:[[-.3,2,6.4],[-.3,1.5,0],[-.4,1.8,5.5],[-.35,1.5,0]],f:t=>B(t,{h:wig(t),w:{x:-.82,z:-.25,s:.38,ry:.3,lx:.3,ly:0,wide:.4,...hop(t,w('fixes')-.05,.9)}}),title:[['It *fixes* it',w('fixes')-.1]]});
X(w('send'),{show:[set],cam:[[-.9,2.6,8],[-.2,1.7,0],[-1.2,2.8,8.5],[-.15,1.75,0]],f:t=>{const k=p(t,w('hammered')-.25,.25),b=t>w('hammered')?Math.abs(Math.sin((t-w('hammered'))*9))*Math.exp(-(t-w('hammered'))*2.2):0;B(t,{h:0,ham:[lerp(3.1,1.72,inb(k))+1.2*b,.15*b+.1*(1-k)],w:{x:-.82,z:-.25,s:.34,ry:.35,lx:.9,ly:-.2,wide:t>w('hammered')?1:0,...hop(t,w('hammered')-.02,.9)}})},hit:[w('hammered')],title:[['Too *late* for them',w('hammered')]]});
function inb(k){return k*k*k}
// --- Ton (Plan: TON.md) ---
[['schwung',.35,.3],['wackel',.55,.5],['wackel',1.05,.45],['blip',w('loose'),.3],['schwung',w('do')+.05,.5],['hop',w('not'),.45],
['wackel',w('wiggles')+.05,.6],['wackel',w('wiggles')+.5,.5],['blip',w('cheap'),.25],['ping',w('broken')+.1,.35],['schwung',w('so')+.1,.22],['hop',w('moves'),.4],
['schwung',w('look')+.1,.25],['ping',w('hook'),.3],['klick',w('thickness'),.45],['hop',w('ruin'),.3],['holz',w('measurement'),.6],
['holz',w('over')+.2,.9],['zug',w('pull')+.25,.6],['slide',w('slides')+.15,.5],['klick',w('out')+.05,.7],['ding',w('thickness',3)+.1,.25],['blip',w('count'),.3],
['slide',w('push')+.1,.45],['wand',w('wall')-.08,.65],['slide',w('slides',2)+.12,.5],['klick',w('in')+.05,.7],['hop',w('does',2),.35],
['klick',w('pull',2),.6],['wand',w('push',2),.35],['ding',w('right'),.35],['wackel',w('wiggle'),.5],['wackel',w('wiggle',2),.5],['hop',w('fixes'),.4],['ding',w('fixes')+.3,.3],
['hammer',w('hammered')+.02,1],['hop',w('hammered')+.12,.3],['hammer',w('hammered')+.38,.6]].forEach(a=>fx(...a));
