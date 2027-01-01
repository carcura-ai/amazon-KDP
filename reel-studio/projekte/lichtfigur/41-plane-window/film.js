// Loch im Flugzeugfenster. Quellen: BESCHREIBUNG.md. Abstände zwischen den Scheiben zum Zeigen auseinandergezogen, Loch vergrößert.
import {T,S,w,p,cl,lerp,out,io,back,rnd,V,std,glass,mesh,grp,tex,sky,air,arrow,shot,ALL,fx,accent,DUR,SH,key} from '/why3d.js';
accent('#FFC247');
sky([[0,'#0f3f96'],[.40,'#1f6fd0'],[.47,'#5fb0ee'],[.5,'#ffd59a'],[.525,'#ff9f6b'],[.6,'#5a7fc0'],[1,'#23457f']]);
const HY=-1.02,HR=.06,WW=2,WH=2.8;
const rr=(s,w_,h,r,cw)=>{const x=-w_/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w_-r,y);s.quadraticCurveTo(x+w_,y,x+w_,y+r);s.lineTo(x+w_,y+h-r);s.quadraticCurveTo(x+w_,y+h,x+w_-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const half=(s,w_,h,r)=>{const x=-w_/2,y=-h/2;s.lineTo(0,h/2);s.lineTo(x+r,h/2);s.quadraticCurveTo(x,h/2,x,h/2-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.lineTo(0,y);return s};
const ex=(s,d,b=.015)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:40});g.translate(0,0,-d/2);return g};
const circ=(r,y)=>{const q=new T.Path();q.absarc(0,y,r,0,Math.PI*2,true);return q};
// --- ganze Ansicht ---
const full=grp(),cut=grp();ALL.push(full,cut);
const cream=std('#e9e2d6',{roughness:.62}),creamIn=std('#d8cfc0',{roughness:.6});
{const s=rr(new T.Shape(),11,14,.1);s.holes.push(rr(new T.Path(),WW+.16,WH+.16,.9));mesh(ex(s,.16,.05),[cream,creamIn],{to:full,p:[0,0,.55]});
 const r1=rr(new T.Shape(),WW+.62,WH+.62,1.08);r1.holes.push(rr(new T.Path(),WW+.12,WH+.12,.88));mesh(ex(r1,.1,.06),std('#f4eee4',{roughness:.45}),{to:full,p:[0,0,.68]});
 const t=rr(new T.Shape(),WW+.5,WH+.5,1);t.holes.push(rr(new T.Path(),WW,WH,.85));mesh(ex(t,.75,.01),std('#c9c3b8'),{to:full,p:[0,0,.12]});
 for(const x of [-3.6,3.6]){const q=r1.clone();mesh(ex(q,.1,.06),std('#f4eee4'),{to:full,p:[x,0,.68]});mesh(new T.PlaneGeometry(WW+.2,WH+.2),std('#a9cfe8',{emissive:'#9cc8e6',emissiveIntensity:.5}),{to:full,p:[x,0,.64],cast:false})}}
const pane=(hole,o)=>{const s=rr(new T.Shape(),WW,WH,.85);if(hole)s.holes.push(circ(HR,HY));return mesh(ex(s,.05,.008),glass('#cfeaff',o),{cast:false})};
const fMid=pane(1,.13);full.add(fMid);
const ring=mesh(new T.TorusGeometry(HR,.011,14,48),std('#ffffff',{roughness:.15,emissive:'#ffffff',emissiveIntensity:.25}),{to:full,p:[0,HY,.03]});
const halo=mesh(new T.TorusGeometry(1,.035,12,64),new T.MeshBasicMaterial({color:'#FFC247',transparent:true}),{to:full,p:[0,HY,.06],cast:false});
// Reifkristalle um das Loch
const frost=tex(512,512,x=>{for(let i=0;i<900;i++){const a=rnd(i)*6.283,r=40+Math.pow(rnd(i+5e3),1.7)*210,L=5+rnd(i+9e3)*22;x.strokeStyle=`rgba(255,255,255,${.55*(1-r/255)})`;x.lineWidth=1.4;x.beginPath();x.moveTo(256+Math.cos(a)*r,256+Math.sin(a)*r);const b=a+(rnd(i+77)-.5)*1.6;x.lineTo(256+Math.cos(a)*r+Math.cos(b)*L,256+Math.sin(a)*r+Math.sin(b)*L);x.stroke()}});
mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:frost,transparent:true,depthWrite:false}),{to:full,p:[0,HY,.045],cast:false,recv:false});
// Beschlag
const fogT=tex(256,358,()=>{});const fog=mesh(new T.PlaneGeometry(WW,WH),new T.MeshBasicMaterial({map:fogT,transparent:true,depthWrite:false}),{to:full,p:[0,0,.035],cast:false,recv:false});
const fogDraw=k=>{const x=fogT.ctx;x.globalCompositeOperation='source-over';x.clearRect(0,0,256,358);x.fillStyle='rgba(236,242,248,.88)';x.fillRect(0,0,256,358);x.globalCompositeOperation='destination-out';const r=k*420,g=x.createRadialGradient(128,179-HY*128,r*.55,128,179-HY*128,Math.max(1,r));g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;if(k>0)x.fillRect(0,0,256,358);fogT.needsUpdate=true};
// Wolken, Tragfläche
const puff=tex(256,256,x=>{for(let i=0;i<60;i++){const a=rnd(i)*6.28,r=rnd(i+50)*70,q=x.createRadialGradient(128+Math.cos(a)*r,138+Math.sin(a)*r*.5,0,128+Math.cos(a)*r,138+Math.sin(a)*r*.5,48);q.addColorStop(0,'rgba(255,248,240,.2)');q.addColorStop(1,'rgba(255,248,240,0)');x.fillStyle=q;x.fillRect(0,0,256,256)}});
const clouds=[];for(let i=0;i<46;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false,opacity:.95}));const d=16+rnd(i)*50;m.userData={x:rnd(i+20)*90-45,y:-3.2-d*.1-rnd(i+40)*2,z:-d};m.scale.set(13+rnd(i+60)*9,5.5+rnd(i+80)*3,1);S.add(m);clouds.push(m)}
const wing=grp();{const s=new T.Shape();s.moveTo(-7,0);s.lineTo(4.4,-5.2);s.lineTo(5.3,-5.2);s.lineTo(1.2,0);s.lineTo(-7,0);const m=mesh(ex(s,.14,.05),std('#dfe5ec',{roughness:.35,metalness:.25}),{to:wing,cast:false,recv:false});m.rotation.x=-Math.PI/2;m.scale.y=-1;const t=mesh(new T.BoxGeometry(.9,1.1,.07),std('#e8742c'),{to:wing,p:[4.95,.5,-5.25],cast:false});t.rotation.x=-.25;wing.position.set(-1.2,-2.6,-9)}
// Bohrer
const drill=grp(full);{const st=std('#c9d0d8',{metalness:.9,roughness:.25,envMapIntensity:1.2});mesh(new T.CylinderGeometry(.045,.045,1.5,24),st,{to:drill,r:[Math.PI/2,0,0],p:[0,0,.85]});mesh(new T.ConeGeometry(.055,.1,24),st,{to:drill,r:[-Math.PI/2,0,0],p:[0,0,.05]});
 for(const q of [0,Math.PI]){const c=new (class extends T.Curve{getPoint(u){return V(Math.cos(u*26+q)*.047,Math.sin(u*26+q)*.047,.08+u*1.2)}})();mesh(new T.TubeGeometry(c,160,.014,8),std('#8d97a3',{metalness:.9,roughness:.3}),{to:drill})}mesh(new T.CylinderGeometry(.17,.13,.5,32),std('#2b3340',{roughness:.4}),{to:drill,r:[Math.PI/2,0,0],p:[0,0,1.75]})}
// --- Querschnitt: linke Hälfte, Schnittfläche bei x=0 ---
const cPane=(hole,o,edge)=>{const s=new T.Shape();s.moveTo(0,-WH/2);if(hole){s.lineTo(0,HY-HR);s.absarc(0,HY,HR,-Math.PI/2,Math.PI/2,true)}half(s,WW,WH,.85);const g=new T.ExtrudeGeometry(s,{depth:.11,bevelEnabled:false,curveSegments:30});g.translate(0,0,-.055);return mesh(g,[glass('#cfeaff',o),glass(edge,.95,{roughness:.25,emissive:edge,emissiveIntensity:.12,depthWrite:true})],{to:cut,cast:false})};
const A=cPane(0,.3,'#6fb7ff'),B=cPane(1,.3,'#ffc247'),C=cPane(0,.16,'#e8e2d6');
const cw=(w1,h1,d,z,m1,m2)=>{const s=new T.Shape();s.moveTo(0,WH/2+.02);s.lineTo(0,h1/2);s.lineTo(-w1/2,h1/2);s.lineTo(-w1/2,-h1/2);s.lineTo(0,-h1/2);s.lineTo(0,-WH/2-.02);const x=-WW/2-.02,r=.86,y=-WH/2-.02;s.lineTo(x+r,y);s.quadraticCurveTo(x,y,x,y+r);s.lineTo(x,-y-r);s.quadraticCurveTo(x,-y,x+r,-y);s.lineTo(0,-y);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:30});g.translate(0,0,-d/2);return mesh(g,[m1,m2],{to:cut,p:[0,0,z]})};
const skin=cw(9,8,.16,-1.25,std('#eef2f6',{roughness:.3,metalness:.2}),std('#b9c4d0',{metalness:.5,roughness:.35})),lin=cw(9,8,.16,1.2,cream,std('#cdbfa8'));
const cab=air(150,'#ff9a3c',.055,cut),gap=air(46,'#ff9a3c',.055,cut),thin=air(16,'#8fd0ff',.05,cut),str=air(60,'#ffb74a',.05,cut),ars=[0,1,2,3].map(()=>arrow('#ff7a2e',cut));
const finger=grp(cut);{const m=std('#f6f3ee',{roughness:.7}),cap=(r,l,pp,rr)=>mesh(new T.CapsuleGeometry(r,l,12,28),m,{to:finger,p:pp,r:rr});
 cap(.115,.62,[0,.1,.42],[Math.PI/2,0,0]);const pm=mesh(new T.SphereGeometry(.36,36,28),m,{to:finger,p:[0,-.1,1.08]});pm.scale.set(.62,.95,1.05);
 for(let i=0;i<3;i++)cap(.105,.26,[0,-.1-i*.17,.78+i*.05],[Math.PI/2,0,0]);cap(.1,.3,[.2,.02,.82],[Math.PI/2-.5,.25,0]);
 mesh(new T.CylinderGeometry(.25,.25,.16,36),std('#FFC247'),{to:finger,r:[Math.PI/2,0,0],p:[0,-.1,1.42]});mesh(new T.CylinderGeometry(.3,.36,1.3,36),std('#2456b0',{roughness:.85}),{to:finger,r:[Math.PI/2,0,0],p:[0,-.1,2.1]})}
const SP={a:-.95,b:0,c:.95};
const jit=(i,t,v,x0,x1,y0,y1,z0,z1)=>{const f=(a,q)=>{const u=(rnd(i*3+a)+t*(.10+.09*rnd(i+a*9)))%2;return lerp(q[0],q[1],u<1?u:2-u)};v.set(f(1,[x0,x1]),f(2,[y0,y1]),f(3,[z0,z1]))};
const base=(t,o={})=>{const m=o.sp??1;A.position.z=SP.a*m;B.position.z=SP.b*m;C.position.z=SP.c*m+(o.c||0);skin.visible=lin.visible=o.wall??true;finger.visible=false;cab.visible=!!o.cab;gap.visible=!!o.gap;thin.visible=!!o.thin;str.visible=!!o.str;ars.forEach(a=>a.visible=!!o.ar);
 if(o.cab)cab.run(t,(i,t,v)=>{jit(i,t,v,-.85,-.04,-1.25,1.25,.14,.82)});if(o.gap)gap.run(t,(i,t,v)=>{jit(i,t,v,-.85,-.04,-1.25,1.25,-.8,-.14);return cl((o.gap-i/46)*6)});
 if(o.thin)thin.run(t,(i,t,v)=>{jit(i,t,v,-1.6,-.05,-1.6,1.6,-3.4,-1.5)});
 if(o.str)str.run(t,(i,t,v)=>{const u=(t*.42+i/60)%1,y=rnd(i)*1.5-.5,x=-.05-rnd(i+9)*.55,a=io(cl(u/.5)),b=io(cl((u-.5)/.5)),q=(rnd(i+3)-.5)*.05;u<.5?v.set(lerp(x,-.02+q*.3,a),lerp(y-.3,HY+q,a),lerp(.8,0,u*2)):v.set(lerp(-.02+q*.3,x,b),lerp(HY+q,y-.3,b),lerp(0,-.82,u*2-1));return .85});
 if(o.ar)ars.forEach((a,i)=>{const s=(t*1.1+i*.13)%1;a.position.set(-.3-.1*(i%2),.95-i*.62,-.42+.16*(1-s));a.scale.setScalar(.95*o.ar)})};
const amb=(t)=>{clouds.forEach(m=>{const u=m.userData;let x=u.x+t*1.5*(16/-u.z+.3);x=((x+45)%90+90)%90-45;m.position.set(x,u.y,u.z)})};
const F=(f)=>(t,l,k)=>{amb(t);drill.visible=false;halo.visible=false;fog.visible=false;wing.visible=full.visible;f?.(t,l,k)};
const hal=(t,t0)=>{const u=((t-t0)%1.3)/1.3;halo.visible=t>=t0;halo.scale.setScalar(HR*(1.5+2.2*out(u)));halo.material.opacity=1-u};
// --- Einstellungen ---
const X=(a,o)=>shot(a-.08,o);
shot(0,{show:[full],cam:[[.9,.0,7.6],[0,-.45,0],[.15,-.6,3.9],[0,-.95,0]],f:F(t=>hal(t,w('hole'))),title:[['Why the *hole?*',.05]]});
X(w('and'),{show:[full],cam:[[.9,-.7,2.3],[0,HY,0],[-.35,-.85,1.35],[0,HY,0]],f:F(t=>hal(t,w('purpose')-.1)),title:[['It is there *on purpose*',w('on')]]});fx('pop',w('hole'));fx('impact',w('purpose'),.5);
X(w('it',2),{show:[full],cam:[[.1,-.2,4.2],[0,-.6,0],[-.25,-.9,1.05],[0,HY+.02,0]],ease:[0,1.3],f:F(t=>hal(t,w('bottom')-.2)),title:[['*Tiny*',w('tiny')]]});fx('whoosh',w('it',2),.45);
X(w('so'),{show:[full],cam:[[1.9,-.35,3],[0,HY+.05,.4],[1.35,-.6,2.4],[0,HY+.05,.3]],f:F((t)=>{drill.visible=true;const a=w('drill'),z=t<a?lerp(1.5,.28,out(p(t,w('so'),.8))):lerp(.28,.05,io(p(t,a,.35)));drill.position.set(0,HY,z+.01*Math.sin(t*70)*(t>a?1:0));drill.rotation.z=-t*26}),title:[['Who would *drill* this?',w('why')]]});fx('whip',w('so'),.5);fx('drillsnd',w('drill')-.1,.3,1.5);
X(w('because'),{show:[cut],cam:[[7.0, 1.35, 6.9], [-0.2, 0, 0], [9.4, 1.07, 5.85], [-0.2, -0.05, 0]],ease:[0,1.5],f:F((t)=>base(t,{sp:lerp(.14,1,back(p(t,w('three')-.25,.6))),wall:true})),title:[['Not *one* window',w('not')],['*Three*',w('three')]]});fx('pop',w('not'));fx('whoosh',w('three')-.25,.5);fx('impact',w('three')+.05,.45);
X(w('the',2),{show:[cut],cam:[[6.75, 1.08, 7.85], [-0.3, 0.1, 1.1], [6.0, 0.7, 6.8], [-0.3, 0.1, 1.1]],f:F((t)=>{base(t,{c:.25*out(p(t,w('one',2)-.1,.4))});finger.visible=true;const q=w('touch'),z=lerp(1.6,.13,io(p(t,q-.5,.5)))+.3*out(p(t,w('keeps'),.5));finger.position.set(-.45,.25,SP.c+.25+.055+z-.13)}),title:[['Just a *cover*',w('cover')-.1]]});fx('click',w('touch'),.5);fx('pop',w('cover'));
X(w('outer')-.15,{show:[cut],cam:[[8.55, 0.9, -5.05], [-0.3, 0, -0.7], [9.75, 0.68, -1.55], [-0.3, 0, -0.5]],f:F(t=>{base(t,{});A.material[1].emissiveIntensity=.12+.9*out(p(t,w('hard')-.1,.3))}),title:[['The outer one does the *work*',w('hard')-.15]]});fx('impact',w('work'),.5);
X(w('up'),{show:[cut],cam:[[10.5, 0.75, -1.9], [-0.3, 0, -1], [10.5, 0.6, 1.4], [-0.3, 0, 0.2]],ease:[w('the',7)-w('up')-.3,1],f:F(t=>{base(t,{cab:1,thin:1})}),title:[['*Thin* air outside',w('outside')-.1],['*Dense* air inside',w('cabin')-.1]]});fx('whoosh',w('the',7)-.2,.4);
X(w('so',2),{show:[cut],cam:[[9.6, 0.6, 0.45], [-0.3, 0, -0.3], [8.55, 0.45, 1.0], [-0.3, 0, -0.5]],hit:[w('out')],f:F(t=>{base(t,{cab:1,gap:1,thin:1,ar:back(p(t,w('pushes')-.1,.35))});A.position.z-=.05*out(p(t,w('out')-.05,.25))+.012*Math.sin(t*14)}),title:[['It *pushes* out',w('pushes')-.1]]});fx('whoosh',w('pushes'),.5);fx('impact',w('out'),.55);
X(w('and',2),{show:[cut],cam:[[6.97, 0.4, 5.05], [-0.15, -0.2, 0.1], [4.08, -0.32, 2.85], [-0.05, -1.02, 0]],ease:[.5,1.5],f:F(t=>{base(t,{});B.material[1].emissiveIntensity=.12+.6*out(p(t,w('middle')-.1,.3))}),title:[['And the *middle* one?',w('middle')-.1]]});fx('pop',w('middle'));fx('ding',w('hole',3),.35);
X(w('the',12),{show:[cut],cam:[[4.06, -0.45, 2.21], [-0.1, -0.9, 0], [4.06, -0.41, 0.15], [-0.1, -0.8, -0.05]],f:F(t=>base(t,{str:1})),title:[['Air slips *through*',w('slip')-.1]]});fx('airsnd',w('hole',4),.35,2.4);
X(w('so',3),{show:[cut],cam:[[9.75, 0.45, 1.05], [-0.3, 0, 0], [8.7, 0.3, 0.0], [-0.3, 0, 0]],f:F(t=>base(t,{cab:.35,str:1,gap:out(p(t,w('so',3)-.3,1.2))*1.25})),title:[['*Same* pressure',w('pressure')-.1]]});fx('ding',w('same'),.4);
X(w('the',16),{show:[cut],cam:[[7.05, 0.65, 4.5], [-0.3, -0.1, 0], [7.5, 0.5, 2.85], [-0.3, -0.1, 0]],f:F(t=>{base(t,{thin:1});const k=out(p(t,w('rest')-.1,.5));A.material[1].emissiveIntensity=.9;B.material[1].emissiveIntensity=lerp(.6,.08,k);A.position.z-=.008*Math.sin(t*16)}),title:[['It gets to *rest*',w('rest')-.15],['The *backup*',w('backup')-.1]]});fx('drop',w('rest'),.4);fx('stamp',w('backup'),.5);
X(w('and',3),{show:[full],cam:[[-.5,-.1,6.2],[0,-.55,0],[0,-.4,5.4],[0,-.6,0]],f:F(t=>{fog.visible=true;fogDraw(io(p(t,w('lets',2),2.3)));hal(t,w('hole',5))}),title:[['A *second* job',w('second')-.1],['No more *fog*',w('view')-.05]]});fx('pop',w('second'));fx('airsnd',w('damp'),.4,2);fx('ding',w('fog'),.35);
X(w('tiny',2)-.25,{show:[full],cam:[[-.3,-.8,1.5],[0,HY,0],[.1,-.6,4.4],[0,-.9,0]],ease:[0,2],f:F(t=>hal(t,w('hole',6))),title:[['This hole *decides*',w('decides')-.1]]});fx('whoosh',w('tiny',2),.4);fx('impact',w('decides'),.45);
X(w('send'),{show:[full],cam:[[-1.8,.1,9.2],[0,-.3,0],[.9,0,7.8],[0,-.45,0]],f:F(t=>hal(t,w('window',6))),title:[['For your *window seat* friend',w('send')]]});fx('pop',w('send'),.5);
