// Die Welt von Dunkle Akte 10: der Bomber in der Nacht über schwarzem Boden, der Stützpunkt mit Leuchtkugeln, das Cockpit (Kompass, Tankanzeige),
// das Wrack in den Dünen (Maschinengewehr, Funkgerät, Thermoskanne), das Tagebuch im Sand, der Marsch, die Halle, das Meer.
// Keine Toten im Bild. Eigenes, generisches Flugzeugmodell (viermotorig, Doppelleitwerk). Materialien nur über tm()/bm().
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, GROUND_Y, BP, CP, DP, DIARY, WP, HP, SEP, SPEED, planeOver, planeAway, paraAt, paraOpen } from './cues';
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
const sandTex = (dark: boolean) => ct('sand10' + (dark ? 'd' : ''), 512, 512, (g, r) => {
  g.fillStyle = dark ? '#14161E' : '#D8B888'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { const y = r() * 512; g.strokeStyle = dark ? `rgba(60,70,100,${0.15 + r() * 0.2})` : `rgba(150,110,70,${0.15 + r() * 0.2})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 6); g.stroke(); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = dark ? `rgba(120,130,170,${r() * 0.08})` : `rgba(255,240,210,${r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 1, 1); }
});
const olive = () => tm('olive10', null, { color: '#5E5A40', rough: 0.7, metal: 0.2 });
const oliveFaded = () => tm('olivef10', null, { color: '#8A7A5A', rough: 0.85, metal: 0.1 });
const metalM = () => tm('metal10', null, { color: '#3A3A3A', rough: 0.4, metal: 0.7 });
const gaugeTex = (kind: 'kompass' | 'tank') => ct('gauge10' + kind, 256, 256, (g) => {
  g.fillStyle = '#0E0E10'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#8A8A8A'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#E8E0C8'; g.strokeStyle = '#E8E0C8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 30px ${FONT}`;
  if (kind === 'kompass') { ['N', 'O', 'S', 'W'].forEach((l, i) => { const a = i * Math.PI / 2 - Math.PI / 2; g.fillText(l, 128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); });
    for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; g.lineWidth = 3; g.beginPath(); g.moveTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.stroke(); } }
  else { g.font = `800 34px ${FONT}`; g.fillStyle = '#E04030'; g.fillText('E', 60, 160); g.fillStyle = '#E8E0C8'; g.fillText('F', 196, 160); g.font = `700 22px ${FONT}`; g.fillText('FUEL', 128, 200);
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.15 - i * 0.1625); g.lineWidth = 4; g.beginPath(); g.moveTo(128 + Math.cos(a) * 90, 128 - Math.sin(a) * 90); g.lineTo(128 + Math.cos(a) * 112, 128 - Math.sin(a) * 112); g.stroke(); } }
});
const diaryTex = (n: number) => ct('diary10' + n, 1024, 640, (g, r) => {
  g.fillStyle = '#5A3A22'; g.fillRect(0, 0, 1024, 640);
  for (const x0 of [24, 524]) { g.fillStyle = '#E8DCBE'; g.fillRect(x0, 24, 476, 592); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,90,50,${r() * 0.07})`; g.fillRect(x0 + r() * 476, 24 + r() * 592, 3, 3); }
    g.strokeStyle = 'rgba(80,90,130,0.35)'; g.lineWidth = 2; for (let y = 80; y < 600; y += 36) { g.beginPath(); g.moveTo(x0 + 20, y); g.lineTo(x0 + 456, y); g.stroke(); } }
  // nachgestellt: unleserliche Bleistiftzeilen und Striche für die Tage
  g.strokeStyle = 'rgba(40,36,34,0.75)'; g.lineWidth = 3;
  for (let L = 0; L < 13; L++) { let x = 50; const y = 74 + L * 36; while (x < 470 - r() * 80) { const w = 20 + r() * 60; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < w; k += 6) g.lineTo(x + k, y - 4 - Math.abs(Math.sin(k * 0.6 + L + x)) * 10); g.stroke(); x += w + 12; } }
  g.lineWidth = 8; g.strokeStyle = 'rgba(40,36,34,0.85)';
  for (let k = 0; k < n; k++) { const x = 600 + (k % 5) * 40 + Math.floor(k / 5) * 230; if (k % 5 === 4) { g.beginPath(); g.moveTo(x - 170, 300); g.lineTo(x + 10, 230); g.stroke(); } else { g.beginPath(); g.moveTo(x, 210); g.lineTo(x + 4, 320); g.stroke(); } }
});
const tagTex = () => ct('tag10', 256, 128, (g) => { g.fillStyle = '#EDE4CE'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2A1E14'; g.lineWidth = 5; g.strokeRect(3, 3, 250, 122); g.fillStyle = '#2A1E14'; g.font = `800 34px ${FONT}`; g.textAlign = 'center'; g.fillText('B-24 · 1943', 128, 56); g.font = `700 26px ${FONT}`; g.fillText('WRACK LIBYEN', 128, 98); });
const seaTex = () => ct('sea10', 512, 512, (g, r) => { g.fillStyle = '#1E2638'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 60; g.strokeStyle = `rgba(${r() > 0.6 ? '200,150,130' : '10,14,24'},${0.12 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); } });

// ---------------------------------------------------------------- Bausteine
// ein viermotoriger Bomber mit Doppelleitwerk (eigenes, vereinfachtes Modell). Nase +x.
const Bomber: React.FC<{ t: number; faded?: boolean; spin?: boolean; lights?: boolean; broken?: boolean }> = ({ t, faded, spin = true, lights, broken }) => {
  const body = faded ? oliveFaded() : olive();
  const glass = tm('glass10', null, { color: '#2A3440', rough: 0.1, metal: 0.4 });
  const prop = bm('prop10', () => new THREE.MeshBasicMaterial({ color: '#202020', transparent: true, opacity: 0.35, depthWrite: false }));
  const tail = <group>
    <Box p={[-5.2, 0.45, 0]} s={[1.2, 0.08, 4.0]} m={body} />
    {[-1, 1].map((sd) => <mesh key={sd} position={[-5.3, 0.95, sd * 2.0]} scale={[0.55, 0.85, 0.05]} material={body}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
  </group>;
  return (
    <group>
      <mesh position={[broken ? 0.3 : 0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={body} castShadow scale={[1, 1, 1.15]}><cylinderGeometry args={[0.55, 0.42, broken ? 4.8 : 9.4, 14]} /></mesh>
      <mesh position={[4.9, 0.05, 0]} material={glass} scale={[0.7, 0.5, 0.5]}><sphereGeometry args={[1, 14, 10]} /></mesh>
      <mesh position={[3.4, 0.55, 0]} material={glass} scale={[0.6, 0.22, 0.4]}><sphereGeometry args={[1, 12, 8]} /></mesh>
      <Box p={[0.8, 0.45, 0]} s={[1.6, 0.12, 15]} m={body} />
      {[-4.2, -1.8, 1.8, 4.2].map((z) => <group key={z} position={[1.9, 0.3, z]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={body}><cylinderGeometry args={[0.3, 0.26, 1.6, 12]} /></mesh>
        <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={metalM()}><cylinderGeometry args={[0.08, 0.12, 0.2, 8]} /></mesh>
        {spin ? <mesh position={[0.95, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={prop}><circleGeometry args={[0.85, 20]} /></mesh>
          : [0, 1, 2].map((b) => <Box key={b} p={[0.93, 0, 0]} s={[0.04, 1.4, 0.12]} r={[b * 2.09 + 0.3, 0, 0.1]} m={metalM()} />)}
      </group>)}
      {!broken && tail}
      {lights && <>
        <Glow p={[0.8, 0.5, 7.6]} s={0.5} col="#40FF60" o={0.8} /><Glow p={[0.8, 0.5, -7.6]} s={0.5} col="#FF4030" o={0.8} />
        {[-4.2, -1.8, 1.8, 4.2].map((z) => <Glow key={z} p={[1.1, 0.3, z]} s={0.7} col="#FF9A50" o={0.35 + 0.15 * Math.sin(t * 30 + z)} />)}
      </>}
    </group>
  );
};
const Ground: React.FC<{ off: number; dark: boolean }> = ({ off, dark }) => {
  const m = tm('grd10' + (dark ? 'd' : ''), sandTex(dark), { rough: 0.95, rep: [30, 30] });
  return <group position={[-(off % 40), GROUND_Y, 0]}><Plane p={[0, 0, 0]} s={[1200, 1200]} r={[-Math.PI / 2, 0, 0]} m={m} /></group>;
};
const Stars: React.FC<{ c: V3; n: number }> = ({ c, n }) => (
  <group>{Array.from({ length: n }, (_, i) => { const a = rnd(i) * 6.28, e = 0.15 + rnd(i + 3) * 1.2; return <Glow key={i} p={[c[0] + Math.cos(a) * Math.cos(e) * 120, c[1] + Math.sin(e) * 120, c[2] + Math.sin(a) * Math.cos(e) * 120]} s={0.6 + rnd(i + 5) * 0.8} col="#DDE6FF" o={0.5 + 0.4 * rnd(i + 7)} />; })}</group>
);
const Dunes: React.FC<{ c: V3; seed: number; n?: number }> = ({ c, seed, n = 40 }) => {
  const m = tm('dune10', null, { color: '#D2AE7C', rough: 0.95 });
  return <group>{Array.from({ length: n }, (_, i) => { const a = rnd(seed + i) * 6.28, d = 14 + rnd(seed + i + 1) * 90, sx = 8 + rnd(i + 3) * 14;
    if (d - sx < 12) return null;
    return <mesh key={i} position={[c[0] + Math.cos(a) * d, -1.2 - rnd(i + 2) * 0.8, c[2] + Math.sin(a) * d]} scale={[sx, 2.2 + rnd(i + 4) * 3.5, 5 + rnd(i + 5) * 8]} rotation={[0, a, 0]} material={m} receiveShadow><sphereGeometry args={[1, 18, 10]} /></mesh>; })}</group>;
};

// ---------------------------------------------------------------- Orte
const Himmel: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const fly = n === 1 || n === 3;
  const pa = n >= 6 ? planeAway(t) : ([0, 0, 0] as V3);
  return (
    <group>
      <Ground off={fly ? t * SPEED : 0} dark />
      <Stars c={[0, 0, 0]} n={110} />
      <Glow p={[-60, 50, -90]} s={14} col="#DDE6FF" o={0.55} />
      <group position={pa} rotation={[0, n >= 6 ? 0.42 : 0, 0]}><Bomber t={t} lights={n !== 7 || t < T.verschwindet} /></group>
      {n === 6 && Array.from({ length: 9 }, (_, k) => { const p = paraAt(t, k), o = paraOpen(t, k); if (t < cutOf(6) + 0.5 + k * 0.28) return null;
        return <mesh key={k} position={[p[0], p[1] + 0.2, p[2]]} scale={[0.75 * o + 0.05, 0.5 * o + 0.05, 0.75 * o + 0.05]} material={tm('chute10', null, { color: '#D8D4C8', rough: 0.9, side: THREE.DoubleSide })}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>; })}
      {Array.from({ length: 14 }, (_, i) => <Glow key={'c' + i} p={[((rnd(i) * 160 - (fly ? t * SPEED * 0.9 : 0)) % 160 + 160) % 160 - 80, -6 - rnd(i + 2) * 10, (rnd(i + 4) - 0.5) * 60]} s={14 + rnd(i + 6) * 10} col="#4A5478" o={0.12} />)}
    </group>
  );
};
const Basis: React.FC<{ t: number }> = ({ t }) => {
  const sand = tm('bsand10', sandTex(true), { rough: 0.95, rep: [30, 30] });
  const tent = tm('tent10', null, { color: '#4A4632', rough: 0.95 });
  return (
    <group>
      <Plane p={BP(0, 0, 0)} s={[400, 400]} r={[-Math.PI / 2, 0, 0]} m={sand} />
      <Stars c={BP(0, 0, 0)} n={110} />
      {Array.from({ length: 24 }, (_, i) => <Glow key={i} p={BP(-40 + i * 3.5, 0.2, -3)} s={0.6} col="#FFD080" o={0.7} />)}
      {Array.from({ length: 24 }, (_, i) => <Glow key={'b' + i} p={BP(-40 + i * 3.5, 0.2, 3)} s={0.6} col="#FFD080" o={0.7} />)}
      {[-14, -9, 9, 15].map((x, i) => <mesh key={i} position={BP(x, 0.9, 8 + (i % 2) * 3)} rotation={[0, 0.3 * i, 0]} material={tent}><coneGeometry args={[1.6, 1.8, 4]} /></mesh>)}
      {/* Leuchtkugeln steigen auf und sinken */}
      {Array.from({ length: 6 }, (_, k) => { const t0 = cutOf(4) + k * 0.75; const u = t - t0; if (u < 0 || u > 4) return null;
        const y = 2 + 14 * Math.sin(Math.min(u / 4, 1) * Math.PI * 0.6) - Math.max(0, u - 2.5) * 2; const x = -6 + k * 2.5;
        return <group key={k}><Glow p={BP(x, y, -2)} s={1.0} col={k % 2 ? '#FF4030' : '#40FF60'} o={0.9 * (1 - u / 4.5)} /><Glow p={BP(x, y, -2)} s={3} col={k % 2 ? '#FF6040' : '#60FF80'} o={0.15} /></group>; })}
      <group position={planeOver(t)} rotation={[0, 0, 0.04]}><Bomber t={t} lights /></group>
    </group>
  );
};
const Cockpit: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const panel = tm('panel10', null, { color: '#1A1A1A', rough: 0.6 });
  const needle = col('needle10', '#F0E8D0');
  const spinA = n === 2 ? t * 2.2 + Math.sin(t * 3.1) * 1.5 : 0.4;
  const fuel = n === 5 ? 0.35 - 0.33 * smooth(clamp((t - cutOf(5)) / (T.leer - cutOf(5) + 0.3))) : 0.35;
  const warn = n === 5 && t > T.leer - 0.1 && Math.sin(t * 14) > 0;
  return (
    <group>
      <Box p={CP(0, 0.95, -0.66)} s={[1.8, 0.5, 0.1]} r={[-0.25, 0, 0]} m={panel} />
      <Box p={CP(0, 0.4, -0.3)} s={[1.8, 0.8, 0.8]} m={panel} />
      {Array.from({ length: 6 }, (_, i) => <Plane key={i} p={CP(-0.75 + i * 0.3, 0.84, -0.59)} s={[0.13, 0.13]} r={[-0.25, 0, 0]} m={flat('g10' + (i % 2 ? 'k' : 't'), gaugeTex(i % 2 ? 'kompass' : 'tank'))} />)}
      <Plane p={CP(-0.25, 1.05, -0.6)} s={[0.24, 0.24]} r={[-0.25, 0, 0]} m={flat('gk10', gaugeTex('kompass'))} />
      <group position={CP(-0.25, 1.051, -0.585)} rotation={[-0.25, 0, 0]}><group rotation={[0, 0, spinA]}><Box p={[0, 0.045, 0.004]} s={[0.012, 0.09, 0.004]} m={col('nred10', '#E04030')} /><Box p={[0, -0.045, 0.004]} s={[0.012, 0.09, 0.004]} m={needle} /></group></group>
      <Plane p={CP(0.25, 1.05, -0.6)} s={[0.24, 0.24]} r={[-0.25, 0, 0]} m={flat('gt10', gaugeTex('tank'))} />
      <group position={CP(0.25, 1.051, -0.585)} rotation={[-0.25, 0, 0]}><group rotation={[0, 0, Math.PI * (0.5 - fuel * 2.6 + 0.65) - Math.PI / 2]}><Box p={[0, 0.05, 0.004]} s={[0.01, 0.1, 0.004]} m={needle} /></group></group>
      <Glow p={CP(0.45, 1.2, -0.55)} s={0.25} col="#FF3020" o={warn ? 0.9 : 0.1} />
      {/* Fensterrahmen, draußen nur Schwärze */}
      {[-0.8, -0.27, 0.27, 0.8].map((x) => <Box key={x} p={CP(x, 1.6, -0.9)} s={[0.05, 0.9, 0.05]} m={panel} />)}
      <Box p={CP(0, 2.05, -0.9)} s={[1.8, 0.05, 0.05]} m={panel} />
      <Plane p={CP(0, 1.6, -1.6)} s={[4, 2]} m={col('outside10', '#04060E')} />
      {Array.from({ length: 10 }, (_, i) => <Glow key={i} p={CP(-1.5 + rnd(i) * 3, 1.4 + rnd(i + 2) * 0.6, -1.55)} s={0.05} col="#DDE6FF" o={0.6} />)}
      <Glow p={CP(0, 1.4, 0.2)} s={1.2} col="#FF6040" o={0.18} />
    </group>
  );
};
const Wrack: React.FC<{ t: number; night: boolean }> = ({ t, night }) => {
  const sand = tm('dsand10', sandTex(false), { rough: 0.95, rep: [40, 40] });
  return (
    <group>
      <Plane p={DP(0, 0, 0)} s={[600, 600]} r={[-Math.PI / 2, 0, 0]} m={sand} />
      <Dunes c={DP(0, 0, 0)} seed={3} />
      {/* Vorderteil */}
      <group position={DP(-1.0, 0.45, 0)} rotation={[0.05, 0, -0.08]}><Bomber t={t} faded spin={false} broken /></group>
      {/* Heck, abgerissen */}
      <group position={DP(4.2, 0.4, 1.4)} rotation={[0, -0.5, 0.06]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={oliveFaded()} scale={[1, 1, 1.1]}><cylinderGeometry args={[0.42, 0.3, 3.6, 12]} /></mesh>
        <Box p={[-1.6, 0.45, 0]} s={[1.2, 0.08, 4.0]} m={oliveFaded()} />
        {[-1, 1].map((sd) => <mesh key={sd} position={[-1.7, 0.95, sd * 2.0]} scale={[0.55, 0.85, 0.05]} material={oliveFaded()}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
      </group>
      {/* Seitenfenster mit Maschinengewehr */}
      <Box p={DP(0.6, 0.62, 0.66)} s={[0.5, 0.3, 0.04]} r={[0.1, 0, 0]} m={col('win10', '#0A0A0A')} />
      {[0, 1].map((k) => <mesh key={k} position={DP(0.6 + k * 0.08, 0.64 - k * 0.06, 1.05)} rotation={[Math.PI / 2 - 0.15, 0, 0.1]} material={tm('gun10', null, { color: '#5A5A5E', rough: 0.35, metal: 0.8 })}><cylinderGeometry args={[0.045, 0.055, 1.1, 10]} /></mesh>)}
      {/* Funkgerät im Sand */}
      <group position={DP(-1.0, 0, 2.4)} rotation={[0, 0.3, 0]}>
        <Box p={[0, 0.2, 0]} s={[0.55, 0.4, 0.35]} m={tm('radio10', null, { color: '#3A3A30', rough: 0.6, metal: 0.3 })} />
        {[-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 0.25, 0.18]} rotation={[Math.PI / 2, 0, 0]} material={metalM()}><cylinderGeometry args={[0.035, 0.035, 0.03, 12]} /></mesh>)}
        <Glow p={[0.18, 0.1, 0.19]} s={0.12} col="#FFB060" o={t > T.funk ? 0.9 : 0.15} />
      </group>
      {/* Thermoskanne mit Becher */}
      <group position={DP(0.5, 0, 2.7)}>
        <mesh position={[0, 0.17, 0]} material={tm('thermos10', null, { color: '#3A5A4A', rough: 0.4, metal: 0.4 })}><cylinderGeometry args={[0.06, 0.065, 0.34, 16]} /></mesh>
        <mesh position={[0.16, 0.035, 0.04]} material={tm('cup10', null, { color: '#9A9A9A', rough: 0.3, metal: 0.8 })}><cylinderGeometry args={[0.05, 0.04, 0.07, 14, 1, true]} /></mesh>
        <mesh position={[0.16, 0.06, 0.04]} rotation={[-Math.PI / 2, 0, 0]} material={tm('tea10', null, { color: '#6A3A18', rough: 0.1 })}><circleGeometry args={[0.046, 14]} /></mesh>
      </group>
      {!night && <Motes t={t} c={DP(0, 0.5, 2)} r={[6, 0.5, 4]} n={40} col="#FFF0D0" o={0.3} s={0.012} />}
      {night && <><Stars c={DP(0, 0, 0)} n={110} /><Glow p={DP(60, 55, -90)} s={14} col="#DDE6FF" o={0.6} /></>}
    </group>
  );
};
const Tagebuch: React.FC<{ t: number }> = ({ t }) => {
  const days = shotNo(t) === 12 ? Math.min(8, Math.floor(clamp((t - cutOf(12) - 1.2) / 2.2) * 8)) : 8;
  return (
    <group>
      <Plane p={[DIARY[0], 0, 0]} s={[40, 40]} r={[-Math.PI / 2, 0, 0]} m={tm('dsand10', sandTex(false), { rough: 0.95, rep: [4, 4] })} />
      <Plane p={[DIARY[0], 0.012, 0]} s={[0.36, 0.225]} r={[-Math.PI / 2, 0, 0.12]} m={flat('diaryM' + days, diaryTex(days))} />
      <mesh position={[DIARY[0] - 0.26, 0.04, 0.1]} rotation={[0, 0.6, 0]} material={tm('cant10', null, { color: '#5A5A3A', rough: 0.8 })} scale={[1, 1, 0.5]}><sphereGeometry args={[0.08, 14, 10]} /></mesh>
      <Motes t={t} c={[DIARY[0], 0.2, 0]} r={[0.5, 0.2, 0.4]} n={20} col="#FFF0D0" o={0.35} s={0.004} />
    </group>
  );
};
const Marsch: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Plane p={WP(0, 0, 0)} s={[600, 600]} r={[-Math.PI / 2, 0, 0]} m={tm('dsand10', sandTex(false), { rough: 0.95, rep: [40, 40] })} />
    <Dunes c={WP(0, 0, 0)} seed={11} n={60} />
    <Glow p={WP(-160, 8, -60)} s={40} col="#FFB070" o={0.6} />
    <Motes t={t} c={WP(-3, 0.6, 1)} r={[8, 0.6, 3]} n={30} col="#FFD8A0" o={0.3} s={0.01} />
  </group>
);
const Halle: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Plane p={HP(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={tm('hfl10', null, { color: '#3A3632', rough: 0.8 })} />
    <Box p={HP(0, 2, -1.4)} s={[8, 4, 0.1]} m={tm('hwall10', null, { color: '#2A2A2C', rough: 0.9 })} />
    <Box p={HP(0, 0.4, 0)} s={[1.4, 0.8, 0.8]} m={tm('crate10', null, { color: '#6A5A3A', rough: 0.9 })} />
    <group position={HP(0, 0.8, 0)}>
      <Box p={[0, 0.17, 0]} s={[0.55, 0.34, 0.35]} m={tm('radio10', null, { color: '#3A3A30', rough: 0.6, metal: 0.3 })} />
      {[-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 0.22, 0.18]} rotation={[Math.PI / 2, 0, 0]} material={metalM()}><cylinderGeometry args={[0.035, 0.035, 0.03, 12]} /></mesh>)}
      <Box p={[0.32, 0.05, 0.2]} s={[0.005, 0.15, 0.005]} m={col('string10', '#D8D0B8')} />
      <Plane p={[0.36, -0.06, 0.2]} s={[0.18, 0.09]} r={[0, -0.3, 0.1]} m={flat('tagM10', tagTex())} />
    </group>
    <Glow p={HP(0.5, 2.4, 0.6)} s={2} col={WARM} o={0.4} />
    <Motes t={t} c={HP(0, 1.2, 0)} r={[1.5, 0.8, 1]} n={24} col="#FFE0B0" o={0.3} s={0.006} />
  </group>
);
const Meer: React.FC<{ t: number }> = ({ t }) => {
  const u = clamp((t - cutOf(16)) / Math.max(0.3, T.meer2 - cutOf(16)));
  const hit = t - T.meer2;
  return (
    <group>
      <Plane p={SEP(0, 0, 0)} s={[600, 600]} r={[-Math.PI / 2, 0, 0]} m={tm('sea10', seaTex(), { rough: 0.3, metal: 0.2, rep: [40, 40] })} />
      <Glow p={SEP(-80, 6, -120)} s={40} col="#FF9060" o={0.5} />
      {hit < 0 && <group position={SEP(-4 + u * 10, 6 - u * 6, -2)} rotation={[0, 0.2, -0.3 * u]} scale={0.6}><Bomber t={t} /></group>}
      {hit >= 0 && <>
        <Glow p={SEP(6, 0.8, -2)} s={4 + hit * 3} col="#E8F0FF" o={Math.max(0, 0.7 - hit * 0.5)} />
        {Array.from({ length: 16 }, (_, i) => { const a = rnd(i) * 6.28, v = 1.5 + rnd(i + 1) * 2; return <Glow key={i} p={SEP(6 + Math.cos(a) * v * hit, Math.max(0, 2.5 * hit - 4 * hit * hit) + 0.2, -2 + Math.sin(a) * v * hit * 0.6)} s={0.5} col="#F0F4FF" o={Math.max(0, 0.8 - hit * 0.6)} />; })}
        <mesh position={SEP(6, 0.02, -2)} rotation={[-Math.PI / 2, 0, 0]} material={bm('ring10', () => new THREE.MeshBasicMaterial({ color: '#D8E0F0', transparent: true, opacity: 0.5, depthWrite: false }))}><ringGeometry args={[0.8 + hit * 2, 1.0 + hit * 2, 32]} /></mesh>
      </>}
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t);
  if (n === 2 || n === 5) return [{ pos: CP(0, 1.5, 0.4), col: '#FF6040', i: 2.4 }, { pos: CP(0, 1.2, -0.2), col: '#FFD8A0', i: 0.8 }];
  if (n === 4) return [{ pos: BP(-2, 8, -2), col: '#80FF90', i: 3 }];
  if (n === 15) return [{ pos: HP(0.5, 2.2, 1.0), col: '#FFC888', i: 3.0 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t);
  return (
    <group>
      {[1, 3, 6, 7].includes(n) && <Himmel t={t} n={n} />}
      {n === 4 && <Basis t={t} />}
      {(n === 2 || n === 5) && <Cockpit t={t} n={n} />}
      {[8, 9, 10, 11, 17].includes(n) && <Wrack t={t} night={n === 17} />}
      {n === 12 && <Tagebuch t={t} />}
      {(n === 13 || n === 14) && <Marsch t={t} />}
      {n === 15 && <Halle t={t} />}
      {n === 16 && <Meer t={t} />}
    </group>
  );
};
