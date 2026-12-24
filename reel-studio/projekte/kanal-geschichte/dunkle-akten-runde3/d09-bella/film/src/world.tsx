// Die Welt von Dunkle Akte 09: der Wald bei Hagley mit der hohlen Ulme, der Obelisk auf dem Hügel, eine Gasse mit Kreideschrift,
// der Tisch mit den Fundstücken, die Pinnwand mit den Theorien, das Archivregal mit dem leeren Karton.
// Die Tote wird nie gezeigt; im Stamm nur ein schematischer Schädel im Dunkeln. Materialien nur über tm()/bm() (Cache, keine Hooks in Bedingungen).
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, ELM_TOP, HAND, OP, RP, SP, TABLE_Y, AP, RG, police } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes, Beam } from './lookworld';
const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';
const WARM = '#FFB866';

const BM = new Map<string, THREE.MeshBasicMaterial>();
const bm = (key: string, mk: () => THREE.MeshBasicMaterial) => { let m = BM.get(key); if (!m) { m = mk(); BM.set(key, m); } return m; };
const col = (key: string, c: string) => bm(key, () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
const flat = (key: string, tex: THREE.Texture) => tm(key, tex, { rough: 0.9, noBump: true });

const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r, cast = true }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>
);
const Plane: React.FC<{ p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number }> = ({ p, s, m, r, ro }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} receiveShadow renderOrder={ro ?? 0}><planeGeometry args={s} /></mesh>
);
const Glow: React.FC<{ p: V3; s: number; col: string; o?: number }> = ({ p, s, col: c, o = 0.8 }) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={glowTex()} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
);
const tri = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return s; };


// ---------------------------------------------------------------- Texturen
const earthTex = () => ct('earth8', 512, 512, (g, r) => {
  g.fillStyle = '#4A4430'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,110,60' : '40,34,20'},${r() * 0.35})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 1 + r() * 3); }
});
const plankTex = () => ct('planks8', 512, 512, (g, r) => { g.fillStyle = '#3A2C22'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 42) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(70 * v)},${Math.round(52 * v)})`; g.fillRect(x + 2, 0, 38, 512); } for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 1, 12 + r() * 30); } });
const floorTex = () => ct('floor8', 512, 512, (g, r) => { g.fillStyle = '#3A2A1E'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 46) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(84 * v)},${Math.round(62 * v)},${Math.round(44 * v)})`; g.fillRect(0, y + 2, 512, 42); } for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.14})`; g.fillRect(r() * 512, r() * 512, 14 + r() * 40, 1); } });
const Tree: React.FC<{ p: V3; h: number; seed: number }> = ({ p, h, seed }) => {
  const bark = tm('bark8', null, { color: '#1E1814', rough: 0.95 });
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} material={bark} castShadow><cylinderGeometry args={[0.07, 0.16, h, 7]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => { const a = rnd(seed + i) * 6.28, y = h * (0.4 + rnd(seed + i + 9) * 0.55), l = h * 0.38;
        return <mesh key={i} position={[Math.cos(a) * l * 0.4, y + l * 0.3, Math.sin(a) * l * 0.4]} rotation={[Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]} material={bark}><cylinderGeometry args={[0.015, 0.045, l, 5]} /></mesh>; })}
    </group>
  );
};
const Spruce: React.FC<{ p: V3; h: number; snow: boolean }> = ({ p, h, snow }) => {
  const nd = tm('spruce8', null, { color: '#16241C', rough: 0.95 });
  const sn = tm('sprsnow8', null, { color: '#C8D0DC', rough: 0.9 });
  return (
    <group position={p}>
      {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, h * (0.3 + k * 0.18), 0]} material={nd} castShadow><coneGeometry args={[h * (0.32 - k * 0.065), h * 0.34, 8]} /></mesh>)}
      {snow && [0, 1, 2].map((k) => <mesh key={'s' + k} position={[0, h * (0.36 + k * 0.18), 0]} material={sn}><coneGeometry args={[h * (0.2 - k * 0.05), h * 0.12, 8]} /></mesh>)}
    </group>
  );
};

const CHALK = '"Comic Sans MS", "Segoe Print", "Open Sans", Arial, sans-serif';
const leafTex = () => ct('leaf9', 512, 512, (g, r) => {
  g.fillStyle = '#3E3424'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.28; g.fillStyle = `rgba(${r() > 0.7 ? '110,120,50' : r() > 0.5 ? '120,80,40' : '70,50,30'},${0.4 + r() * 0.5})`; g.beginPath(); g.ellipse(x, y, 4 + r() * 6, 2 + r() * 3, a, 0, 7); g.fill(); }
});
const barkTex = () => ct('bark9', 512, 512, (g, r) => {
  g.fillStyle = '#3A3028'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 512; g.strokeStyle = `rgba(${r() > 0.5 ? '20,16,12' : '90,80,66'},${0.3 + r() * 0.4})`; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < 512; y += 32) g.lineTo(x + Math.sin(y * 0.03 + i) * 8, y); g.stroke(); }
});
const brickTex = () => ct('brick9', 512, 512, (g, r) => {
  g.fillStyle = '#2A2420'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = -((y / 32) % 2) * 32; x < 512; x += 64) { const v = 0.7 + r() * 0.4; g.fillStyle = `rgb(${Math.round(110 * v)},${Math.round(52 * v)},${Math.round(40 * v)})`; g.fillRect(x + 2, y + 2, 60, 28); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
const cobbleTex = () => ct('cobble9', 512, 512, (g, r) => { g.fillStyle = '#1A1A1E'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 28) for (let x = 0; x < 512; x += 28) { const v = 0.6 + r() * 0.5; g.fillStyle = `rgb(${Math.round(60 * v)},${Math.round(60 * v)},${Math.round(66 * v)})`; g.beginPath(); g.roundRect(x + 2 + r() * 3, y + 2 + r() * 3, 22, 22, 6); g.fill(); } });
const grassTex = () => ct('grass9', 512, 512, (g, r) => { g.fillStyle = '#4A5A34'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '120,140,70' : '40,52,28'},${0.4 + r() * 0.4})`; g.lineWidth = 1; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); } });
const stoneTex = () => ct('stone9', 256, 512, (g, r) => { g.fillStyle = '#8A8478'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 40) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, y, 256, 2); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.1})`; g.fillRect(r() * 256, r() * 512, 3, 3); } });
// ein Wort in Kreide: raue, weiße Striche
const chalkTex = (w: string, px0 = 150, paint = false) => ct('chalk9' + w + px0 + (paint ? 'p' : ''), 1024, 256, (g, r) => {
  const px = Math.min(px0, 1250 / w.length);
  g.clearRect(0, 0, 1024, 256); void 0; g.font = `700 ${px}px ${CHALK}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = paint ? 'rgba(240,240,232,0.9)' : 'rgba(235,232,220,0.85)'; g.fillText(w, 512, 130);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (paint ? 900 : 2600); i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; g.fillRect(r() * 1024, r() * 256, 1 + r() * 3, 1 + r() * 2); }
  g.globalCompositeOperation = 'source-over';
});
const stripeTex = () => ct('stripe9', 256, 256, (g) => { g.fillStyle = '#7A6A4A'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = '#4A3A5A'; g.fillRect(0, y, 256, 12); g.fillStyle = '#C8B890'; g.fillRect(0, y + 14, 256, 4); } });
const tagTex = (s: string) => ct('tag9' + s, 256, 128, (g) => { g.fillStyle = '#EDE4CE'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2A1E14'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 122); g.fillStyle = '#2A1E14'; g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillText(s, 128, 88); });
const labelTex = () => ct('label9', 512, 192, (g, r) => { g.fillStyle = '#E8DEC4'; g.fillRect(0, 0, 512, 192); for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.08})`; g.fillRect(r() * 512, r() * 192, 3, 3); } g.fillStyle = '#2A1E14'; g.textAlign = 'center'; g.font = `800 58px ${FONT}`; g.fillText('HAGLEY WOOD', 256, 86); g.font = `700 46px ${FONT}`; g.fillText('1943', 256, 150); });
// die drei Theorien als Karten (eigene, schlichte Zeichnungen)
const cardTex = (k: number) => ct('card9' + k, 512, 640, (g, r) => {
  g.fillStyle = '#EDE4CE'; g.fillRect(0, 0, 512, 640); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.07})`; g.fillRect(r() * 512, r() * 640, 3, 3); }
  g.fillStyle = '#2A1E14'; g.strokeStyle = '#2A1E14'; g.lineWidth = 14; g.lineCap = 'round';
  if (k === 0) { g.beginPath(); g.moveTo(256, 90); g.lineTo(360, 330); g.lineTo(152, 330); g.closePath(); g.fill(); g.beginPath(); g.ellipse(256, 340, 170, 34, 0, 0, 7); g.fill(); }
  if (k === 1) { g.beginPath(); g.arc(256, 230, 140, Math.PI, 0); g.closePath(); g.fill(); for (const x of [140, 256, 372]) { g.beginPath(); g.moveTo(x, 236); g.lineTo(256, 400); g.stroke(); } g.fillRect(226, 390, 60, 50); }
  if (k === 2) { g.fillStyle = '#9A1E14'; g.beginPath(); g.moveTo(256, 400); g.bezierCurveTo(60, 270, 120, 90, 256, 190); g.bezierCurveTo(392, 90, 452, 270, 256, 400); g.fill(); }
  g.fillStyle = '#2A1E14'; g.textAlign = 'center'; g.font = `800 64px ${FONT}`; g.fillText(['HEXEN?', 'SPIONE?', 'LIEBHABER?'][k], 256, 560);
});
const darkWood = () => tm('dwood9', null, { color: '#3A2A1E', rough: 0.8 });

// ---------------------------------------------------------------- Bausteine
// die hohle Ulme: offener Stamm mit dunklem Inneren, vier dicke Äste, wenige frische Blätter
const Elm: React.FC<{ skull: boolean; t: number }> = ({ skull, t }) => {
  const bark = tm('elmbark9', barkTex(), { rough: 0.95, rep: [2, 1], side: THREE.DoubleSide });
  const inner = tm('elmin9', null, { color: '#0C0A08', rough: 1, side: THREE.BackSide });
  const leaf = tm('elmleaf9', null, { color: '#6A7A3A', rough: 0.9 });
  const bone = tm('bone9', null, { color: '#C8BEA4', rough: 0.7 });
  const hole = col('hole9', '#020202');
  return (
    <group>
      <mesh position={[0, ELM_TOP / 2, 0]} material={bark} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.78, ELM_TOP, 18, 1, true]} /></mesh>
      <mesh position={[0, ELM_TOP / 2, 0]} material={inner}><cylinderGeometry args={[0.44, 0.7, ELM_TOP, 18, 1, true]} /></mesh>
      <mesh position={[0, ELM_TOP, 0]} rotation={[Math.PI / 2, 0, 0]} material={bark}><torusGeometry args={[0.47, 0.06, 6, 18]} /></mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={hole}><circleGeometry args={[0.7, 18]} /></mesh>
      {[0.5, 2.1, 3.6, 5.0].map((a, i) => { const tilt = 0.45 + rnd(i) * 0.25, l = 3.2 + rnd(i + 3) * 1.2;
        return <group key={i} position={[Math.cos(a) * 0.4, ELM_TOP - 0.1, Math.sin(a) * 0.4]} rotation={[0, -a, 0]}>
          <group rotation={[0, 0, -tilt]}>
            <mesh position={[0, l / 2, 0]} material={bark} castShadow><cylinderGeometry args={[0.1, 0.24, l, 8]} /></mesh>
            {[0.55, 0.8].map((h, j) => <group key={j} position={[0, l * h, 0]} rotation={[0, 0, (j ? 1 : -1) * 0.7]}><mesh position={[0, 0.7, 0]} material={bark}><cylinderGeometry args={[0.03, 0.07, 1.4, 6]} /></mesh>
              {[0, 1, 2].map((q) => <mesh key={q} position={[(rnd(i * 9 + j * 3 + q) - 0.5) * 0.5, 1.2 + q * 0.2, (rnd(i * 7 + q) - 0.5) * 0.5]} material={leaf} scale={[0.22, 0.14, 0.22]}><sphereGeometry args={[1, 7, 5]} /></mesh>)}
            </group>)}
          </group>
        </group>; })}
      {skull && <group position={[0.05, 0.22, 0.02]} rotation={[-0.9, 0.3, 0]}>
        <mesh material={bone} scale={[1, 0.95, 1.15]}><sphereGeometry args={[0.11, 14, 10]} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.04, 0.0, 0.105]} material={hole} scale={[1, 1.1, 0.4]}><sphereGeometry args={[0.026, 8, 6]} /></mesh>)}
        <mesh position={[0, -0.045, 0.115]} material={hole}><boxGeometry args={[0.02, 0.02, 0.01]} /></mesh>
        <mesh position={[0, -0.09, 0.07]} material={bone}><boxGeometry args={[0.1, 0.03, 0.07]} /></mesh>
        {[-0.03, -0.01, 0.01, 0.03].map((x) => <mesh key={x} position={[x, -0.075, 0.105]} material={bone}><boxGeometry args={[0.012, 0.016, 0.01]} /></mesh>)}
        {Array.from({ length: 7 }, (_, i) => <mesh key={'h' + i} position={[-0.09 + i * 0.03, 0.08 + 0.02 * Math.sin(i), -0.04 + 0.03 * Math.sin(t * 0.3 + i)]} rotation={[0.4, 0, (i - 3) * 0.25]} material={tm('hair9', null, { color: '#2A1E14', rough: 0.9 })}><boxGeometry args={[0.006, 0.12, 0.006]} /></mesh>)}
      </group>}
    </group>
  );
};
const Obelisk: React.FC<{ p: V3; s?: number; text?: boolean }> = ({ p, s = 1, text }) => {
  const st = tm('obst9', stoneTex(), { rough: 0.9, rep: [1, 2] });
  return (
    <group position={p} scale={s}>
      <Box p={[0, 0.6, 0]} s={[1.8, 1.2, 1.8]} m={st} />
      <Box p={[0, 1.35, 0]} s={[1.3, 0.3, 1.3]} m={st} />
      <mesh position={[0, 4.4, 0]} rotation={[0, Math.PI / 4, 0]} material={st} castShadow><cylinderGeometry args={[0.32, 0.72, 5.8, 4]} /></mesh>
      <mesh position={[0, 7.6, 0]} rotation={[0, Math.PI / 4, 0]} material={st}><coneGeometry args={[0.32, 0.6, 4]} /></mesh>
      {text && <group>
        <Plane p={[0, 0.85, 0.905]} s={[1.7, 0.42]} m={bm('ob1', () => new THREE.MeshBasicMaterial({ map: chalkTex('WHO PUT BELLA', 120, true), transparent: true, depthWrite: false, toneMapped: false }))} />
        <Plane p={[0, 0.45, 0.905]} s={[1.7, 0.42]} m={bm('ob2', () => new THREE.MeshBasicMaterial({ map: chalkTex('IN THE WITCH ELM', 108, true), transparent: true, depthWrite: false, toneMapped: false }))} />
      </group>}
    </group>
  );
};
const Fog: React.FC<{ t: number; c: V3; r: V3; n: number; o: number; col?: string }> = ({ t, c, r, n, o, col: cc = '#B8C0D8' }) => (
  <group>{Array.from({ length: n }, (_, i) => <Glow key={i} p={[c[0] + (rnd(i) - 0.5) * 2 * r[0] + Math.sin(t * 0.15 + i) * 0.6, c[1] + rnd(i + 3) * r[1], c[2] + (rnd(i + 5) - 0.5) * 2 * r[2]]} s={3 + rnd(i + 7) * 3} col={cc} o={o} />)}</group>
);
const Wood: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const ground = tm('leafg9', leafTex(), { rough: 0.95, rep: [40, 40] });
  const night = todOf(n) === 'nacht';
  const bush = tm('bush9', null, { color: '#2E3A22', rough: 0.95 });
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[240, 240]} r={[-Math.PI / 2, 0, 0]} m={ground} />
      <Elm skull={n === 4} t={t} />
      {Array.from({ length: 60 }, (_, i) => { const a = rnd(i) * 6.28, d = 6 + rnd(i + 1) * 20, x = Math.cos(a) * d, z = Math.sin(a) * d - 3;
        if ((z > 4 && Math.abs(x) < 7) || Math.hypot(x - HAND[0], z - HAND[2]) < 3) return null;
        return <Tree key={i} p={[x, 0, z]} h={6 + rnd(i + 2) * 4} seed={i * 5} />; })}
      {Array.from({ length: 14 }, (_, i) => <Spruce key={'s' + i} p={[-20 + i * 3 + rnd(i) * 2, 0, -16 - rnd(i + 9) * 6]} h={7 + rnd(i + 4) * 3} snow={false} />)}
      {Array.from({ length: 26 }, (_, i) => { const a = rnd(i + 40) * 6.28, d = 2.5 + rnd(i + 41) * 9; const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if ((z > 1.5 && z < 8 && Math.abs(x) < 6) || Math.hypot(x - HAND[0], z - HAND[2]) < 3.5) return null;
        return <mesh key={'b' + i} position={[x, 0.2, z]} scale={[0.6 + rnd(i) * 0.6, 0.35 + rnd(i + 2) * 0.3, 0.6 + rnd(i + 3) * 0.5]} material={bush}><sphereGeometry args={[1, 8, 6]} /></mesh>; })}
      <mesh position={[-12, -6, -38]} scale={[22, 9, 14]} material={tm('hill9', grassTex(), { rough: 0.95 })}><sphereGeometry args={[1, 20, 12]} /></mesh>
      <Obelisk p={[-12, 2.6, -38]} s={1.4} />
      {n === 6 && [0, 1].map((k) => { const p = police(t, k); return <Glow key={k} p={[p[0] + 0.32, 0.72, p[2] + 0.15]} s={1.2} col="#FFD8A0" o={0.75} />; })}
      {n === 7 && <group>
        <Glow p={[1.15, 1.42, 1.38]} s={0.8} col="#FFE0B0" o={0.85} />
        <Beam from={[1.15, 1.42, 1.38]} to={[0.05, ELM_TOP + 0.05, 0.05]} w={0.5} col="#FFE8C0" o={0.4} />
        <Glow p={[0, ELM_TOP + 0.02, 0]} s={0.9} col="#FFE0B0" o={0.5 * clamp((t - T.skelett) / 0.4)} />
      </group>}
      {n === 9 && <group position={HAND}>
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.55, 0.38, 1]} material={col('dug9', '#1A140E')}><circleGeometry args={[1, 18]} /></mesh>
        {[[-0.5, -0.4], [0.55, -0.35], [0.5, 0.45], [-0.5, 0.42]].map(([x, z], i) => <Box key={i} p={[x, 0.22, z]} s={[0.04, 0.44, 0.04]} m={darkWood()} />)}
        {[[0, -0.38, 1.05, 0], [0, 0.44, 1.0, 0], [-0.5, 0.02, 0.82, Math.PI / 2], [0.53, 0.05, 0.8, Math.PI / 2]].map(([x, z, l, ry], i) => <Box key={'r' + i} p={[x, 0.38, z]} s={[l, 0.008, 0.008]} r={[0, ry, 0]} m={col('rope9', '#D8D0B8')} />)}
        <Plane p={[0.55, 0.36, -0.33]} s={[0.2, 0.1]} m={flat('tagA9', tagTex('B'))} />
      </group>}
      {(n === 10 || n === 16) && <Fog t={t} c={[0, 0.3, 1]} r={[6, 1.2, 4]} n={22} o={0.12} />}
      {night && <Glow p={[14, 18, -40]} s={6} col="#DDE6FF" o={0.5} />}
      <Motes t={t} c={[0, 1.6, 2]} r={[5, 1.4, 4]} n={30} col={night ? '#A8B8E0' : '#FFE0B0'} o={0.25} s={0.01} />
    </group>
  );
};
const Hill: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Plane p={OP(0, 0, 0)} s={[200, 200]} r={[-Math.PI / 2, 0, 0]} m={tm('grassg9', grassTex(), { rough: 0.95, rep: [40, 40] })} />
    <Obelisk p={OP(0, 0, 0)} text />
    {Array.from({ length: 30 }, (_, i) => <Tree key={i} p={OP(-30 + i * 2 + rnd(i) * 2, -1.2, -14 - rnd(i + 3) * 10)} h={6 + rnd(i + 5) * 3} seed={i * 3} />)}
    <Motes t={t} c={OP(0, 1.6, 2)} r={[3, 1.4, 3]} n={16} col="#FFFFFF" o={0.15} s={0.01} />
  </group>
);
const WORDS: { w: string; y: number; s: number }[] = [
  { w: 'WHO PUT', y: 2.0, s: 0.95 }, { w: 'BELLA', y: 1.74, s: 1.15 }, { w: 'DOWN THE', y: 1.48, s: 0.95 },
  { w: 'WYCH ELM –', y: 1.24, s: 0.95 }, { w: 'HAGLEY WOOD?', y: 1.0, s: 1.0 },
];
const Gasse: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const a = T.kreide - 0.2, b = T.gesteckt2 + 0.3;
  return (
    <group>
      <Plane p={RP(-4, 0, 3)} s={[24, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('cob9', cobbleTex(), { rough: 0.6, rep: [10, 3] })} />
      <Plane p={RP(-4, 1.8, 0)} s={[24, 3.6]} m={tm('brk9', brickTex(), { rough: 0.9, rep: [8, 1.2] })} />
      <Box p={RP(-4, 0.06, 0.4)} s={[24, 0.12, 0.8]} m={tm('curb9', null, { color: '#4A4A50', rough: 0.8 })} />
      <Plane p={RP(-4, 1.8, 6.5)} s={[24, 3.6]} r={[0, Math.PI, 0]} m={tm('brk9', brickTex(), { rough: 0.9, rep: [8, 1.2] })} />
      <group position={RP(-2.6, 0, 2.9)}>
        <Box p={[0, 1.4, 0]} s={[0.08, 2.8, 0.08]} m={tm('post9', null, { color: '#1A1C20', rough: 0.4, metal: 0.6 })} />
        <Box p={[0, 2.88, 0]} s={[0.26, 0.3, 0.26]} m={tm('lampb9', null, { color: '#2A2A2A', rough: 0.4, emissive: '#FFC070', emi: 0.9 })} />
        <Glow p={[0, 2.85, 0]} s={2.6} col="#FFC070" o={0.6} />
      </group>
      {WORDS.map((q, i) => { const k = n === 11 ? clamp((t - a - (i / WORDS.length) * (b - a)) / 0.35) : 1;
        const m = bm('cw' + i, () => new THREE.MeshBasicMaterial({ map: chalkTex(q.w, 170), transparent: true, depthWrite: false, toneMapped: false })); m.opacity = k;
        return <Plane key={q.w} p={RP((rnd(i) - 0.5) * 0.12, q.y, 0.01)} s={[q.s, q.s / 4]} m={m} ro={3} r={[0, 0, (rnd(i + 2) - 0.5) * 0.05]} />; })}
      <Motes t={t} c={RP(-1, 1.6, 2)} r={[4, 1.2, 2]} n={20} col="#FFD8A0" o={0.2} s={0.008} />
    </group>
  );
};
const Tisch: React.FC<{ t: number }> = ({ t }) => {
  const wood = tm('swood9', null, { color: '#4A3424', rough: 0.6 });
  const blue = tm('shoe9', null, { color: '#2A4A8A', rough: 0.5 });
  return (
    <group>
      <Plane p={SP(0, 0, 0)} s={[6, 5]} r={[-Math.PI / 2, 0, 0]} m={tm('sf9', floorTex(), { rough: 0.8, rep: [2, 2] })} />
      <Box p={SP(0, TABLE_Y - 0.03, 0)} s={[1.9, 0.06, 1.1]} m={wood} />
      <Box p={SP(0, TABLE_Y + 0.003, 0)} s={[1.5, 0.004, 0.8]} m={tm('cloth9', null, { color: '#D8D0BC', rough: 0.95 })} />
      <Box p={SP(-0.35, TABLE_Y + 0.02, -0.05)} s={[0.46, 0.035, 0.38]} r={[0, 0.12, 0]} m={tm('cardi9', stripeTex(), { rough: 0.95, rep: [2, 1] })} />
      <group position={SP(0.22, TABLE_Y + 0.01, 0.0)} rotation={[0, -0.5, 0]}>
        <Box p={[0, 0.01, 0]} s={[0.26, 0.02, 0.09]} m={tm('sole9', null, { color: '#C8B890', rough: 0.8 })} />
        <Box p={[0.03, 0.045, 0]} s={[0.18, 0.05, 0.085]} m={blue} />
        <Box p={[-0.1, 0.06, 0]} s={[0.06, 0.08, 0.085]} m={blue} />
      </group>
      <mesh position={SP(0.48, TABLE_Y + 0.008, 0.12)} rotation={[-Math.PI / 2, 0, 0]} material={tm('gold9', null, { color: '#D8B048', rough: 0.25, metal: 0.9 })}><torusGeometry args={[0.035, 0.008, 8, 20]} /></mesh>
      <Glow p={SP(0.48, TABLE_Y + 0.03, 0.12)} s={0.25} col="#FFE8A0" o={0.6 * clamp((t - T.ring) / 0.3)} />
      {[['1', -0.35, 0.22, T.jacke], ['2', 0.22, 0.2, T.schuhe], ['3', 0.5, 0.28, T.ring]].map(([s, x, z, at]) => <Plane key={s as string} p={SP(x as number, TABLE_Y + 0.006, z as number)} s={[0.1, 0.05]} r={[-Math.PI / 2, 0, 0]} m={flat('tag9m' + s, tagTex(s as string))} />)}
      <Glow p={SP(0, 2.0, 0)} s={1.6} col={WARM} o={0.45} />
      <Motes t={t} c={SP(0, 1.3, 0)} r={[1.2, 0.6, 0.8]} n={18} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};
const Wand: React.FC<{ t: number }> = ({ t }) => {
  const on = (k: number) => t >= [T.hexen, T.spione, T.liebhaber][k] - 0.05;
  return (
    <group>
      <Plane p={AP(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('akf9', floorTex(), { rough: 0.85 })} />
      <Box p={AP(0, 1.6, -1.35)} s={[6, 3.2, 0.1]} m={tm('akw9', null, { color: '#2E2620', rough: 0.95 })} />
      <Box p={AP(0, 1.5, -1.27)} s={[2.6, 1.6, 0.05]} m={tm('cork9', null, { color: '#9A6E44', rough: 0.95 })} />
      {[0, 1, 2].map((k) => <group key={k}>
        <Plane p={AP(-0.75 + k * 0.75, 1.5, -1.23)} s={[0.56, 0.7]} r={[0, 0, (rnd(k) - 0.5) * 0.08]} m={flat('card9m' + k, cardTex(k))} />
        <Plane p={AP(-0.75 + k * 0.75, 1.5, -1.225)} s={[0.58, 0.72]} m={bm('dim9', () => new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.55, depthWrite: false }))} ro={on(k) ? -10 : 2} r={[0, 0, (rnd(k) - 0.5) * 0.08]} />
        {!on(k) ? null : <Glow p={AP(-0.75 + k * 0.75, 1.5, -1.0)} s={1.1} col={WARM} o={0.35} />}
        <mesh position={AP(-0.75 + k * 0.75, 1.82, -1.2)} material={col('pin9', '#B82A1E')}><sphereGeometry args={[0.018, 8, 6]} /></mesh>
      </group>)}
      <Box p={AP(-0.375, 1.86, -1.21)} s={[0.75, 0.006, 0.006]} r={[0, 0, -0.05]} m={col('str9', '#B82A1E')} />
      <Box p={AP(0.375, 1.86, -1.21)} s={[0.75, 0.006, 0.006]} r={[0, 0, 0.05]} m={col('str9', '#B82A1E')} />
      <Motes t={t} c={AP(0, 1.5, -0.4)} r={[1.4, 0.8, 0.6]} n={14} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};
const Regal: React.FC<{ t: number }> = ({ t }) => {
  const card = tm('box9', null, { color: '#9A7A52', rough: 0.9 });
  const cardD = tm('boxd9', null, { color: '#5A4430', rough: 0.95 });
  return (
    <group>
      <Plane p={RG(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('rgf9', floorTex(), { rough: 0.85 })} />
      <Box p={RG(0, 1.6, -1.05)} s={[6, 3.2, 0.1]} m={tm('rgw9', null, { color: '#2A2620', rough: 0.95 })} />
      {[0.45, 1.05, 1.65].map((y) => <Box key={y} p={RG(0, y, -0.75)} s={[3.2, 0.04, 0.55]} m={darkWood()} />)}
      {[-1.6, 1.6].map((x) => <Box key={x} p={RG(x, 1.0, -0.75)} s={[0.05, 2.0, 0.55]} m={darkWood()} />)}
      {[0.45, 1.05, 1.65].map((y, r) => [-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => (r === 1 && i === 2) ? null :
        <Box key={y + '' + x} p={RG(x, y + 0.17, -0.75)} s={[0.5, 0.3, 0.45]} m={rnd(r * 5 + i) > 0.5 ? card : cardD} />))}
      {/* der offene, leere Karton */}
      <group position={RG(0, 1.07, -0.72)}>
        <Box p={[0, 0.005, 0]} s={[0.5, 0.01, 0.45]} m={cardD} />
        <Box p={[-0.245, 0.14, 0]} s={[0.01, 0.28, 0.45]} m={card} /><Box p={[0.245, 0.14, 0]} s={[0.01, 0.28, 0.45]} m={card} />
        <Box p={[0, 0.14, -0.22]} s={[0.5, 0.28, 0.01]} m={card} /><Box p={[0, 0.14, 0.22]} s={[0.5, 0.28, 0.01]} m={card} />
        <Box p={[0, 0.33, 0.3]} s={[0.5, 0.01, 0.2]} r={[-1.0, 0, 0]} m={card} />
        <Plane p={[0, 0.14, 0.227]} s={[0.36, 0.135]} m={flat('lab9', labelTex())} />
      </group>
      <Glow p={RG(0.4, 2.2, 0.4)} s={1.8} col={WARM} o={0.35} />
      <Motes t={t} c={RG(0, 1.2, -0.3)} r={[1.2, 0.8, 0.5]} n={30} col="#FFE0B0" o={0.35} s={0.006} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t);
  if (n === 4) return [{ pos: [0, 2.0, 0], col: '#A8B8E0', i: 0.6 }];
  if (n === 6) return [0, 1].map((k) => { const p = police(t, k); return { pos: [p[0] + 0.32, 0.8, p[2] + 0.3] as V3, col: '#FFD8A0', i: 2.4 }; });
  if (n === 7) return [{ pos: [1.1, 1.5, 1.6], col: '#FFE0B0', i: 3.0 }, { pos: [0.2, ELM_TOP + 0.4, 0.3], col: '#FFE0B0', i: 1.5 * clamp((t - T.skelett) / 0.4) }];
  if (n === 8) return [{ pos: SP(0, 1.9, 0.2), col: '#FFC888', i: 3.2 }];
  if (n === 11 || n === 12) return [{ pos: RP(-2.6, 2.6, 2.6), col: '#FFC070', i: 4.0 }, { pos: RP(0.5, 1.6, 3.0), col: '#8EA4E0', i: n === 12 ? 2.0 : 0.8 }];
  if (n === 14) return [{ pos: AP(0.4, 2.3, 0.8), col: '#FFC888', i: 3.0 }];
  if (n === 15) return [{ pos: RG(0.4, 2.1, 0.6), col: '#FFC888', i: 3.0 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t);
  return (
    <group>
      {[1, 2, 3, 4, 5, 6, 7, 9, 10, 16].includes(n) && <Wood t={t} n={n} />}
      {n === 13 && <Hill t={t} />}
      {(n === 11 || n === 12) && <Gasse t={t} n={n} />}
      {n === 8 && <Tisch t={t} />}
      {n === 14 && <Wand t={t} />}
      {n === 15 && <Regal t={t} />}
    </group>
  );
};
