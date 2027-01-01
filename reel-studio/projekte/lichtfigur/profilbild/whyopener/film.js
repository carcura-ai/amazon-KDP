// Profilbild: Fragezeichen mit Glubschaugen, Punkt aufgeschnitten (Schichten sichtbar)
import {R,T,S,V,std,mesh,grp,sky,shot,ALL,key} from '/why3d.js';
R.toneMappingExposure=.9;sky([[0,'#0b5f6b'],[1,'#0b5f6b']]);
const wall=mesh(new T.PlaneGeometry(60,60),std('#0f8f8a',{roughness:.95}),{to:S,p:[0,0,-1.5],cast:false});
const g=grp();ALL.push(g);const Y=std('#ffb41a',{roughness:.28,envMapIntensity:.8});
const pts=[[-1.02,1.0],[-.93,1.62],[-.45,2.02],[.1,2.1],[.72,1.88],[1.05,1.35],[.95,.75],[.5,.28],[.12,-.1],[0,-.62]].map(q=>V(q[0],q[1],0));
const c=new T.CatmullRomCurve3(pts,false,'centripetal');mesh(new T.TubeGeometry(c,160,.46,40),Y,{to:g});for(const q of [pts[0],pts.at(-1)])mesh(new T.SphereGeometry(.46,40,30),Y,{to:g,p:[q.x,q.y,0]});
// Augen
for(const [x,y,r,dx,dy] of [[-.33,2.08,.47,.13,-.13],[.56,1.98,.38,-.1,-.13]]){mesh(new T.SphereGeometry(r,48,36),std('#ffffff',{roughness:.12}),{to:g,p:[x,y,.45]});const d=V(dx,dy,r*.95).normalize().multiplyScalar(r*.72);mesh(new T.SphereGeometry(r*.47,36,28),std('#0c1426',{roughness:.1}),{to:g,p:[x+d.x,y+d.y,.45+d.z],cast:false});mesh(new T.SphereGeometry(r*.1,16,12),new T.MeshBasicMaterial({color:'#fff'}),{to:g,p:[x+d.x+r*.1,y+d.y+r*.2,.45+d.z+r*.42],cast:false})}
// Punkt: Kugel, ein Keil fehlt, Schichten sichtbar
const ball=grp(g);ball.position.set(0,-1.95,.05);const L=[[.68,'#ffb41a'],[.54,'#fff4de'],[.42,'#ff5a4a'],[.27,'#2456d8'],[.13,'#0c1426']];
mesh(new T.SphereGeometry(.72,64,40,0,Math.PI*2,0,Math.PI/2),Y,{to:ball,r:[-Math.PI/2,0,0]});
L.forEach(([r,col],i)=>{const r1=i?r*1.06:.72;mesh(new T.CylinderGeometry(r1,r1,.06,72),std(col,{roughness:.45}),{to:ball,r:[Math.PI/2,0,0],p:[0,0,.0+i*.035]})});ball.rotation.set(-.12,.34,0);ball.scale.setScalar(1.02);
shot(0,{show:[g],cam:[[0,-.02,22.8],[0,-.02,0]],key:[-3,4.5,6],f:t=>{g.rotation.set(0,0,-.06);}});
