// Die Welt von Dunkle Akte 11: Farmhaus und Hof im hellen Mondlicht, Stube mit Fenster und Tür, Landstraße.
// Die Wesen sind eigene 3D-Figuren nach den Zeugenangaben (klein, dunkel, große Ohren, gelbe Augen, Krallen). Kein Blut, niemand wird verletzt.
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, T, GUNS, cutOf, clamp, smooth, rnd, IP, RP, RUNX, roadOff, gunK } from './cues';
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
const boards = () => ct('boards11', 512, 512, (g, r) => { g.fillStyle = '#D8D4C4'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = `rgba(90,80,60,${0.05 + r() * 0.14})`; g.fillRect(0, y, 512, 30); g.fillStyle = 'rgba(40,36,34,0.55)'; g.fillRect(0, y + 29, 512, 3); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(100,84,60,${r() * 0.22})`; g.fillRect(r() * 512, r() * 512, 10 + r() * 60, 1.5); } });
const shingle = () => ct('shing11', 512, 512, (g, r) => { g.fillStyle = '#6A4038'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { g.fillStyle = `rgb(${96 + r() * 40},${56 + r() * 26},${48 + r() * 20})`; g.fillRect(x * 46 + (y % 2) * 23, y * 32, 43, 29); } });
const grass = (day: boolean) => ct('grass11' + day, 512, 512, (g, r) => { g.fillStyle = day ? '#8A9A54' : '#5A7A5E'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.strokeStyle = r() > 0.5 ? `rgba(30,50,30,${r() * 0.35})` : `rgba(210,225,170,${r() * 0.28})`; g.lineWidth = 1.5; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 9); g.stroke(); } });
const dirt = () => ct('dirt11', 256, 256, (g, r) => { g.fillStyle = '#A08A68'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? `rgba(60,46,30,${r() * 0.3})` : `rgba(230,214,180,${r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 3, 2); } });
const paper = () => ct('wallp11', 512, 512, (g, r) => { g.fillStyle = '#B8854E'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(120,70,34,0.35)'; g.fillRect(x, 0, 26, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(60,36,20,${r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 20, 20); } });
const wood = () => ct('wood11', 512, 512, (g, r) => { g.fillStyle = '#7A4E2C'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 85) { g.fillStyle = `rgba(30,16,8,${0.08 + r() * 0.2})`; g.fillRect(x, 0, 82, 512); g.fillStyle = 'rgba(20,10,6,0.8)'; g.fillRect(x + 82, 0, 4, 512); }
  for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(40,22,10,${r() * 0.4})`; g.beginPath(); const x = r() * 512; g.moveTo(x, r() * 512); g.lineTo(x + 3, r() * 512); g.stroke(); } });
const crack = () => ct('crack11', 512, 512, (g, r) => { g.clearRect(0, 0, 512, 512); g.fillStyle = '#0C1018'; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, d = (i % 2 ? 90 : 190) + r() * 50; g[i ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * d, 256 + Math.sin(a) * d); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(240,250,255,0.9)'; g.lineWidth = 4; g.stroke(); for (let i = 0; i < 16; i++) { const a = r() * 6.28; g.lineWidth = 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * 130, 256 + Math.sin(a) * 130); g.lineTo(256 + Math.cos(a + 0.1) * 330, 256 + Math.sin(a + 0.1) * 330); g.stroke(); } });
const clockTex = () => ct('clock11', 512, 512, (g) => { g.fillStyle = '#F0E6CC'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#4A2A14'; g.lineWidth = 22; g.stroke(); g.fillStyle = '#1E1410'; g.font = `700 62px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; g.fillText(String(i), 256 + Math.cos(a) * 192, 256 + Math.sin(a) * 192); } });
const starTex = () => ct('star11', 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); g.translate(128, 128); for (const [R, c] of [[124, 'rgba(255,150,30,0.9)'], [84, 'rgba(255,230,120,1)'], [46, 'rgba(255,255,255,1)']] as [number, string][]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, d = i % 2 ? R * 0.35 : R * (0.65 + r() * 0.35); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); });

// ---------------------------------------------------------------- Bausteine
const Seg: React.FC<{ a: V3; b: V3; r: number; r2?: number; m: THREE.Material }> = ({ a, b, r, r2, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r2 ?? r, r, L, 8]} /></mesh>;
};
// das Wesen: ~0.95 hoch, schaut nach +z. arms 0 hängen … 1 hoch; run = Laufphase; eye = Augenleuchten; ears = aufgestellt
const Wesen: React.FC<{ p: V3; ry?: number; rx?: number; rz?: number; s?: number; arms?: number; run?: number; eye?: number; ears?: number; reach?: number; blink?: boolean }> = ({ p, ry = 0, rx = 0, rz = 0, s = 1, arms = 0.2, run = 0, eye = 1, ears = 1, reach = 0.12 }) => {
  const skin = tm('skin11', null, { color: '#4C6068', rough: 0.55, metal: 0.05 }), dark = tm('skind11', null, { color: '#33434E', rough: 0.5 }), claw = tm('claw11', null, { color: '#E8E0C8', rough: 0.3 });
  const E = bm('eye11', () => new THREE.MeshBasicMaterial({ color: '#FFE040', toneMapped: false }));
  return (
    <group position={p} rotation={[rx, ry, rz]} scale={s}>
      <mesh position={[0, 0.4, 0]} scale={[0.115, 0.2, 0.09]} material={skin} castShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
      <mesh position={[0, 0.71, 0.02]} scale={[0.2, 0.17, 0.17]} material={skin} castShadow><sphereGeometry args={[1, 24, 18]} /></mesh>
      {[-1, 1].map((d) => { const ph = run ? Math.sin(run + (d > 0 ? Math.PI : 0)) : 0; const el: V3 = [d * (0.24 + 0.04 * arms), 0.4 + 0.22 * arms, 0.05 + reach * 0.5], ha: V3 = [d * (0.2 + 0.05 * arms), 0.2 + 0.72 * arms + ph * 0.06, 0.06 + reach];
        return <group key={d}>
          <group position={[d * 0.17, 0.76, 0]} rotation={[0, d * 0.35, d * (-1.25 + 0.45 * ears)]}><mesh position={[0, 0.17, 0]} scale={[1, 1, 0.3]} material={skin} castShadow><coneGeometry args={[0.095, 0.36, 12]} /></mesh><mesh position={[0, 0.15, 0.018]} scale={[1, 1, 0.3]} material={dark}><coneGeometry args={[0.06, 0.26, 10]} /></mesh></group>
          <mesh position={[d * 0.085, 0.72, 0.155]} rotation={[0, 0, d * 0.42]} scale={[0.078, 0.046 * (eye > 0.05 ? 1 : 0.1), 0.035]} material={eye > 0.05 ? E : dark}><sphereGeometry args={[1, 18, 14]} /></mesh>
          {eye > 0.05 && <mesh position={[d * 0.082, 0.72, 0.192]} scale={[0.007, 0.034, 0.004]} material={col('slit11', '#1A1204')}><sphereGeometry args={[1, 10, 8]} /></mesh>}
          <mesh position={[d * 0.085, 0.778, 0.15]} rotation={[0, 0, d * 0.42]} scale={[0.1, 0.022, 0.05]} material={dark}><sphereGeometry args={[1, 14, 10]} /></mesh>
          {eye > 0.05 && <Glow p={[d * 0.085, 0.72, 0.21]} s={0.32} col="#FFC820" o={0.4 * eye} />}
          <Seg a={[d * 0.11, 0.52, 0]} b={el} r={0.026} m={skin} /><Seg a={el} b={ha} r={0.022} m={skin} />
          <mesh position={ha} scale={[0.035, 0.035, 0.03]} material={skin}><sphereGeometry args={[1, 10, 8]} /></mesh>
          {[-1, 0, 1].map((k) => <Seg key={k} a={ha} b={[ha[0] + k * 0.035, ha[1] + (arms > 0.5 ? 0.11 : -0.1) - Math.abs(k) * 0.012, ha[2] + 0.045]} r={0.013} r2={0.001} m={claw} />)}
          <Seg a={[d * 0.06, 0.25, 0]} b={[d * 0.08, 0.13, 0.05 + ph * 0.12]} r={0.03} m={skin} /><Seg a={[d * 0.08, 0.13, 0.05 + ph * 0.12]} b={[d * 0.08, 0.02 + Math.max(0, ph) * 0.06, ph * 0.18]} r={0.022} m={skin} />
          <mesh position={[d * 0.08, 0.02 + Math.max(0, ph) * 0.06, 0.04 + ph * 0.18]} scale={[0.045, 0.02, 0.08]} material={skin}><sphereGeometry args={[1, 10, 8]} /></mesh>
        </group>; })}
      <mesh position={[0, 0.622, 0.142]} rotation={[0.25, 0, 0]} scale={[0.095, 0.03, 0.03]} material={col('mouth11', '#0A0608')}><sphereGeometry args={[1, 18, 12]} /></mesh>
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => <group key={k}><mesh position={[k * 0.023, 0.637 - Math.abs(k) * 0.003, 0.186 - k * k * 0.0025]} rotation={[Math.PI, 0, 0]} material={claw}><coneGeometry args={[0.009, 0.028, 6]} /></mesh>{Math.abs(k) < 3 && <mesh position={[k * 0.023 + 0.011, 0.606 + Math.abs(k) * 0.003, 0.178 - Math.abs(k) * 0.005]} material={claw}><coneGeometry args={[0.008, 0.024, 6]} /></mesh>}</group>)}
    </group>
  );
};
const Flash: React.FC<{ t: number; p: V3; s?: number; k?: number; of?: number }> = ({ t, p, s = 0.7, k = 0, of = 1 }) => {
  const i = GUNS.findIndex((g) => t - g >= 0 && t - g < 0.08); if (i < 0 || i % of !== k) return null;
  return <group><sprite position={p} scale={[s, s, 1]}><spriteMaterial map={starTex()} transparent depthWrite={false} depthTest={false} rotation={i * 1.7} toneMapped={false} /></sprite><Glow p={p} s={s * 3.2} col="#FFA040" o={0.75} /></group>;
};
const Sparks: React.FC<{ t: number; t0: number; p: V3; n?: number; c?: string; v?: number }> = ({ t, t0, p, n = 22, c = '#FFD060', v = 2.6 }) => {
  const u = t - t0; if (u < 0 || u > 0.55) return null;
  return <group>{u < 0.07 && <Glow p={p} s={1.5} col="#FFF0C0" o={0.9} />}{Array.from({ length: n }, (_, i) => { const a = rnd(i) * 6.28, b = (rnd(i + 5) - 0.3) * 2, q = v * (0.4 + rnd(i + 9)); return <Glow key={i} p={[p[0] + Math.cos(a) * q * u, p[1] + b * q * 0.6 * u - 3 * u * u, p[2] + Math.sin(a) * q * u]} s={0.09} col={c} o={1 - u / 0.55} />; })}</group>;
};
const Shards: React.FC<{ t: number; t0: number; p: V3; n?: number }> = ({ t, t0, p, n = 46 }) => {
  const u = t - t0; if (u < 0) return null; const m = tm('shard11', null, { color: '#DCEEFF', rough: 0.1, metal: 0.3, side: THREE.DoubleSide });
  return <group>{Array.from({ length: n }, (_, i) => { const vx = (rnd(i) - 0.5) * 2.2, vy = (rnd(i + 3) - 0.2) * 2.4, vz = 1 + rnd(i + 6) * 3.4, y = p[1] + (rnd(i + 11) - 0.5) * 0.6 + vy * u - 3.2 * u * u; if (y < 0.02) return null; const s = 0.05 + rnd(i + 8) * 0.12;
    return <mesh key={i} position={[p[0] + (rnd(i + 10) - 0.5) * 0.6 + vx * u, y, p[2] + vz * u]} rotation={[u * 9 * rnd(i + 1), u * 8 * rnd(i + 2), u * 6]} material={m}><circleGeometry args={[s, 3]} /></mesh>; })}</group>;
};
const Tree: React.FC<{ p: V3; h: number; seed: number; day?: boolean }> = ({ p, h, seed, day }) => {
  const bark = tm('bark11', null, { color: '#4A3A30', rough: 0.95 }), leaf = tm('leaf11' + !!day, null, { color: day ? '#5E7A3A' : '#3A6060', rough: 0.95 });
  return <group position={p}><mesh position={[0, h * 0.25, 0]} material={bark} castShadow><cylinderGeometry args={[0.1, 0.18, h * 0.5, 7]} /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[(rnd(seed + i) - 0.5) * h * 0.4, h * (0.55 + rnd(seed + i + 4) * 0.32), (rnd(seed + i + 8) - 0.5) * h * 0.4]} scale={h * (0.17 + rnd(seed + i + 2) * 0.08)} material={leaf} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>)}</group>;
};
const PROF = (() => { const s = new THREE.Shape(); ([[-1.5, 0.32], [-1.55, 0.62], [-1.35, 0.78], [-0.85, 0.82], [-0.6, 1.2], [0.25, 1.22], [0.6, 0.85], [1.35, 0.78], [1.55, 0.6], [1.52, 0.32]] as [number, number][]).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; })();
const Auto: React.FC<{ p: V3; ry?: number; t: number; police?: boolean; c?: string; spin?: number }> = ({ p, ry = 0, t, police, c = '#C8402E', spin = 0 }) => {
  const m = tm('car11' + c, null, { color: c, rough: 0.25, metal: 0.35 }), g = tm('cglass11', null, { color: '#1E2C3E', rough: 0.08, metal: 0.5 }), chr = tm('chr11', null, { color: '#E8E8E8', rough: 0.15, metal: 0.9 }), ty = tm('tyre11', null, { color: '#1A1A1C', rough: 0.9 });
  const on = Math.sin(t * 22) > 0;
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0, -0.55]} material={m} castShadow><extrudeGeometry args={[PROF, { depth: 1.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3 }]} /></mesh>
    {[-1, 1].map((d) => <group key={d}><Box p={[-0.42, 0.99, d * 0.615]} s={[0.42, 0.24, 0.02]} m={g} /><Box p={[0.08, 0.99, d * 0.615]} s={[0.42, 0.24, 0.02]} m={g} /><Box p={[0, 0.6, d * 0.62]} s={[2.7, 0.035, 0.02]} m={chr} />
      {police && <Box p={[-0.15, 0.62, d * 0.613]} s={[0.95, 0.36, 0.015]} m={tm('pw11', null, { color: '#F0F0EC', rough: 0.4 })} />}
      {[-0.95, 0.95].map((x) => <group key={x} position={[x, 0.27, d * 0.56]} rotation={[Math.PI / 2, 0, 0]}><mesh material={ty} castShadow><cylinderGeometry args={[0.27, 0.27, 0.16, 20]} /></mesh><mesh position={[0, d * 0.085, 0]} material={chr}><cylinderGeometry args={[0.14, 0.14, 0.02, 14]} /></mesh><mesh position={[0, d * 0.1, 0]} rotation={[0, spin, 0]} material={ty}><boxGeometry args={[0.24, 0.01, 0.04]} /></mesh></group>)}
      <Glow p={[1.6, 0.62, d * 0.4]} s={0.55} col="#FFF0C0" o={0.9} /><Glow p={[-1.6, 0.62, d * 0.42]} s={0.28} col="#FF3020" o={0.8} /></group>)}
    <Box p={[1.56, 0.42, 0]} s={[0.08, 0.1, 1.2]} m={chr} /><Box p={[-1.56, 0.42, 0]} s={[0.08, 0.1, 1.2]} m={chr} />
    {police && <><mesh position={[-0.15, 1.33, 0]} material={col('beacon' + on, on ? '#FF4030' : '#801810')}><cylinderGeometry args={[0.08, 0.1, 0.16, 12]} /></mesh><Glow p={[-0.15, 1.36, 0]} s={on ? 2.6 : 0.8} col="#FF3020" o={on ? 0.75 : 0.3} /></>}
  </group>;
};

// ---------------------------------------------------------------- Orte
const winTex = (lit: boolean) => ct('win11' + lit, 256, 256, (g) => { if (lit) { const q = g.createRadialGradient(128, 110, 10, 128, 128, 190); q.addColorStop(0, '#FFE8A8'); q.addColorStop(1, '#F09A3A'); g.fillStyle = q; } else g.fillStyle = '#26364A'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = lit ? 'rgba(200,70,40,0.55)' : 'rgba(150,150,150,0.35)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(84, 0); g.quadraticCurveTo(66, 130, 0, 200); g.fill(); g.beginPath(); g.moveTo(256, 0); g.lineTo(172, 0); g.quadraticCurveTo(190, 130, 256, 200); g.fill(); });
const Haus: React.FC<{ t: number; lit: boolean; brokenAt: number; open: number }> = ({ t, lit, brokenAt, open }) => {
  const wall = tm('hw11', boards(), { rough: 0.85, rep: [3, 1.2] }), roof = tm('hr11', shingle(), { rough: 0.9, rep: [3, 1.6] }), trim = tm('trim11', null, { color: '#6A8A84', rough: 0.7 }), stone = tm('st11', null, { color: '#8A6A5A', rough: 0.95 });
  const holes: V3[] = [[-1.15, 1.35, 0], [-0.95, 0.9, 0], [-0.75, 1.2, 0], [-1.2, 0.75, 0], [-0.7, 1.55, 0], [-0.98, 1.55, 0]];
  return <group>
    <Box p={[0, 0.95, -2]} s={[6, 1.9, 4]} m={wall} />
    <Box p={[0, 0.06, 0.5]} s={[3, 0.12, 1.1]} m={tm('porch11', wood(), { rough: 0.9, rep: [2, 1] })} />
    {/* Giebeldach, First längs x */}
    <Box p={[0, 2.52, -0.82]} s={[6.7, 0.1, 2.9]} r={[0.5, 0, 0]} m={roof} /><Box p={[0, 2.52, -3.18]} s={[6.7, 0.1, 2.9]} r={[-0.5, 0, 0]} m={roof} />
    {[-3, 3].map((x) => <mesh key={x} position={[x, 1.9, -2]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={wall}><shapeGeometry args={[tri(4, 1.25)]} /></mesh>)}
    <Box p={[1.9, 3.3, -2.2]} s={[0.5, 1.1, 0.5]} m={stone} />
    {[-1.9, 1.9].map((x) => { const br = x < 0 && t >= brokenAt; return <group key={x}>
      <Plane p={[x, 1.05, 0.012]} s={[0.86, 0.86]} m={bm('wm' + lit, () => new THREE.MeshBasicMaterial({ map: winTex(lit) }))} />
      {br && <Plane p={[x, 1.05, 0.03]} s={[0.84, 0.84]} m={bm('crk', () => new THREE.MeshBasicMaterial({ map: crack(), transparent: true }))} ro={1} />}
      {[-0.47, 0.47].map((d) => <Box key={d} p={[x + d, 1.05, 0.03]} s={[0.09, 1.0, 0.07]} m={trim} />)}{[-0.47, 0.47].map((d) => <Box key={'h' + d} p={[x, 1.05 + d, 0.03]} s={[1.03, 0.09, 0.07]} m={trim} />)}
      {!br && <><Box p={[x, 1.05, 0.03]} s={[0.04, 0.86, 0.03]} m={trim} /><Box p={[x, 1.05, 0.03]} s={[0.86, 0.04, 0.03]} m={trim} /></>}
      {lit && <Glow p={[x, 1.05, 0.25]} s={2.2} col="#FF9A40" o={0.3} />}</group>; })}
    <Plane p={[0, 0.85, 0.012]} s={[0.86, 1.5]} m={open > 0 && !lit ? col('doork', '#0A0C10') : bm('doorw', () => new THREE.MeshBasicMaterial({ map: winTex(true) }))} />
    <group position={[-0.43, 0.85, 0.04]} rotation={[0, -open * 1.9, 0]}><Box p={[0.43, 0, 0]} s={[0.86, 1.5, 0.05]} m={tm('door11', wood(), { rough: 0.8 })} /></group>
    {[-0.48, 0.48].map((x) => <Box key={'d' + x} p={[x, 0.88, 0.04]} s={[0.1, 1.6, 0.09]} m={trim} />)}<Box p={[0, 1.67, 0.04]} s={[1.06, 0.1, 0.09]} m={trim} />
    {t >= brokenAt && holes.map((h, i) => <group key={i}><mesh position={[h[0], h[1], 0.006]} material={col('hole11', '#08080A')}><circleGeometry args={[0.032, 12]} /></mesh><mesh position={[h[0], h[1], 0.004]} material={col('holer11', '#8A6A48')}><circleGeometry args={[0.055, 7]} /></mesh></group>)}
  </group>;
};
const Hof: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const day = n >= 19, u = t - cutOf(n);
  const open = n === 1 || n === 12 ? 1 : n === 11 ? 0 : day ? 0.75 + 0.12 * Math.sin(t * 1.4) : n >= 14 ? 0.8 : 0;
  const hop = (ph: number, h = 0.35) => Math.abs(Math.sin(t * 7 + ph)) * h;
  return <group>
    <Plane p={[0, 0, 0]} s={[240, 240]} r={[-Math.PI / 2, 0, 0]} m={tm('gr11' + day, grass(day), { rough: 0.95, rep: [70, 70] })} />
    <Plane p={[0, 0.006, 6]} s={[1.6, 11]} r={[-Math.PI / 2, 0, 0]} m={tm('path11', dirt(), { rough: 0.95, rep: [1, 6] })} />
    {Array.from({ length: 54 }, (_, i) => { const a = i / 54 * 6.283, R = 17 + rnd(i) * 9; return <Tree key={i} p={[Math.sin(a) * R, 0, Math.cos(a) * R + (Math.cos(a) > 0 ? 8 : -2)]} h={4.5 + rnd(i + 5) * 3} seed={i * 3} day={day} />; })}
    {Array.from({ length: 26 }, (_, i) => { const x = -13 + i; return Math.abs(x) < 1.4 ? null : <group key={'z' + i}><Box p={[x, 0.35, 11]} s={[0.09, 0.7, 0.09]} m={tm('fence11', null, { color: '#B8B0A0', rough: 0.9 })} /><Box p={[x + 0.5, 0.5, 11]} s={[1, 0.07, 0.04]} m={tm('fence11', null, { color: '#B8B0A0', rough: 0.9 })} /></group>; })}
    {!day && <><mesh position={[-16, 24, -45]} material={col('moon11', '#F4F2DC')}><sphereGeometry args={[2.6, 24, 18]} /></mesh><Glow p={[-16, 24, -44]} s={20} col="#C8D8FF" o={0.4} />
      <mesh position={[5, 15, 45]} material={col('moon11', '#F4F2DC')}><sphereGeometry args={[2.2, 24, 18]} /></mesh><Glow p={[5, 15, 44]} s={16} col="#C8D8FF" o={0.4} />
      {Array.from({ length: 60 }, (_, i) => { const a = rnd(i) * 6.28; return <Glow key={i} p={[Math.sin(a) * 60, 14 + rnd(i + 2) * 34, Math.cos(a) * 60]} s={0.7} col="#FFFFFF" o={0.8} />; })}</>}
    <Haus t={t} lit={!day && n < 16} brokenAt={n < 4 ? 99 : T.scheibe} open={open} />

    {n === 1 && <>
      <Flash t={t} p={[-0.98, 0.72, 1.05]} k={0} of={2} /><Flash t={t} p={[1.0, 0.72, 0.95]} k={1} of={2} />
      <Wesen p={[-1.5 + u * 1.25, Math.sin(clamp(u / 1.9) * Math.PI) * 0.3 - 0.1, 3.2]} ry={0.5} rz={-0.35 + u * 0.35} arms={0.95} run={t * 16} s={1.05} />
      <Wesen p={[0.95, hop(1, 0.12), 2.2]} ry={-0.3} arms={0.7} run={t * 14} s={0.9} />
      <Sparks t={t} t0={1.1} p={[0.95, 0.6, 2.3]} /><Sparks t={t} t0={0.62} p={[-0.7, 0.9, 3.4]} />
    </>}
    {n === 2 && (() => { const h1 = clamp((t - 2.45) / 0.45), h2 = clamp((t - 3.0) / 0.55); return <>
      <Wesen p={[0, Math.sin(h1 * Math.PI) * 0.18 + Math.sin(h2 * Math.PI) * 0.8, 4 + h1 * 0.4 + h2 * 1.3]} ry={Math.PI} rx={h2 * -5.0 + Math.sin(h1 * Math.PI) * 0.35} arms={0.6 + 0.4 * h1} run={t * 9 * (1 - h1)} />
      <Sparks t={t} t0={2.45} p={[0, 0.5, 3.85]} n={34} /><Sparks t={t} t0={3.0} p={[0, 0.6, 4.2]} n={34} />
      <Wesen p={[-1.1, hop(2, 0.15), 8.5]} ry={Math.PI} arms={0.8} run={t * 12} /><Wesen p={[1.2, hop(0.5, 0.15), 9.5]} ry={Math.PI} arms={0.8} run={t * 13} /></>; })()}
    {n === 3 && (() => { const up = smooth(clamp((u - 0.1) / 0.35)), go = clamp((u - 0.75) / 1.1) ** 2; return <>
      <Wesen p={[0, 0.1 * (1 - up) + Math.abs(Math.sin(go * 9)) * 0.14 * (1 - go), 5.2 - go * 2.35]} ry={Math.PI} rx={1.5 * (1 - up)} arms={0.2 + 0.8 * go} reach={0.12 + 0.2 * go} run={go > 0 ? t * 16 : 0} eye={u > 0.25 ? 1 : 0} />
      {[[-1.3, 9], [1.0, 8], [-0.4, 11], [1.8, 11.5]].map(([x, z], k) => u > 0.5 + k * 0.2 && <Wesen key={k} p={[x, hop(k, 0.2), z - u * 0.9]} ry={Math.PI} arms={0.8} run={t * 13 + k} />)}</>; })()}
    {n === 4 && [[-1.6, 5.4, 0.35], [1.3, 7.5, 0.7], [2.6, 5.5, 1.0]].map(([x, z, d], k) => u > d && <Wesen key={k} p={[x, 0, z]} ry={Math.PI + 0.25} arms={0.25} s={1.1} />)}
    {n === 7 && (() => { const k = smooth(clamp((t - T.krallen) / 0.1)), er = smooth(clamp((t - T.ohren) / 0.18)); return <>
      <Wesen p={[0, 0, 5]} ry={Math.PI} rz={0.05 * Math.sin(t * 2)} arms={0.15 + 0.62 * k} reach={0.12 + 0.36 * k} ears={0.1 + 1.0 * er} eye={t > T.augen + 0.05 ? 1 : 0} />
      {[-0.55, 0.55].map((x, i) => <Glow key={i} p={[x, 0.85, 6.5]} s={2} col="#6A90E0" o={0.25} />)}</>; })()}
    {n === 9 && <><Flash t={t} p={[-1.9, 1.05, 0.3]} s={1.0} /><Shards t={t} t0={T.scheibe} p={[-1.9, 1.05, 0.05]} />
      {(() => { const h = clamp((t - T.scheibe) / 0.7); return <Wesen p={[-1.75 + h * 0.5, 0.28 + Math.sin(h * Math.PI) * 0.7 - 0.2 * h, 0.75 + h * 1.5]} ry={Math.PI * (h > 0 ? 0.7 : 1)} rx={h * 4} arms={0.95} />; })()}<Sparks t={t} t0={T.scheibe} p={[-1.8, 0.95, 0.7]} n={30} /></>}
    {n === 11 && <>{[[-1.7, 0], [-0.6, 0.25], [0.5, 0.1], [1.5, 0.45]].map(([x, d], k) => { const q = clamp((u - d) / 1.3), z = -2.05 + q * 1.7, y = 3.18 - Math.max(0, z + 2) * 0.545; return u > d && <Wesen key={k} p={[x + 0.12 * Math.sin(t * 5 + k), y + Math.abs(Math.sin(t * 11 + k)) * 0.06, z]} rx={0.45} arms={0.35 + 0.5 * Math.abs(Math.sin(t * 6 + k))} reach={0.25} run={t * 13 + k * 2} s={1.05} />; })}
      <Sparks t={t} t0={21.5} p={[-0.6, 3.1, -1]} n={30} /><Sparks t={t} t0={22.2} p={[0.5, 3.0, -0.8]} n={30} /><Flash t={t} p={[-1.9, 1.05, 0.4]} s={0.9} /></>}
    {n === 12 && <><Auto t={t} p={[5.1, 0, 1.9]} />{[0, 1, 2].map((k) => <Wesen key={k} p={[RUNX(t, 2.4 + k * 2.1), 0.35 + hop(k * 2, 0.6), 1.3]} ry={Math.PI / 2 - 0.8} rz={-0.1} arms={0.9} reach={0.3} run={t * 17 + k} />)}</>}
    {n >= 14 && n <= 16 && <>{[[-2.6, 5.2, 0.5, 0], [2.7, 4.6, -0.5 + Math.PI, 0.25], [2.4, 7.6, -0.35 + Math.PI, 0.5]].map(([x, z, r, d], k) => { const q = n === 14 ? 1 - (1 - clamp((u - d + 0.35) / 0.7)) ** 3 : 1; const sg = x < 0 ? -1 : 1; return n === 16 && k === 2 ? null : <Auto key={k} t={t + k * 0.13} police c={k === 1 ? '#2E3E60' : '#23262E'} p={[x + sg * (1 - q) * 6 + (n === 16 ? sg * 2.2 : 0), 0, z]} ry={r as number} />; })}</>}
    {n === 14 && [-1.3, 0.15, 1.5].map((x, k) => <Beam key={k} from={[x, 0.75, 3.7 - u * 0.9]} to={[x * 0.9 + Math.sin(t * 2 + k) * 0.7, 0.9, 0.1]} w={0.45} col="#FFF4D0" o={0.35} />)}
    {n === 15 && <><Beam from={[-2.3, 0.75, 1.0]} to={[-1.8 + smooth(clamp((t - cutOf(15) - 0.9) / 0.5)) * 0.85, 1.08, 0.02]} w={0.42} col="#FFF4D0" o={0.4} /><Glow p={[-1.8 + smooth(clamp((t - cutOf(15) - 0.9) / 0.5)) * 0.85, 1.08, 0.1]} s={1.3} col="#FFF0C8" o={0.5} /></>}
    {n === 16 && u > 1.45 && [[-0.75, 13], [0.6, 15], [1.9, 13.5]].map(([x, z], k) => u > 1.45 + k * 0.18 && <group key={k}>{[-0.13, 0.13].map((d) => <group key={d}><mesh position={[x + d, 1.0, z]} rotation={[0, 0, -d * 3]} scale={[0.1, 0.06, 0.03]} material={col('eyefar', '#FFE040')}><sphereGeometry args={[1, 12, 10]} /></mesh><Glow p={[x + d, 1.0, z - 0.1]} s={0.6} col="#FFC820" o={0.6} /></group>)}</group>)}
    {n === 16 && <><Beam from={[-1.5, 0.8, 6.8]} to={[-3 + u * 2.6, 0.1, 12]} w={1.1} col="#FFF4D0" o={0.35} /><Beam from={[1.4, 0.8, 6.4]} to={[3.5 - u * 2.4, 0.1, 12.5]} w={1.1} col="#FFF4D0" o={0.35} /></>}
    {day && <><Motes t={t} c={[0, 1, 4]} r={[2, 1, 2]} n={30} col="#FFF4D0" o={0.5} s={0.012} />{n === 20 && t > T.erfunden && <Wesen p={[0.02, 0.12, 0.16]} s={1.15} arms={0.2} eye={1} />}</>}
  </group>;
};
const Stube: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('iw11', paper(), { rough: 0.9, rep: [2, 1] }), fl = tm('if11', wood(), { rough: 0.7, rep: [3, 3] }), trim = tm('itrim11', null, { color: '#E0D0B0', rough: 0.7 }), Z = -1.5;
  const u = t - cutOf(n), rise = smooth(clamp((t - T.gesicht + 0.08) / 0.16));
  const HO: [number, number, number][] = [[1.25, 1.05, 20.0], [1.55, 0.85, 20.2], [1.35, 0.6, 20.4], [1.6, 1.2, 20.6], [1.2, 0.8, 20.8]];
  return <group>
    <Plane p={IP(0, 0, 1)} s={[8, 7]} r={[-Math.PI / 2, 0, 0]} m={fl} />
    {/* Rückwand mit Fensteröffnung x -1.4…-0.4, y 0.75…1.65 */}
    <Box p={IP(-2.7, 1.3, Z)} s={[2.6, 2.6, 0.1]} m={wall} /><Box p={IP(1.8, 1.3, Z)} s={[4.4, 2.6, 0.1]} m={wall} /><Box p={IP(-0.9, 0.375, Z)} s={[1.0, 0.75, 0.1]} m={wall} /><Box p={IP(-0.9, 2.125, Z)} s={[1.0, 0.95, 0.1]} m={wall} />
    <Box p={IP(-3.2, 1.3, 1)} s={[0.1, 2.6, 6]} m={wall} /><Box p={IP(3.2, 1.3, 1)} s={[0.1, 2.6, 6]} m={wall} /><Box p={IP(0, 2.65, 1)} s={[7, 0.1, 7]} m={tm('ceil11', null, { color: '#8A6A48', rough: 0.9 })} />
    {[-0.53, 0.53].map((d) => <Box key={d} p={IP(-0.9 + d, 1.2, Z + 0.06)} s={[0.09, 1.05, 0.08]} m={trim} />)}{[-0.48, 0.48].map((d) => <Box key={d} p={IP(-0.9, 1.2 + d, Z + 0.06)} s={[1.15, 0.09, 0.1]} m={trim} />)}
    {/* draußen */}
    <Plane p={IP(-0.9, 2, -14)} s={[30, 16]} m={col('nsky11', '#3A5C9C')} />{Array.from({ length: 9 }, (_, i) => <Tree key={i} p={IP(-6 + i * 1.3, 0, -9 - rnd(i) * 3)} h={3 + rnd(i + 2) * 2} seed={i * 5} />)}
    <Plane p={IP(0, -0.02, -8)} s={[30, 13]} r={[-Math.PI / 2, 0, 0]} m={tm('gr11false', grass(false), { rough: 0.95, rep: [12, 6] })} />
    <mesh position={IP(-1.9, 3.1, -13)} material={col('moon11', '#F4F2DC')}><sphereGeometry args={[0.55, 20, 16]} /></mesh>
    {/* Tür */}
    <Box p={IP(1.4, 0.78, Z + 0.07)} s={[0.88, 1.56, 0.05]} m={tm('door11', wood(), { rough: 0.8 })} />{[-0.49, 0.49].map((d) => <Box key={d} p={IP(1.4 + d, 0.8, Z + 0.08)} s={[0.1, 1.65, 0.08]} m={trim} />)}<Box p={IP(1.4, 1.61, Z + 0.08)} s={[1.08, 0.1, 0.08]} m={trim} />
    <mesh position={IP(1.72, 0.78, Z + 0.13)} material={tm('knob11', null, { color: '#D8B050', rough: 0.2, metal: 0.9 })}><sphereGeometry args={[0.035, 12, 10]} /></mesh>
    {/* Uhr */}
    <Box p={IP(0.35, 1.36, Z + 0.09)} s={[0.36, 0.62, 0.1]} m={tm('cbox11', null, { color: '#6A3E1E', rough: 0.4 })} /><mesh position={IP(0.35, 1.47, Z + 0.15)} material={bm('clk11', () => new THREE.MeshBasicMaterial({ map: clockTex(), transparent: true }))}><planeGeometry args={[0.31, 0.31]} /></mesh>
    <group position={IP(0.35, 1.47, Z + 0.156)} rotation={[0, 0, -((n === 17 ? 3.5 : 8) / 12) * Math.PI * 2]}><Box p={[0, 0.035, 0]} s={[0.013, 0.08, 0.003]} m={col('hand11', '#1E1410')} cast={false} /></group>
    <group position={IP(0.35, 1.47, Z + 0.158)} rotation={[0, 0, n === 17 ? Math.PI : 0]}><Box p={[0, 0.05, 0]} s={[0.009, 0.115, 0.003]} m={col('hand11', '#1E1410')} cast={false} /></group>
    <group position={IP(0.35, 1.29, Z + 0.15)} rotation={[0, 0, 0.35 * Math.sin(t * Math.PI * 2)]}><Box p={[0, -0.09, 0]} s={[0.008, 0.16, 0.004]} m={tm('knob11', null, { color: '#D8B050', rough: 0.2, metal: 0.9 })} /><mesh position={[0, -0.17, 0]} material={tm('knob11', null, { color: '#D8B050', rough: 0.2, metal: 0.9 })}><sphereGeometry args={[0.028, 12, 10]} /></mesh></group>
    {n === 5 && <><Box p={IP(0, 0.5, -0.15)} s={[1.3, 0.06, 0.7]} m={fl} />{[-0.55, 0.55].map((x) => <Box key={x} p={IP(x, 0.25, -0.15)} s={[0.07, 0.5, 0.5]} m={fl} />)}<mesh position={IP(0, 0.63, -0.15)} material={col('lampg', '#FFE0A0')}><sphereGeometry args={[0.075, 14, 12]} /></mesh><Glow p={IP(0, 0.65, -0.1)} s={1.6} col={WARM} o={0.55} /></>}
    {n === 6 && <Wesen p={IP(-0.9, 0.62 - (1 - rise) * 1.1, -1.85)} s={0.85} arms={0.72} reach={0.2} />}
    {n === 8 && <><Flash t={t} p={IP(-0.12, 0.72, 0.35)} k={0} of={2} s={0.8} /><Flash t={t} p={IP(0.03, 0.74, -0.7)} k={1} of={2} s={0.8} /><Wesen p={IP(-0.95, 0.45, -2.0)} s={0.95} arms={0.8} reach={0.2} /></>}
    {n === 10 && HO.map(([x, y, a], k) => t >= a && <group key={k}><mesh position={IP(x, y, Z + 0.1)} material={col('holel', '#E8F4FF')}><circleGeometry args={[0.035, 9]} /></mesh><Glow p={IP(x, y, Z + 0.14)} s={0.35} col="#A8C8FF" o={0.8} /><Beam from={IP(x, y, Z + 0.1)} to={IP(x + (x - 1.3) * 1.6, y - 0.55, 1.3)} w={0.17} col="#BCD4FF" o={0.45} /><Sparks t={t} t0={a} p={IP(x, y, Z + 0.15)} n={16} c="#FFB060" v={1.8} /></group>)}
    {n === 18 && [[-0.9, 0.62, -1.85, T.wieder, 0.85], [-1.22, 0.5, -2.3, T.wieder + 0.16, 0.8], [-0.56, 0.5, -2.35, T.wieder + 0.28, 0.8], [-0.95, 0.95, -3.4, T.wieder + 0.5, 0.95], [-1.35, 0.8, -3.7, T.wieder + 0.62, 0.95]].map(([x, y, z, a, s], k) => t >= a - 0.1 && <Wesen key={k} p={IP(x, y, z)} s={s} eye={t >= a ? 1 : 0} arms={k === 0 ? 0.25 + 0.5 * smooth(clamp((t - T.familie) / 0.1)) : 0.2} reach={0.2} />)}
    {n === 17 && u >= 0 && <Glow p={IP(0.7, 1.9, -0.9)} s={1.6} col={WARM} o={t > T.weg ? 0.1 : 0.4} />}
  </group>;
};
const Strasse: React.FC<{ t: number }> = ({ t }) => { const o = roadOff(t), x = 0; const wrap = (v: number, L: number) => (((v - o) % L) + L) % L - L / 2; return <group>
  <Plane p={RP(-(o % 3.75), 0, 0)} s={[300, 200]} r={[-Math.PI / 2, 0, 0]} m={tm('grs11', grass(false), { rough: 0.95, rep: [80, 60] })} /><Plane p={RP(-(o % (300 / 90)), 0.006, 0)} s={[300, 3.4]} r={[-Math.PI / 2, 0, 0]} m={tm('road11', dirt(), { rough: 0.95, rep: [90, 1] })} />
  {Array.from({ length: 40 }, (_, i) => <Tree key={i} p={RP(wrap(i * 2, 80), 0, -4.5 - rnd(i) * 6)} h={3 + rnd(i + 5) * 2.5} seed={i * 3} />)}{Array.from({ length: 46 }, (_, i) => <Box key={'p' + i} p={RP(wrap(i * 1.6, 73.6), 0.35, -2.4)} s={[0.09, 0.7, 0.09]} m={tm('fence11', null, { color: '#B8B0A0', rough: 0.9 })} />)}
  <mesh position={RP(-22, 17, -36)} material={col('moon11', '#F4F2DC')}><sphereGeometry args={[2.2, 24, 18]} /></mesh>
  <Auto t={t} p={RP(x, 0.05 * Math.abs(Math.sin(t * 26)), 0)} spin={t * 30} /><Beam from={RP(x + 1.6, 0.6, 0.3)} to={RP(x + 5, 0.1, 0.4)} w={0.9} col="#FFF0C0" o={0.25} />
  {[0, 1].map((k) => <Wesen key={k} p={RP(-3.6 - k * 1.5 - (t - cutOf(13)) * 0.8, Math.abs(Math.sin(t * 9 + k)) * 0.5, 0.5 - k * 1.3)} ry={Math.PI / 2 - 0.4} arms={0.9} reach={0.3} run={t * 18 + k} />)}
  {Array.from({ length: 22 }, (_, i) => { const a = (t * 2.2 + rnd(i)) % 1; return <sprite key={i} position={RP(x - 1.6 - a * 3.4, 0.2 + a * 0.5 * rnd(i + 2), (rnd(i + 4) - 0.5) * 1.4)} scale={[0.4 + a * 1.1, 0.4 + a * 0.8, 1]}><spriteMaterial map={glowTex()} color="#C8B898" transparent opacity={0.3 * (1 - a)} depthWrite={false} /></sprite>; })}
</group>; };

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), g = gunK(t), blink = Math.sin(t * 22) > 0 ? 1 : 0.2;
  const gun = (p: V3) => ({ pos: p, col: '#FFB050', i: 14 * g });
  if (n === 1) return [gun([0, 1.1, 1.4]), { pos: [0, 1.4, 0.9], col: '#FFB060', i: 1.6 }];
  if (n === 2) return [{ pos: [0, 1.1, 1.8], col: '#FFB050', i: 4 + 14 * g }];
  if (n === 3 || n === 7) return [{ pos: [0.8, 1.5, 2.8], col: '#FFD8A0', i: 4 }];
  if (n === 5 || n === 6) return [{ pos: IP(0, 1.7, 0.9), col: '#FFC888', i: 5 }];
  if (n === 8) return [gun(IP(-0.1, 1.0, 0.8)), { pos: IP(0.6, 1.9, 1.4), col: '#FFC888', i: 5 }];
  if (n === 9) return [gun([-1.9, 1.1, 0.9]), { pos: [-1.2, 1.5, 2.2], col: '#FFD8A0', i: 2.5 }];
  if (n === 10) return [{ pos: IP(1.0, 1.7, 0.8), col: '#FFC888', i: 3 + 6 * g }];
  if (n === 11) return [{ pos: [0, 1.6, 2.6], col: '#FFC080', i: 5 + 8 * g }];
  if (n === 13) return [{ pos: RP(3.5, 1.6, 3), col: '#FFE0B0', i: 6 }];
  if (n === 14 || n === 16) return [{ pos: [-2.4, 1.6, 5], col: '#FF4030', i: 7 * blink }, { pos: [2.5, 1.6, 5], col: '#FF4030', i: 7 * (1.2 - blink) }];
  if (n === 15) return [{ pos: [-1.4, 1.2, 1.4], col: '#FFF0D0', i: 2.6 }];
  if (n === 17) return [{ pos: IP(0.8, 1.9, -0.2), col: '#FFC888', i: t > T.weg ? 0.7 : 3 }];
  if (n === 18) return [{ pos: IP(-0.9, 1.7, -0.6), col: '#90B0FF', i: 1.6 }];
  return [];
};
export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t);
  if ([5, 6, 8, 10, 17, 18].includes(n)) return <Stube t={t} n={n} />;
  if (n === 13) return <Strasse t={t} />;
  return <Hof t={t} n={n} />;
};
