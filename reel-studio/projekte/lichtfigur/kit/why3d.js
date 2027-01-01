// Baukasten „Weird On Purpose“: echte 3D-Szenen (three.js), alles hängt nur von t ab. Querschnitt = halbe Formen mit sichtbarer Schnittfläche.
import * as T from '/three.module.js';
import {RoomEnvironment} from '/RoomEnvironment.js';
export {T};
export const W=1080,H=1920,OFF=.1;
const words=window.WORDS,nk=s=>s.toLowerCase().replace(/[^a-z0-9'-]/g,'');
export const w=(s,n=1)=>{for(const q of words)if(nk(q.w)===s&&!--n)return q.s+OFF;throw new Error('Wort fehlt: '+s)};
export const DUR=words.at(-1).e+OFF+.7;
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,p=(t,a,d)=>cl((t-a)/d);
export const out=k=>1-Math.pow(1-cl(k),4),io=k=>{k=cl(k);return k*k*k*(k*(k*6-15)+10)},back=k=>{k=cl(k)-1;return 1+2.2*k*k*k+1.2*k*k};
export const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const gl=document.createElement('canvas');
export const R=new T.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.74;
export const S=new T.Scene();
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.55;
export const cam=new T.PerspectiveCamera(30,W/H,.05,200);cam.setViewOffset(W,H,0,230,W,H);
export const key=new T.DirectionalLight('#fff1dc',2.6);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.radius=6;key.shadow.bias=-.0006;key.shadow.normalBias=.02;
Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:30});S.add(key,key.target);
export const rim=new T.DirectionalLight('#9fc4ff',1.2);S.add(rim);
export const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,metalness:0,envMapIntensity:.55,...o});
export const glass=(c='#bfe3ff',o=.22,x={})=>new T.MeshPhysicalMaterial({color:c,transparent:true,opacity:o,roughness:.06,metalness:0,clearcoat:1,envMapIntensity:1.3,side:T.DoubleSide,depthWrite:false,...x});
export const mesh=(g,m,o={})=>{const q=new T.Mesh(g,m);q.castShadow=o.cast??true;q.receiveShadow=o.recv??true;if(o.p)q.position.set(...o.p);if(o.r)q.rotation.set(...o.r);if(o.to)o.to.add(q);return q};
export const grp=(to=S)=>{const g=new T.Group();to.add(g);return g};
export const tex=(wd,ht,f)=>{const c=document.createElement('canvas');c.width=wd;c.height=ht;const x=c.getContext('2d');f(x,c);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.ctx=x;return t};
// Hintergrundverlauf als große Kugel
export const sky=(stops)=>{const t=tex(16,1024,x=>{const g=x.createLinearGradient(0,0,0,1024);stops.forEach(([a,c])=>g.addColorStop(a,c));x.fillStyle=g;x.fillRect(0,0,16,1024)});const m=new T.Mesh(new T.SphereGeometry(90,32,32),new T.MeshBasicMaterial({map:t,side:T.BackSide,toneMapped:false,fog:false}));S.add(m);return m};
// Luftteilchen: pos(i,t,v) setzt v; Rückgabe = Größe
export const air=(n,col,r=.05,to=S)=>{const m=new T.InstancedMesh(new T.SphereGeometry(r,14,10),std(col,{roughness:.35,emissive:col,emissiveIntensity:.35}),n);m.castShadow=false;m.frustumCulled=false;to.add(m);const M=new T.Matrix4(),v=V(0,0,0);m.run=(t,f)=>{for(let i=0;i<n;i++){const s=f(i,t,v)??1;M.makeScale(s,s,s);M.setPosition(v);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true};return m};
export const arrow=(col,to=S)=>{const g=grp(to),m=std(col,{emissive:col,emissiveIntensity:.3});mesh(new T.CylinderGeometry(.045,.045,.42,20),m,{to:g,r:[-Math.PI/2,0,0],p:[0,0,.21]});mesh(new T.ConeGeometry(.13,.26,28),m,{to:g,r:[-Math.PI/2,0,0],p:[0,0,-.12]});return g};
// Einstellungen: shot(start, {cam:[[pos],[ziel],[pos2],[ziel2]], fov, show:[gruppen], f(t,lokal,k), title:[[text,zeit]…]})
export const SH=[],ALL=[];export const shot=(a,o)=>SH.push({a,...o});
export const SFX=[];export const fx=(n,t,v=.5,d)=>SFX.push([n,+t.toFixed(3),v,...(d?[d]:[])]);
// ---------- 2D-Ebene ----------
const o2=document.getElementById('c'),c=o2.getContext('2d');let ACC='#FFB23E';export const accent=x=>ACC=x;
const title=(s,t,t0,y=330)=>{const size=s.length>17?84:100;c.font=`900 ${size}px "Inter Display"`;c.textBaseline='middle';c.textAlign='left';c.letterSpacing='-2px';const ws=s.split(' '),sp=size*.25,L=[];let cur=[];
  for(const q of ws){const t2=[...cur,q];if(cur.length&&c.measureText(t2.join(' ').replace(/\*/g,'')).width>900){L.push(cur);cur=[q]}else cur=t2}L.push(cur);let n=0;
  L.forEach((l,j)=>{const wd=l.map(q=>c.measureText(q.replace(/\*/g,'')).width),tot=wd.reduce((a,b)=>a+b+sp,-sp);let x=540-tot/2;l.forEach((q,i)=>{const k=out(p(t,t0+n++*.07,.38));if(k>0){c.save();c.globalAlpha=k;if(k<.98)c.filter=`blur(${(10*(1-k)).toFixed(1)}px)`;c.shadowColor='rgba(8,14,30,.55)';c.shadowBlur=26;c.shadowOffsetY=5;c.fillStyle=q.includes('*')?ACC:'#fff';c.fillText(q.replace(/\*/g,''),x,y+j*size*1.06+34*(1-k));c.restore()}x+=wd[i]+sp})});c.letterSpacing='0px'};
const GROSS=!!window.GROSS;// große Untertitel (ab Folge 44): 1–3 Wörter, Stichwort gelb
const CAP=[];{let q=[];words.forEach((x,i)=>{q.push(i);const len=q.reduce((a,j)=>a+words[j].w.length+1,0),nx=words[i+1],mx=GROSS?14:23;if(/[.?!]$/.test(x.w)||/,$/.test(x.w)&&(GROSS||len>9)||(nx&&(len+nx.w.length>mx||GROSS&&q.length>=3))||!nx){CAP.push(q);q=[]}})}
const caps=t=>{const i=CAP.findIndex((q,k)=>t>=words[q[0]].s+OFF-.05&&t<(CAP[k+1]?Math.min(words[CAP[k+1][0]].s+OFF-.05,words[q.at(-1)].e+OFF+.4):1e9));if(i<0)return;const q=CAP[i],sz=GROSS?100:58,Y=GROSS?1075:1100;c.font=`${GROSS?900:800} ${sz}px "Inter Display"`;c.textBaseline='middle';c.textAlign='left';const sp=GROSS?24:17,wd=q.map(j=>c.measureText(words[j].w).width),tot=wd.reduce((a,b)=>a+b+sp,-sp);
  const pop=GROSS?1+.1*(1-out(p(t,words[q[0]].s+OFF-.05,.18))):1;c.save();c.translate(540,Y);c.scale(pop,pop);let x=-tot/2;q.forEach((j,k)=>{const on=t>=words[j].s+OFF-.05,now=on&&(k===q.length-1||t<words[q[k+1]].s+OFF-.05);c.lineWidth=GROSS?22:13;c.lineJoin='round';c.strokeStyle='rgba(10,16,32,.9)';c.strokeText(words[j].w,x,0);c.fillStyle=GROSS?(now?ACC:'#fff'):on?'#fff':'#9fb0c8';c.fillText(words[j].w,x,0);x+=wd[k]+sp});c.restore()};
const vig=document.createElement('canvas');vig.width=W;vig.height=H;{const x=vig.getContext('2d'),g=x.createRadialGradient(540,760,420,540,900,1250);g.addColorStop(0,'rgba(5,10,25,0)');g.addColorStop(1,'rgba(5,10,40,.42)');x.fillStyle=g;x.fillRect(0,0,W,H);const h=x.createLinearGradient(0,0,0,620);h.addColorStop(0,'rgba(8,20,60,.42)');h.addColorStop(1,'rgba(8,14,32,0)');x.fillStyle=h;x.fillRect(0,0,W,620)}
const mix=(a,b,k)=>V(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
export const frame=(t)=>{let i=SH.length-1;while(i&&t<SH[i].a)i--;const s=SH[i],b=SH[i+1]?.a??DUR,l=t-s.a,k=l/(b-s.a);
  ALL.forEach(g=>g.visible=s.show.includes(g));const[p0,t0,p1,t1]=s.cam,d=s.ease?io(p(t,s.a+(s.ease[0]),s.ease[1])):k;
  // erst schnell, dann langsam weiter: kurzer Anschub nach jedem Schnitt
  const kk=s.ease?d*.9+k*.1:k*.75+.25*out(p(l,0,.6));cam.position.copy(mix(p0,p1??p0,kk));const q=mix(t0,t1??t0,kk);cam.position.x+=.012*Math.sin(t*.9);cam.position.y+=.01*Math.sin(t*1.3);
  (s.hit||[]).forEach(h=>{const u=t-h;if(u>=0&&u<.22)cam.position.y+=Math.sin(u*80)*.02*(1-u/.22)});cam.fov=s.fov||30;cam.updateProjectionMatrix();cam.lookAt(q);
  const L=s.key||[3,5,6];key.position.set(q.x+L[0],q.y+L[1],q.z+L[2]);key.target.position.copy(q);rim.position.set(q.x-4,q.y+2,q.z-5);
  s.f?.(t,l,k);R.render(S,cam);c.globalAlpha=1;c.drawImage(gl,0,0);c.drawImage(vig,0,0);
  const ti=(s.title||[]).filter(x=>t>=x[1]).at(-1);if(ti)title(ti[0],t,ti[1]);caps(t)};
window.frameAt=(t,q=.93)=>{frame(t);return o2.toDataURL('image/jpeg',q).slice(23)};
