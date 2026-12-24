// Die Welt von Dunkle Akte 13: Friedhof, Farm, Diele, Schlafzimmer der Mutter, Büro, Zelle, Gutachten.
// Der Geist ist eine eigene 3D-Figur (weißes Kleid mit hohem Kragen, leere Augenhöhlen). Die Tote ist nur als Umriss unter einem Laken zu sehen, der Sarg ist leer bis auf Licht.
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, T, NIGHTS, cutOf, clamp, smooth, rnd, hitK, night, headTurn, FA, DI, SZ, BU, ZE, GU } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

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
const planks = (k: string, base: string, line: string) => ct('pl13' + k, 512, 512, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 85) { g.fillStyle = `rgba(20,10,6,${r() * 0.22})`; g.fillRect(x, 0, 82, 512); g.fillStyle = line; g.fillRect(x + 82, 0, 4, 512); }
  for (let i = 0; i < 200; i++) { g.strokeStyle = `rgba(20,12,6,${r() * 0.35})`; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + 2, y + 40 + r() * 90); g.stroke(); } });
const shingle = () => ct('shing13', 512, 512, (g, r) => { g.fillStyle = '#3A4A50'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { const v = r() * 26; g.fillStyle = `rgb(${62 + v},${80 + v},${86 + v})`; g.fillRect(x * 46 + (y % 2) * 23, y * 32, 43, 29); } });
const grass = () => ct('grass13', 512, 512, (g, r) => { g.fillStyle = '#5E7A5A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.strokeStyle = r() > 0.5 ? `rgba(20,40,30,${r() * 0.4})` : `rgba(200,225,180,${r() * 0.28})`; g.lineWidth = 1.5; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 9); g.stroke(); } });
const dirt = () => ct('dirt13', 256, 256, (g, r) => { g.fillStyle = '#7A5A3E'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? `rgba(40,24,14,${r() * 0.4})` : `rgba(200,164,120,${r() * 0.28})`; g.fillRect(r() * 256, r() * 256, 4, 3); } });
const paperW = (k: string, a: string, b: string) => ct('wp13' + k, 512, 512, (g, r) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = b; g.fillRect(x, 0, 20, 512); for (let y = 0; y < 512; y += 64) { g.beginPath(); g.arc(x + 42, y + 32, 7, 0, 7); g.fill(); } } for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(20,16,20,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 30, 30); } });
const brick = () => ct('brick13', 512, 512, (g, r) => { g.fillStyle = '#4A5058'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const v = r() * 26; g.fillStyle = `rgb(${108 + v},${116 + v},${124 + v})`; g.fillRect(x * 100 + (y % 2) * 50 + 3, y * 64 + 3, 94, 58); } });
const stoneTex = () => ct('stone13', 256, 384, (g, r) => { g.fillStyle = '#9AA8A8'; g.fillRect(0, 0, 256, 384); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? `rgba(30,40,40,${r() * 0.16})` : `rgba(255,255,255,${r() * 0.12})`; g.fillRect(r() * 256, r() * 384, 5, 4); } g.fillStyle = '#2A3434'; g.fillRect(118, 60, 20, 120); g.fillRect(84, 92, 88, 20); g.font = `700 72px ${SERIF}`; g.textAlign = 'center'; g.fillText('1897', 128, 270); });
// der Schatten des Mannes: eigene Silhouette mit erhobenen Händen
const shadowTex = () => ct('schatten13', 768, 1024, (g) => { g.clearRect(0, 0, 768, 1024); g.filter = 'blur(7px)'; g.fillStyle = '#0A0406'; g.strokeStyle = '#0A0406'; g.lineCap = 'round';
  g.beginPath(); g.ellipse(384, 250, 88, 108, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(330, 330); g.quadraticCurveTo(150, 380, 160, 560); g.lineTo(190, 1024); g.lineTo(578, 1024); g.lineTo(608, 560); g.quadraticCurveTo(618, 380, 438, 330); g.fill();
  for (const d of [-1, 1]) { g.lineWidth = 78; g.beginPath(); g.moveTo(384 + d * 190, 470); g.quadraticCurveTo(384 + d * 330, 420, 384 + d * 270, 220); g.stroke(); g.beginPath(); g.ellipse(384 + d * 262, 178, 50, 58, 0, 0, 7); g.fill(); g.lineWidth = 23; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(384 + d * 262 + k * 18, 150); g.quadraticCurveTo(384 + d * 262 + k * 34, 80, 384 + d * 240 + k * 34, 28 + Math.abs(k) * 16); g.stroke(); } } g.filter = 'none'; });
const report = () => ct('gutachten13', 1024, 1365, (g, r) => { g.fillStyle = '#EFE2C4'; g.fillRect(0, 0, 1024, 1365); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(130,90,40,${r() * 0.06})`; g.fillRect(r() * 1024, r() * 1365, 60, 40); }
  g.strokeStyle = '#5A3A22'; g.lineWidth = 6; g.strokeRect(46, 46, 932, 1273); g.fillStyle = '#2A1A10'; g.textAlign = 'center'; g.font = `700 86px ${SERIF}`; g.fillText('GUTACHTEN', 512, 170); g.font = `400 40px ${SERIF}`; g.fillText('West Virginia · Februar 1897', 512, 232); g.fillRect(130, 262, 764, 4);
  // Halswirbel als schlichte Zeichnung, zwischen 1. und 2. verschoben
  for (let i = 0; i < 6; i++) { const y = 360 + i * 108 + (i ? 34 : 0), x = 512 + (i ? 0 : 74); g.save(); g.translate(x, y); g.rotate(i ? 0 : 0.3); g.fillStyle = '#FFF8E4'; g.strokeStyle = '#3A2616'; g.lineWidth = 7; g.beginPath(); g.roundRect(-92, -38, 184, 76, 26); g.fill(); g.stroke(); for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 128, 6, 46, 22, d * 0.35, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  g.fillStyle = '#4A3020'; for (let y = 1090; y < 1250; y += 44) g.fillRect(150, y, 500 + r() * 220, 5); });
const clockT = () => ct('clock13', 256, 256, (g) => { g.fillStyle = '#F0E6CC'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#4A2A14'; g.lineWidth = 12; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.moveTo(128, 128); g.lineTo(100, 74); g.stroke(); });

const folds = () => ct('falten13', 512, 256, (g, r) => { g.fillStyle = '#C4D6DA'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 26; i++) { const x = i * 19.7 + r() * 6, q = g.createLinearGradient(x, 0, x + 18, 0); q.addColorStop(0, 'rgba(30,60,76,0)'); q.addColorStop(0.5, `rgba(30,60,76,${0.35 + r() * 0.4})`); q.addColorStop(1, 'rgba(30,60,76,0)'); g.fillStyle = q; g.fillRect(x, 70, 18, 186); } const d = g.createLinearGradient(0, 170, 0, 256); d.addColorStop(0, 'rgba(20,50,64,0)'); d.addColorStop(1, 'rgba(20,50,64,0)'); g.fillStyle = d; g.fillRect(0, 0, 512, 256); });
// ---------------------------------------------------------------- Bausteine
const Seg: React.FC<{ a: V3; b: V3; r: number; r2?: number; m: THREE.Material }> = ({ a, b, r, r2, m }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r2 ?? r, r, L, 8]} /></mesh>;
};
// das Wesen: ~0.95 hoch, schaut nach +z. arms 0 hängen … 1 hoch; run = Laufphase; eye = Augenleuchten; ears = aufgestellt

// DER GEIST: ~1.5 hoch, schaut nach +z. head = Drehung nur des Kopfes, reach = Arme nach vorn, point = rechter Arm zeigt
const gownPts = (() => { const p: THREE.Vector2[] = []; ([[0.34, 0], [0.3, 0.16], [0.2, 0.5], [0.13, 0.78], [0.145, 0.95], [0.15, 1.06], [0.07, 1.13], [0.066, 1.2]] as [number, number][]).forEach(([x, y]) => p.push(new THREE.Vector2(x, y))); return p; })();
const Geist: React.FC<{ t: number; p: V3; ry?: number; head?: number; reach?: number; point?: number; s?: number; roll?: number; mouth?: number }> = ({ t, p, ry = 0, head = 0, reach = 0, point = 0, s = 1, roll = 0, mouth = 0.4 }) => {
  const gown = tm('gown13', folds(), { color: '#A8C4CC', rough: 0.9, emissive: '#2A6478', emi: 0.22, side: THREE.DoubleSide, noBump: true }), skin = tm('gskin13', null, { color: '#B4CCD0', rough: 0.7, emissive: '#3A7888', emi: 0.2 }), hair = tm('ghair13', null, { color: '#1E2A34', rough: 0.7 });
  const blk = col('gblk13', '#050A10'), eye = col('geye13', '#D8FFFF'), y0 = 0.05 * Math.sin(t * 2.3);
  const sh = (d: number): V3 => [d * 0.14, 1.04, 0], el = (d: number): V3 => { const k = d > 0 ? Math.max(reach, point) : reach; return [d * (0.24 - 0.06 * k), 0.8 + 0.2 * k, 0.04 + 0.24 * k]; }, ha = (d: number): V3 => { const k = d > 0 ? Math.max(reach, point) : reach; return [d * (0.25 - 0.13 * k), 0.56 + 0.5 * k, 0.06 + 0.52 * k]; };
  return (
    <group position={[p[0], p[1] + y0, p[2]]} rotation={[0, ry, roll]} scale={s}>
      <Glow p={[0, 0.85, -0.3]} s={2.6} col="#50C8E0" o={0.34} />
      <mesh material={gown} castShadow><latheGeometry args={[gownPts, 26]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, w = 0.05 * Math.sin(t * 5 + i * 1.7); return <mesh key={i} position={[Math.sin(a) * 0.31 + w, -0.07, Math.cos(a) * 0.31]} rotation={[Math.PI, a, 0]} material={gown}><coneGeometry args={[0.09, 0.26 + 0.1 * rnd(i), 5]} /></mesh>; })}
      <mesh position={[0, 0.79, 0]} material={tm('band13', null, { color: '#4A6A7A', rough: 0.8 })}><cylinderGeometry args={[0.139, 0.137, 0.06, 24]} /></mesh><mesh position={[0, 1.16, 0]} material={tm('band13', null, { color: '#4A6A7A', rough: 0.8 })}><cylinderGeometry args={[0.069, 0.073, 0.07, 18]} /></mesh>
      {[-1, 1].map((d) => { const h = ha(d), k = d > 0 ? Math.max(reach, point) : reach; return <group key={d}><Seg a={sh(d)} b={el(d)} r={0.05} r2={0.055} m={gown} /><Seg a={el(d)} b={h} r={0.055} r2={0.032} m={gown} /><mesh position={h} scale={[0.034, 0.038, 0.034]} material={skin}><sphereGeometry args={[1, 12, 10]} /></mesh>
        {[-1.5, -0.5, 0.5, 1.5].map((f) => { const curl = d > 0 && point > 0.5 && f !== -0.5; const L = curl ? 0.05 : 0.14; const tip: V3 = k > 0.4 ? [h[0] + f * 0.03, h[1] + (curl ? -0.04 : 0.015), h[2] + L] : [h[0] + f * 0.022, h[1] - L, h[2] + 0.03]; return <Seg key={f} a={[h[0] + f * 0.016, h[1], h[2] + 0.01]} b={tip} r={0.011} r2={0.005} m={skin} />; })}</group>; })}
      {/* Kopf: dreht sich unabhängig vom Körper */}
      <group position={[0, 1.3, 0]} rotation={[0, head, 0]}>
        <mesh scale={[0.135, 0.17, 0.135]} material={skin} castShadow><sphereGeometry args={[1, 26, 20]} /></mesh>
        <mesh position={[0, 0.012, -0.008]} rotation={[-0.62, 0, 0]} scale={[0.15, 0.182, 0.155]} material={hair} castShadow><sphereGeometry args={[1, 28, 20, 0, Math.PI * 2, 0, 1.62]} /></mesh>
        <mesh position={[0, -0.03, -0.045]} scale={[0.15, 0.18, 0.115]} material={hair}><sphereGeometry args={[1, 20, 16]} /></mesh>
        {Array.from({ length: 23 }, (_, i) => { const a = 0.72 + (i / 22) * (Math.PI * 2 - 1.44), sw = 0.025 * Math.sin(t * 4 + i), f = Math.cos(a), y = 0.07 - 0.05 * (1 - f) * 0.5; return <group key={i}><Seg a={[Math.sin(a) * 0.112, y + 0.05, f * 0.112]} b={[Math.sin(a) * 0.165, -0.14, f * 0.15]} r={0.036} r2={0.034} m={hair} /><Seg a={[Math.sin(a) * 0.165, -0.13, f * 0.15]} b={[Math.sin(a) * 0.185 + sw, -0.4 - 0.16 * rnd(i), f * 0.17]} r={0.036} r2={0.005} m={hair} /></group>; })}
        {[-1, 1].map((d) => <group key={d}><mesh position={[d * 0.055, 0.02, 0.118]} rotation={[0, d * 0.35, d * -0.25]} scale={[0.036, 0.046, 0.02]} material={blk}><sphereGeometry args={[1, 16, 12]} /></mesh><mesh position={[d * 0.055, 0.018, 0.139]} scale={[0.009, 0.009, 0.005]} material={eye}><sphereGeometry args={[1, 10, 8]} /></mesh><Glow p={[d * 0.055, 0.018, 0.15]} s={0.1} col="#A0F0FF" o={0.8} />
          <Seg a={[d * 0.055, -0.03, 0.13]} b={[d * 0.05, -0.1, 0.118]} r={0.008} r2={0.003} m={blk} /></group>)}
        <mesh position={[0, -0.083, 0.112]} scale={[0.028 + 0.008 * mouth, 0.012 + 0.04 * mouth, 0.02]} material={blk}><sphereGeometry args={[1, 16, 12]} /></mesh>
      </group>
      <Motes t={t} c={[0, 0.7, 0]} r={[0.5, 0.9, 0.4]} n={16} col="#A0F0FF" o={0.6} s={0.018} />
    </group>
  );
};
const Lantern: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => { const m = tm('lat13', null, { color: '#2A2A2A', rough: 0.4, metal: 0.6 }); return <group position={p}><Box p={[0, 0.02, 0]} s={[0.15, 0.04, 0.15]} m={m} /><mesh position={[0, 0.13, 0]} material={col('latg13', '#FFD890')}><cylinderGeometry args={[0.05, 0.06, 0.17, 12]} /></mesh><mesh position={[0, 0.25, 0]} material={m}><coneGeometry args={[0.09, 0.08, 12]} /></mesh><Glow p={[0, 0.14, 0.05]} s={1.3 * k} col="#FFA040" o={0.65} /></group>; };
const Tree: React.FC<{ p: V3; h: number; seed: number }> = ({ p, h, seed }) => { const b = tm('bark13', null, { color: '#2A2E30', rough: 0.95 }); return <group position={p}><mesh position={[0, h / 2, 0]} material={b} castShadow><cylinderGeometry args={[0.05, 0.17, h, 7]} /></mesh>
  {Array.from({ length: 9 }, (_, i) => { const a = rnd(seed + i) * 6.28, y = h * (0.35 + rnd(seed + i + 9) * 0.6), l = h * (0.2 + 0.2 * rnd(seed + i + 4)); const e: V3 = [Math.cos(a) * l, y + l * 0.7, Math.sin(a) * l]; return <group key={i}><Seg a={[0, y, 0]} b={e} r={0.045} r2={0.012} m={b} /><Seg a={[e[0] * 0.6, y + l * 0.42, e[2] * 0.6]} b={[e[0] * 0.6 + 0.3, y + l * 0.9, e[2] * 0.6 - 0.2]} r={0.02} r2={0.005} m={b} /></group>; })}</group>; };
const Nebel: React.FC<{ t: number; o?: number }> = ({ t, o = 0.2 }) => <group>{Array.from({ length: 16 }, (_, i) => <sprite key={i} position={[(rnd(i) - 0.5) * 14 + Math.sin(t * 0.3 + i) * 0.5, 0.25 + rnd(i + 3) * 0.3, -1.5 - rnd(i + 6) * 9]} scale={[4, 1.1, 1]}><spriteMaterial map={glowTex()} color="#90D0D0" transparent opacity={o} depthWrite={false} /></sprite>)}</group>;
const Moon: React.FC<{ p: V3; s?: number }> = ({ p, s = 2.4 }) => <group><mesh position={p} material={col('moon13', '#F0F6E4')}><sphereGeometry args={[s, 24, 18]} /></mesh><Glow p={[p[0], p[1], p[2] + 1]} s={s * 7} col="#A0E8E0" o={0.42} /></group>;

// ---------------------------------------------------------------- Orte
const Friedhof: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const u = t - cutOf(n), day = n === 8, open = n === 14 || n === 15 || n === 18;
  const g = tm('gr13', grass(), { rough: 0.95, rep: [40, 40] }), d = tm('di13', dirt(), { rough: 0.98, rep: [1, 1] }), st = tm('st13', stoneTex(), { rough: 0.9 }), st2 = tm('st213', null, { color: '#8A9898', rough: 0.95 });
  const big: [V3, [number, number]][] = [[[0, 0, 60.95], [240, 120]], [[0, 0, -60.95], [240, 120]], [[-60.45, 0, 0], [120, 1.9]], [[60.45, 0, 0], [120, 1.9]]];
  const lid = smooth(clamp((t - T.offen + 0.05) / 0.22));
  return <group>
    {big.map(([p, s], i) => <mesh key={i} position={p} rotation={[-Math.PI / 2, 0, 0]} material={tm('gr13' + i, grass(), { rough: 0.95, rep: [s[0] / 5, Math.max(0.4, s[1] / 5)] })} receiveShadow><planeGeometry args={s} /></mesh>)}
    {!open && <Plane p={[0, 0.004, 0]} s={[1.0, 2.0]} r={[-Math.PI / 2, 0, 0]} m={d} />}
    {!open ? <mesh position={[0, 0.0, 0]} scale={[0.5, 0.17, 1.02]} material={d} castShadow receiveShadow><sphereGeometry args={[1, 24, 14]} /></mesh> : <group>
      <Box p={[-0.5, -0.65, 0]} s={[0.1, 1.3, 2]} m={d} /><Box p={[0.5, -0.65, 0]} s={[0.1, 1.3, 2]} m={d} /><Box p={[0, -0.65, -1]} s={[1, 1.3, 0.1]} m={d} /><Box p={[0, -0.65, 1]} s={[1, 1.3, 0.1]} m={d} /><Box p={[0, -1.32, 0]} s={[1.1, 0.05, 2.1]} m={d} />
      <mesh position={[1.35, 0, 0.2]} scale={[0.6, 0.42, 0.9]} material={d} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh><mesh position={[-1.4, 0, -0.5]} scale={[0.5, 0.32, 0.8]} material={d} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
      {/* der Sarg: innen nur Licht */}
      {n === 15 && <group position={[0, -1.05, 0]}><Box p={[0, 0, 0]} s={[0.62, 0.4, 1.66]} m={tm('sarg13', planks('s', '#8A5230', 'rgba(20,10,6,0.9)'), { rough: 0.6 })} />{lid > 0 && <><Plane p={[0, 0.205, 0]} s={[0.52, 1.56]} r={[-Math.PI / 2, 0, 0]} m={col('sargl13', '#D8FFFF')} /><Glow p={[0, 0.5, 0]} s={2.2 * lid} col="#70E0F0" o={0.55 * lid} /></>}
        <group position={[-0.31 - 0.25 * lid, 0.23 + 0.5 * lid, 0]} rotation={[0, 0.25 * lid, 1.9 * lid]}><Box p={[0.31, 0, 0]} s={[0.66, 0.05, 1.7]} m={tm('sarg13d', planks('s', '#8A5230', 'rgba(20,10,6,0.9)'), { rough: 0.6 })} /><Box p={[0.31, 0.03, -0.15]} s={[0.07, 0.02, 0.9]} m={tm('cr13', null, { color: '#D8B050', rough: 0.3, metal: 0.8 })} /><Box p={[0.31, 0.03, -0.32]} s={[0.36, 0.02, 0.07]} m={tm('cr13', null, { color: '#D8B050', rough: 0.3, metal: 0.8 })} /></group></group>}
    </group>}
    <Box p={[0, 0.42, -1.25]} s={[0.62, 0.86, 0.12]} m={st} /><mesh position={[0, 0.85, -1.25]} rotation={[Math.PI / 2, 0, 0]} material={st2} castShadow><cylinderGeometry args={[0.31, 0.31, 0.12, 24]} /></mesh>
    {Array.from({ length: 26 }, (_, i) => { const x = ((i % 9) - 4) * 1.7 + rnd(i) * 0.6, z = -3 - Math.floor(i / 9) * 2.2 - rnd(i + 4) * 0.8, r = (rnd(i + 7) - 0.5) * 0.25; return i % 3 === 0 ? <group key={i} position={[x, 0, z]} rotation={[0, 0, r]}><Box p={[0, 0.55, 0]} s={[0.12, 1.1, 0.1]} m={st2} /><Box p={[0, 0.78, 0]} s={[0.56, 0.12, 0.1]} m={st2} /></group> : <group key={i} position={[x, 0, z]} rotation={[0, 0, r]}><Box p={[0, 0.32, 0]} s={[0.5, 0.64, 0.12]} m={st2} /><mesh position={[0, 0.64, 0]} rotation={[Math.PI / 2, 0, 0]} material={st2}><cylinderGeometry args={[0.25, 0.25, 0.12, 18]} /></mesh></group>; })}
    {/* Kapelle */}
    <group position={[-4.6, 0, -14]}><Box p={[0, 1.6, 0]} s={[3.4, 3.2, 5]} m={tm('kap13', planks('k', '#C8D0CC', 'rgba(40,50,50,0.6)'), { rough: 0.9 })} /><mesh position={[0, 3.2, 2.51]} material={tm('kapg13', null, { color: '#B8C4C0', rough: 0.9 })}><shapeGeometry args={[tri(3.4, 1.7)]} /></mesh>{[-1, 1].map((k) => <Box key={k} p={[k * 0.95, 4.02, 0]} s={[2.55, 0.1, 5.4]} r={[0, 0, -k * 0.785]} m={tm('kapr13', shingle(), { rep: [2, 2] })} />)}
      <Box p={[0, 4.9, 1.9]} s={[0.9, 2.2, 0.9]} m={tm('kapg13', null, { color: '#B8C4C0', rough: 0.9 })} /><mesh position={[0, 6.8, 1.9]} rotation={[0, Math.PI / 4, 0]} material={tm('kapr13', shingle(), { rep: [2, 2] })}><coneGeometry args={[0.8, 1.7, 4]} /></mesh><Plane p={[0, 1.8, 2.53]} s={[0.6, 1.3]} m={col('kapw13', day ? '#5A5060' : '#FFC870')} />{!day && <Glow p={[0, 1.8, 2.7]} s={3} col="#FFB050" o={0.5} />}</group>
    {Array.from({ length: 20 }, (_, i) => { const x = -13 + (i % 10) * 2.9 + rnd(i); return <Tree key={i} p={[x, 0, -9 - Math.floor(i / 10) * 6 - rnd(i + 2) * 3]} h={4 + rnd(i + 5) * 3} seed={i * 11} />; })}
    <Tree p={[2.6, 0, -2.4]} h={4.2} seed={77} />
    {!day && <Moon p={[7, 17, -45]} s={3} />}<Nebel t={t} o={day ? 0.08 : 0.22} />
    {n === 1 && (() => { const r = 1 - (1 - clamp((t - 0.12) / 0.9)) ** 3; return <><Geist t={t} p={[0, -1.5 + 1.62 * r, 0]} reach={0.9 * (1 - smooth(clamp((t - 1.1) / 0.8))) + 0.1} mouth={0.8} /><Glow p={[0, 0.2, 0.3]} s={3 * (1 - clamp(t / 1.6)) + 0.6} col="#70E0F0" o={0.8} />
      {Array.from({ length: 60 }, (_, i) => { const q = t - 0.15 - rnd(i) * 0.3; if (q < 0 || q > 1.3) return null; const a = rnd(i + 1) * 6.28, y = 0.1 + (2.2 + rnd(i + 2) * 2.4) * q - 4.9 * q * q; return y < 0 ? null : <mesh key={i} position={[Math.cos(a) * (0.35 + q * (0.6 + rnd(i + 4))), y, Math.sin(a) * (0.5 + q)]} rotation={[q * 9, q * 7, 0]} material={d}><boxGeometry args={[0.05 + rnd(i + 5) * 0.07, 0.05, 0.06]} /></mesh>; })}</>; })()}
    {n === 2 && <Geist t={t} p={[0, 0.0, 0]} point={smooth(clamp((t - T.wer + 0.1) / 0.18))} mouth={t > T.wer ? 0.9 : 0.35} roll={0.03 * Math.sin(t * 3)} />}
    {n === 8 && <>{[-0.25, 0.05, 0.28].map((x, i) => <group key={i} position={[x, 0.13, 0.25 + i * 0.12]}><Box p={[0, 0, 0]} s={[0.03, 0.02, 0.3]} r={[0, i - 1, 0]} m={tm('stiel13', null, { color: '#4A7A3A', rough: 0.8 })} /><mesh position={[Math.sin(i - 1) * 0.16, 0.03, 0.15]} material={tm('blume13', null, { color: '#F0F0F0', rough: 0.7 })}><sphereGeometry args={[0.055, 10, 8]} /></mesh></group>)}</>}
    {(n === 14 || n === 15) && <><Lantern p={[-0.62, 0, 1.0]} k={1.3} /><Lantern p={[0.66, 0, -0.85]} k={1.3} /></>}
    {n === 14 && Array.from({ length: 70 }, (_, i) => { const per = 0.7, q = ((t + rnd(i) * per) % per), sd = i % 2 ? 1 : -1, y = (1.8 + rnd(i + 2) * 2.2) * q * 1.7 - 4.9 * q * q; return <mesh key={i} position={[sd * (0.1 + q * (1.1 + rnd(i + 3))), y, (rnd(i + 4) - 0.5) * 0.9 + q * rnd(i + 6) * 1.6]} rotation={[q * 12, q * 9, 0]} material={d}><boxGeometry args={[0.05 + rnd(i + 5) * 0.08, 0.05, 0.06]} /></mesh>; })}
    {n === 18 && <><Geist t={t} p={[0, 0.12, 0]} ry={Math.PI} head={-Math.PI * smooth(clamp((t - T.frei + 0.05) / 0.35))} mouth={t > T.frei ? 0.9 : 0.2} s={1.05} /><Lantern p={[-0.85, 0, 1.1]} /></>}
    {day && u >= 0 && <Glow p={[9, 5, -40]} s={30} col="#FFC080" o={0.5} />}
  </group>;
};
const Farm: React.FC<{ t: number }> = ({ t }) => { const w = tm('fw13', planks('f', '#8A6A4C', 'rgba(30,18,10,0.8)'), { rough: 0.9, rep: [2, 1] }), tr = tm('ftr13', null, { color: '#D8D0B8', rough: 0.8 }), rf = tm('fr13', shingle(), { rough: 0.9, rep: [2, 2] }); const fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7);
  return <group>
    <Plane p={FA(0, 0, 0)} s={[200, 200]} r={[-Math.PI / 2, 0, 0]} m={tm('grf13', grass(), { rough: 0.95, rep: [46, 46] })} /><Plane p={FA(0.4, 0.006, 7)} s={[1.3, 14]} r={[-Math.PI / 2, 0, 0.05]} m={tm('pf13', dirt(), { rep: [1, 8] })} />
    <Box p={FA(0, 1.6, -2)} s={[4, 3.2, 4]} m={w} /><mesh position={FA(0, 3.2, 0.01)} material={w}><shapeGeometry args={[tri(4, 2)]} /></mesh>{[-1, 1].map((k) => <Box key={k} p={FA(k * 1.1, 4.16, -1.9)} s={[3.1, 0.12, 4.6]} r={[0, 0, -k * 0.785]} m={rf} />)}<Box p={FA(1.2, 4.9, -2.6)} s={[0.5, 1.6, 0.5]} m={tm('fk13', brick(), { rep: [0.6, 1.4] })} />
    {([[-1.15, 1.2, 1], [1.15, 1.2, 0], [0, 3.5, 1]] as V3[]).map(([x, y, l], i) => <group key={i}><Plane p={FA(x, y, 0.02)} s={[0.7, 0.9]} m={col('fwin' + l, l ? '#FFC060' : '#20384A')} />{l ? <Glow p={FA(x, y, 0.3)} s={2.4 * fl} col="#FF9A40" o={0.45} /> : null}{[-0.38, 0.38].map((d) => <Box key={d} p={FA(x + d, y, 0.04)} s={[0.08, 1.0, 0.06]} m={tr} />)}{[-0.48, 0, 0.48].map((d) => <Box key={d} p={FA(x, y + d, 0.04)} s={[0.8, d ? 0.08 : 0.04, 0.06]} m={tr} />)}<Box p={FA(x, y, 0.04)} s={[0.04, 0.9, 0.05]} m={tr} /></group>)}
    <Box p={FA(0, 0.9, 0.03)} s={[0.85, 1.8, 0.06]} m={tm('fd13', planks('d', '#5A2E20', 'rgba(20,8,6,0.9)'), { rough: 0.8 })} /><Box p={FA(0, 0.06, 0.5)} s={[1.6, 0.12, 0.9]} m={tr} />
    {Array.from({ length: 26 }, (_, i) => <Tree key={i} p={FA(-15 + i * 1.25 + rnd(i), 0, -7 - rnd(i + 2) * 9)} h={5 + rnd(i + 5) * 3.5} seed={i * 7} />)}<Tree p={FA(-3.6, 0, 2.2)} h={5.4} seed={31} />
    <Moon p={FA(-9, 19, -45)} s={3} /><group position={FA(0, 0, 2)}><Nebel t={t} /></group>
  </group>; };
const Room: React.FC<{ P: (x: number, y: number, z: number) => V3; w: THREE.Material; f: THREE.Material; W?: number; D?: number; H?: number }> = ({ P, w, f, W = 3, D = 2, H = 2.7 }) => <group>
  <Plane p={P(0, 0, 1.5)} s={[W * 2, 8]} r={[-Math.PI / 2, 0, 0]} m={f} /><Box p={P(0, H / 2, -D)} s={[W * 2, H, 0.1]} m={w} />{[-W, W].map((x) => <Box key={x} p={P(x, H / 2, 1.5)} s={[0.1, H, 7]} m={w} />)}<Box p={P(0, H + 0.05, 1.5)} s={[W * 2, 0.1, 7]} m={tm('cl13', null, { color: '#5A4634', rough: 0.9 })} /><Box p={P(0, 0.08, -D + 0.07)} s={[W * 2, 0.16, 0.05]} m={tm('sk13', null, { color: '#4A3020', rough: 0.7 })} /></group>;
const Diele: React.FC<{ t: number; n: number }> = ({ t, n }) => { const wd = tm('dwd13', planks('t', '#7A4A2A', 'rgba(20,10,6,0.85)'), { rough: 0.7 }), sheet = tm('laken13', null, { color: '#F0EEE4', rough: 0.95 }); const sw = n === 7 && t > T.wuetend ? 0.5 * Math.sin((t - T.wuetend) * 9) : 0.05 * Math.sin(t * 2);
  return <group><Room P={DI} w={tm('dw13', paperW('a', '#7E8E6A', 'rgba(60,74,50,0.5)'), { rough: 0.9, rep: [3, 1.4] })} f={tm('df13', planks('b', '#8A5A34', 'rgba(20,10,6,0.85)'), { rough: 0.7, rep: [3, 3] })} />
    {Array.from({ length: 9 }, (_, i) => <Box key={i} p={DI(0.35 + i * 0.27, 0.1 + i * 0.2, -1.45)} s={[0.3, 0.2 + i * 0.0, 0.9]} m={wd} />)}{Array.from({ length: 9 }, (_, i) => <Box key={'g' + i} p={DI(0.35 + i * 0.27, 0.62 + i * 0.2, -1.0)} s={[0.035, 0.86, 0.035]} m={wd} />)}<Seg a={DI(0.2, 0.95, -1.0)} b={DI(2.7, 2.8, -1.0)} r={0.04} m={wd} />
    {n !== 11 && <group position={DI(0.12, 0, 0.35)}>{/* nur ein Umriss unter dem Laken */}<mesh position={[0, 0.08, 0]} scale={[0.72, 0.13, 0.26]} material={sheet} castShadow><sphereGeometry args={[1, 26, 14]} /></mesh><mesh position={[-0.6, 0.1, 0]} scale={[0.17, 0.15, 0.16]} material={sheet}><sphereGeometry args={[1, 18, 12]} /></mesh><mesh position={[0.62, 0.11, 0]} scale={[0.1, 0.16, 0.15]} material={sheet}><sphereGeometry args={[1, 18, 12]} /></mesh><Box p={[0, 0.012, 0]} s={[1.65, 0.02, 0.72]} m={sheet} /></group>}
    {n !== 11 && n !== 6 && <group position={DI(-1.35, 0, 0.1)}><Box p={[0, 0.15, 0]} s={[0.42, 0.26, 0.2]} m={tm('tasche13', null, { color: '#3A2218', rough: 0.5 })} /><Box p={[0, 0.31, 0]} s={[0.16, 0.05, 0.04]} m={tm('tasche13', null, { color: '#3A2218', rough: 0.5 })} /></group>}
    {n !== 11 && <group position={DI(-0.1, 2.65, 0.2)} rotation={[0, 0, sw]}><Box p={[0, -0.22, 0]} s={[0.02, 0.44, 0.02]} m={wd} /><group position={[0, -0.72, 0]}><Lantern p={[0, 0, 0]} /></group></group>}
    {n === 11 && (() => { const q = smooth(clamp((t - cutOf(11)) / 1.6)), z = t > T.genick ? 1 : 0; return <Plane p={DI(0.0, 0.95 + 0.28 * q + 0.03 * Math.sin(t * 3), -0.93)} s={[1.35 + 0.45 * q, 1.8 + 0.6 * q]} m={bm('sch13', () => new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, opacity: 0.8, depthWrite: false }))} ro={3 + z} />; })()}
  </group>; };
const Zimmer: React.FC<{ t: number; n: number }> = ({ t, n }) => { const wd = tm('swd13', planks('z', '#6A4430', 'rgba(20,10,6,0.85)'), { rough: 0.7 }), ln = tm('sln13', null, { color: '#D8E0F0', rough: 0.95 }), q = tm('quilt13', paperW('q', '#8A5A9A', 'rgba(240,210,120,0.75)'), { rough: 0.95, rep: [1.5, 1] });
  const k = night(t), since = t - NIGHTS[k], Z = [[0.95, -1.5, 0.92], [0.85, -0.85, 1.0], [0.6, -0.2, 1.05], [0.38, 0.55, 1.15]][k];
  return <group><Room P={SZ} w={tm('sw13', paperW('b', '#6A7AA8', 'rgba(50,60,110,0.45)'), { rough: 0.9, rep: [3, 1.4] })} f={tm('sf13', planks('c', '#6A5040', 'rgba(20,10,10,0.85)'), { rough: 0.7, rep: [3, 3] })} />
    {/* Fenster mit Mond */}
    <Plane p={SZ(-0.4, 1.6, -1.94)} s={[0.85, 1.0]} m={col('sfen13', '#3A8AA0')} /><mesh position={SZ(-0.3, 1.8, -1.935)} material={col('moon13', '#F0F6E4')}><circleGeometry args={[0.13, 24]} /></mesh>{[-0.45, 0, 0.45].map((d) => <Box key={d} p={SZ(-0.4 + d, 1.6, -1.92)} s={[d ? 0.08 : 0.03, 1.1, 0.05]} m={wd} />)}{[-0.53, 0, 0.53].map((d) => <Box key={d} p={SZ(-0.4, 1.6 + d, -1.92)} s={[0.98, d ? 0.08 : 0.03, 0.05]} m={wd} />)}<Glow p={SZ(-0.4, 1.6, -1.7)} s={2.6} col="#60C0E0" o={0.3} />
    <Box p={SZ(1.35, 1.0, -1.93)} s={[0.95, 2.0, 0.06]} m={col('stuer13', '#0A1018')} />{[-0.52, 0.52].map((d) => <Box key={d} p={SZ(1.35 + d, 1.0, -1.9)} s={[0.1, 2.05, 0.08]} m={wd} />)}<Box p={SZ(1.35, 2.05, -1.9)} s={[1.14, 0.1, 0.08]} m={wd} />
    {n === 9 && <group><Box p={SZ(-0.75, 0.25, 0.1)} s={[1.05, 0.3, 1.9]} m={wd} /><Box p={SZ(-0.75, 0.45, 0.1)} s={[1.0, 0.14, 1.85]} m={ln} /><Box p={SZ(-0.75, 0.55, 0.42)} s={[1.06, 0.16, 1.25]} m={q} /><Box p={SZ(-0.75, 0.75, -0.9)} s={[1.1, 1.2, 0.08]} m={wd} /></group>}
    {(n === 9 || n === 10) && <group position={SZ(-1.6, 0, -0.75)}><Box p={[0, 0.3, 0]} s={[0.4, 0.6, 0.4]} m={wd} /><mesh position={[0, 0.7, 0]} material={ln}><cylinderGeometry args={[0.03, 0.03, 0.2, 10]} /></mesh><mesh position={[0, 0.85, 0]} scale={[0.022, 0.05, 0.022]} material={col('kfl13', '#FFE8A0')}><sphereGeometry args={[1, 10, 8]} /></mesh><Glow p={[0, 0.86, 0.02]} s={0.9 + 0.1 * Math.sin(t * 17)} col="#FFA040" o={0.7} /></group>}
    {n === 9 && <><Geist t={t} p={SZ(Z[0], 0.05, Z[1])} ry={k < 3 ? -0.35 : -0.15} s={Z[2]} reach={[0, 0.15, 0.4, 1][k]} mouth={[0.1, 0.3, 0.5, 1][k]} roll={since < 0.1 ? 0.12 : 0} />{since < 0.09 && <Glow p={SZ(Z[0], 1, Z[1] + 0.3)} s={5} col="#A0F0FF" o={0.75} />}</>}
    {n === 10 && <Geist t={t} p={SZ(-0.05 - 0.12 * smooth(clamp((t - cutOf(10)) / 0.8)), 0.02, -0.42)} s={0.95} ry={-0.1} mouth={0.5} reach={0.2} />}
    {n === 12 && <Geist t={t} p={SZ(0.05, 0, 0)} head={headTurn(t)} mouth={t > T.herum - 0.1 ? 1 : 0.3} s={0.95} />}
  </group>; };
const Buero: React.FC<{ t: number }> = ({ t }) => { const wd = tm('bwd13', planks('x', '#6A3A20', 'rgba(20,10,6,0.85)'), { rough: 0.5 }); const hit = clamp((t - cutOf(13) - 0.98) / 0.35);
  return <group><Room P={BU} w={tm('bw13', paperW('c', '#8A4A3A', 'rgba(60,20,16,0.4)'), { rough: 0.9, rep: [3, 1.4] })} f={tm('bf13', planks('y', '#7A5234', 'rgba(20,10,6,0.85)'), { rough: 0.7, rep: [3, 3] })} />
    <Box p={BU(-0.2, 1.3, -1.8)} s={[3.6, 2.4, 0.3]} m={wd} />{[0.45, 0.95, 1.45, 1.95].map((y) => <group key={y}><Box p={BU(-0.2, y - 0.03, -1.62)} s={[3.5, 0.04, 0.3]} m={wd} />{Array.from({ length: 30 }, (_, i) => rnd(i + y * 9) > 0.08 && <Box key={i} p={BU(-1.85 + i * 0.113, y + 0.17, -1.6)} s={[0.09, 0.3 + rnd(i + y) * 0.09, 0.2]} m={tm('bk13' + (Math.floor(rnd(i * 3 + y) * 5)), null, { color: ['#A03828', '#3A6A5A', '#C89A40', '#3A5078', '#6A4A3A'][Math.floor(rnd(i * 3 + y) * 5)], rough: 0.7 })} />)}</group>)}
    <Box p={BU(0.45, 0.62, 0.05)} s={[1.5, 0.07, 0.75]} m={wd} /><Box p={BU(0.45, 0.3, 0.05)} s={[1.35, 0.6, 0.6]} m={wd} />
    <group position={BU(0.95, 0.66, 0.0)}><mesh position={[0, 0.12, 0]} material={tm('lamp13', null, { color: '#C8A040', rough: 0.3, metal: 0.8 })}><cylinderGeometry args={[0.03, 0.09, 0.24, 14]} /></mesh><mesh position={[0, 0.3, 0]} material={col('lampb13', '#FFF0C0')}><sphereGeometry args={[0.09, 16, 12]} /></mesh><Glow p={[0, 0.3, 0.05]} s={1.7} col={WARM} o={0.6} /></group>
    {Array.from({ length: 7 }, (_, i) => { const up = hit > 0 ? Math.sin(clamp(hit * 1.0) * Math.PI) * (0.15 + 0.35 * rnd(i)) : 0; return <Plane key={i} p={BU(0.0 + rnd(i) * 0.5, 0.665 + i * 0.003 + up, 0.05 + (rnd(i + 3) - 0.5) * 0.4)} s={[0.2, 0.27]} r={[-Math.PI / 2 + up * 1.5, up * 2, rnd(i + 5)]} m={tm('bl13', null, { color: '#F0E8D0', rough: 0.9, side: THREE.DoubleSide })} />; })}
    <Plane p={BU(2.0, 1.9, -1.93)} s={[0.5, 0.5]} m={bm('uhr13', () => new THREE.MeshBasicMaterial({ map: clockT(), transparent: true }))} /></group>; };
const Zelle: React.FC<{ t: number }> = ({ t }) => { const b = tm('zb13', brick(), { rough: 0.95, rep: [3, 1.6] }), ir = tm('zi13', null, { color: '#5A6470', rough: 0.35, metal: 0.8 }); const shut = clamp((t - T.lebenslang + 0.22) / 0.22) ** 2, x = 2.4 * (1 - shut);
  return <group><Room P={ZE} w={b} f={tm('zf13', brick(), { rough: 0.95, rep: [3, 3] })} W={2.2} /><Plane p={ZE(0.9, 2.0, -1.94)} s={[0.6, 0.5]} m={col('zfen13', '#90D8E0')} />{[-0.15, 0, 0.15].map((d) => <Box key={d} p={ZE(0.9 + d, 2.0, -1.92)} s={[0.03, 0.55, 0.03]} m={ir} />)}<Glow p={ZE(0.9, 2.0, -1.7)} s={2.2} col="#90E0F0" o={0.4} /><Box p={ZE(-1.3, 0.45, -1.4)} s={[1.5, 0.08, 0.8]} m={tm('prit13', planks('p', '#7A5A3A', 'rgba(20,10,6,0.8)'), {})} />
    <group position={ZE(x, 0, 1.1)}>{Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-1.2 + i * 0.2, 1.1, 0]} material={ir} castShadow><cylinderGeometry args={[0.024, 0.024, 2.2, 10]} /></mesh>)}{[0.12, 1.42, 2.15].map((y) => <Box key={y} p={[0, y, 0]} s={[2.5, 0.07, 0.06]} m={ir} />)}</group>
    {t > T.lebenslang && t < T.lebenslang + 0.35 && Array.from({ length: 24 }, (_, i) => { const u = t - T.lebenslang, a = rnd(i) * 6.28; return <Glow key={i} p={ZE(-1.2 + Math.cos(a) * u * 3, 1.42 + Math.sin(a) * u * 3 - 3 * u * u, 1.2)} s={0.09} col="#FFD060" o={1 - u / 0.35} />; })}</group>; };
const Gutachten: React.FC<{ t: number }> = ({ t }) => { const k = clamp((t - T.bruch + 0.05) / 0.12); return <group><Plane p={GU(0, -0.02, 0)} s={[6, 6]} r={[-Math.PI / 2, 0, 0]} m={tm('gt13', planks('g', '#5A3420', 'rgba(16,8,4,0.85)'), { rough: 0.5, rep: [2, 2] })} /><Plane p={GU(0, 0.004, 0.05)} s={[0.9, 1.2]} r={[-Math.PI / 2, 0, 0.04]} m={flat('gup13', report())} />
  {k > 0 && <group position={GU(0.035, 0.012, -0.17)} scale={1 + 1.2 * (1 - k)}><mesh rotation={[-Math.PI / 2, 0, 0]} material={col('ring13', '#C8281E')}><ringGeometry args={[0.135, 0.15, 48]} /></mesh></group>}
  <group position={GU(-0.62, 0, -0.35)}><Lantern p={[0, 0, 0]} /></group><group position={GU(0.55, 0.015, 0.25)} rotation={[0, 0.5, 0]}><Box p={[0, 0, 0]} s={[0.02, 0.02, 0.5]} m={tm('fed13', null, { color: '#2A2420', rough: 0.4 })} /></group></group>; };

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), h = hitK(t), fl = 1 + 0.12 * Math.sin(t * 19) * Math.sin(t * 11);
  const cy = '#80E8FF', wa = '#FFB868';
  switch (n) {
    case 1: return [{ pos: [0.9, 1.6, 2.0], col: '#C8F4FF', i: 3 + 8 * h }, { pos: [0, 0.35, 0.9], col: cy, i: 1.1 }];
    case 2: return [{ pos: [0.7, 1.5, 1.5], col: '#C8F4FF', i: 3 + 8 * h }];
    case 3: return [{ pos: FA(0, 1.5, 1.6), col: wa, i: 6 * fl }];
    case 4: case 5: case 6: case 7: return [{ pos: DI(0, 1.75, 0.9), col: wa, i: 6 * fl + (n === 7 ? 8 * h : 0) }, ...(n === 7 ? [{ pos: DI(0.85, 0.5, 0.8), col: '#FF5030', i: 3 * h + (t > T.wuetend ? 2 : 0) }] : [])];
    case 9: { const s = t - NIGHTS[night(t)]; return [{ pos: SZ(0.5, 1.4, 1.3), col: cy, i: 3.5 + 14 * clamp(1 - s / 0.18) }, { pos: SZ(-1.5, 1.1, -0.3), col: wa, i: 2.5 * fl }]; }
    case 10: return [{ pos: SZ(0.4, 1.4, 0.9), col: cy, i: 4 }, { pos: SZ(-1.5, 1.1, 0.6), col: wa, i: 2.5 * fl }];
    case 11: return [{ pos: DI(0, 0.7, 1.6), col: '#FF8A40', i: 9 * fl + 8 * clamp(1 - Math.abs(t - T.genick) / 0.15) }];
    case 12: return [{ pos: SZ(0.6, 1.5, 1.3), col: '#C8F4FF', i: 2.8 }];
    case 13: return [{ pos: BU(0.6, 1.4, 1.2), col: '#FFD090', i: 6 }];
    case 14: case 15: return [{ pos: [-0.5, 0.7, 1.5], col: wa, i: 6 * fl }, { pos: [0.5, 0.6, -0.4], col: wa, i: 2.5 * fl }, ...(n === 15 ? [{ pos: [0, -0.3, 0] as V3, col: cy, i: 5 * smooth(clamp((t - T.offen) / 0.2)) }] : [])];
    case 16: return [{ pos: GU(-0.5, 0.7, 0.2), col: wa, i: 2 * fl }];
    case 17: return [{ pos: ZE(0.4, 1.7, 2.0), col: '#E8F0FF', i: 6 + 8 * h }];
    case 18: return [{ pos: [0.7, 1.7, 2.0], col: cy, i: 4 + 12 * h }, { pos: [-0.8, 0.5, 1.5], col: wa, i: 1.5 * fl }];
  }
  return [];
};
export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t);
  if (n === 3) return <Farm t={t} />;
  if ([4, 5, 6, 7, 11].includes(n)) return <Diele t={t} n={n} />;
  if ([9, 10, 12].includes(n)) return <Zimmer t={t} n={n} />;
  if (n === 13) return <Buero t={t} />;
  if (n === 16) return <Gutachten t={t} />;
  if (n === 17) return <Zelle t={t} />;
  return <Friedhof t={t} n={n} />;
};
