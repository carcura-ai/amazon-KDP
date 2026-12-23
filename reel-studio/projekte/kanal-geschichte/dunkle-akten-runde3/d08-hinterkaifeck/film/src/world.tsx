// Die Welt von Dunkle Akte 08: der einsame Hof am Waldrand (Wohnhaus, Stall, Kamin, Dachluke), die Spur im Schnee,
// die Stube (Tisch, Hängelampe, Zeitung, Schlüsselbrett, Brot, Koffer), der Dachboden, der Stall, die Pinnwand, der Gedenkstein.
// Keine Tat, keine Opfer, kein Blut im Bild. Materialien nur über tm()/bm() (Cache, keine Hooks in Bedingungen).
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, HW, BW, BARN_BACK, PRINT0, SP, TABLE_Y, DP, STP, AP } from './cues';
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
const snowTex = () => ct('snowg8', 512, 512, (g, r) => {
  g.fillStyle = '#E2E8F2'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, R = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(150,165,200,${0.05 + r() * 0.05})`); gr.addColorStop(1, 'rgba(150,165,200,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.5})`; g.fillRect(r() * 512, r() * 512, 1, 1); }
});
const earthTex = () => ct('earth8', 512, 512, (g, r) => {
  g.fillStyle = '#4A4430'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '120,110,60' : '40,34,20'},${r() * 0.35})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 1 + r() * 3); }
});
const plasterTex = () => ct('plaster8', 512, 512, (g, r) => { g.fillStyle = '#CFC6B2'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 3, 3); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(80,70,50,${r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 4 + r() * 30); } });
const shingleTex = () => ct('shingle8', 512, 512, (g, r) => { g.fillStyle = '#2E2620'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 24) for (let x = -(y / 24 % 2) * 16; x < 512; x += 32) { const v = 0.7 + r() * 0.4; g.fillStyle = `rgb(${Math.round(70 * v)},${Math.round(58 * v)},${Math.round(48 * v)})`; g.fillRect(x + 1, y + 1, 30, 22); } });
const plankTex = () => ct('planks8', 512, 512, (g, r) => { g.fillStyle = '#3A2C22'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 42) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(70 * v)},${Math.round(52 * v)})`; g.fillRect(x + 2, 0, 38, 512); } for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 1, 12 + r() * 30); } });
const floorTex = () => ct('floor8', 512, 512, (g, r) => { g.fillStyle = '#3A2A1E'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 46) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(84 * v)},${Math.round(62 * v)},${Math.round(44 * v)})`; g.fillRect(0, y + 2, 512, 42); } for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.14})`; g.fillRect(r() * 512, r() * 512, 14 + r() * 40, 1); } });
const hayTex = () => ct('hay8', 512, 512, (g, r) => { g.fillStyle = '#8A7440'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.strokeStyle = `rgba(${200 + r() * 50},${170 + r() * 50},${90 + r() * 40},${0.3 + r() * 0.4})`; g.lineWidth = 1 + r() * 1.5; const x = r() * 512, y = r() * 512, a = r() * 6.28, l = 10 + r() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
// der Abdruck eines Stiefels: Sohle und Absatz, eingedrückt, Spitze zeigt nach oben – eigene Zeichnung
const bootTex = () => ct('boot8', 128, 256, (g) => {
  g.clearRect(0, 0, 128, 256);
  const halo = g.createRadialGradient(64, 128, 20, 64, 128, 110); halo.addColorStop(0, 'rgba(90,105,150,0.3)'); halo.addColorStop(1, 'rgba(90,105,150,0)'); g.fillStyle = halo; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(64,78,120,0.85)'; g.beginPath(); g.ellipse(64, 78, 40, 62, 0, 0, 7); g.fill();
  g.beginPath(); g.roundRect(34, 160, 60, 70, 20); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4; g.beginPath(); g.ellipse(64, 76, 46, 68, 0, 0, 7); g.stroke();
});
// eine Zeitung: frei erfundener Kopf, kein echtes Blatt
const newsTex = () => ct('news8', 768, 1024, (g, r) => {
  g.fillStyle = '#E6DEC8'; g.fillRect(0, 0, 768, 1024); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(90,70,40,${r() * 0.06})`; g.fillRect(r() * 768, r() * 1024, 3, 3); }
  g.fillStyle = '#1E1A16'; g.textAlign = 'center'; g.font = `700 86px ${SERIF}`; g.fillText('Zeitung', 384, 110);
  g.font = `italic 34px ${SERIF}`; g.fillText('München · März 1922', 384, 160);
  g.fillRect(40, 180, 688, 4); g.fillRect(40, 190, 688, 1);
  for (let c = 0; c < 3; c++) for (let y = 220; y < 990; y += 18) { if (r() < 0.06) { y += 20; continue; } g.fillStyle = `rgba(30,26,22,${0.35 + r() * 0.3})`; g.fillRect(48 + c * 232, y, 200 - (r() < 0.15 ? r() * 80 : 0), 7); }
});
const keyTex = (ghost: boolean) => ct('key8' + (ghost ? 'g' : ''), 128, 256, (g) => {
  g.clearRect(0, 0, 128, 256); g.fillStyle = ghost ? 'rgba(255,235,200,0.22)' : '#9A7A3A'; g.strokeStyle = ghost ? 'rgba(0,0,0,0)' : '#4A3A1A'; g.lineWidth = 4;
  g.beginPath(); g.arc(64, 44, 30, 0, 7); g.fill(); g.stroke(); if (!ghost) { g.fillStyle = 'rgba(0,0,0,0)'; }
  g.fillStyle = ghost ? 'rgba(255,235,200,0.22)' : '#9A7A3A'; g.fillRect(56, 70, 16, 150); g.strokeRect(56, 70, 16, 150);
  g.fillRect(72, 180, 26, 14); g.fillRect(72, 204, 20, 12);
  if (!ghost) { g.fillStyle = '#2A2010'; g.beginPath(); g.arc(64, 44, 12, 0, 7); g.fill(); }
});
// die Pinnwand: rund hundert Karten mit Umrissen, in der Mitte ein Fragezeichen
const boardTex = () => ct('board8', 1024, 1024, (g, r) => {
  g.fillStyle = '#A8784A'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,35,15' : '220,180,120'},${r() * 0.3})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  for (let i = 0; i < 100; i++) {
    const cx = 40 + (i % 10) * 98 + (rnd(i) - 0.5) * 14, cy = 40 + Math.floor(i / 10) * 98 + (rnd(i + 50) - 0.5) * 14;
    if (Math.abs(cx - 512) < 150 && Math.abs(cy - 512) < 150) continue;
    g.save(); g.translate(cx + 30, cy + 34); g.rotate((rnd(i + 9) - 0.5) * 0.2);
    g.fillStyle = '#EDE4CE'; g.fillRect(-30, -34, 60, 68); g.fillStyle = '#4A4038'; g.beginPath(); g.arc(0, -8, 11, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 18, 18, 12, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#B82A1E'; g.beginPath(); g.arc(0, -28, 4, 0, 7); g.fill(); g.restore();
  }
  g.fillStyle = '#EDE4CE'; g.fillRect(392, 382, 240, 280); g.strokeStyle = '#2A1E14'; g.lineWidth = 6; g.strokeRect(392, 382, 240, 280);
  g.fillStyle = '#9A1E14'; g.font = `800 210px ${FONT}`; g.textAlign = 'center'; g.fillText('?', 512, 600);
  g.fillStyle = '#2A1E14'; g.font = `800 30px ${FONT}`; g.fillText('TÄTER', 512, 645);
});
const steleTex = () => ct('stele8', 256, 512, (g, r) => {
  g.fillStyle = '#6A6A6E'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.08})`; g.fillRect(r() * 256, r() * 512, 2, 2); }
  g.strokeStyle = 'rgba(20,20,24,0.8)'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 90); g.lineTo(128, 210); g.moveTo(88, 130); g.lineTo(168, 130); g.stroke();
  g.fillStyle = 'rgba(20,20,24,0.85)'; g.font = `700 64px ${SERIF}`; g.textAlign = 'center'; g.fillText('1922', 128, 310);
});

// ---------------------------------------------------------------- Bausteine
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
const Forest: React.FC<{ snow: boolean }> = ({ snow }) => (
  <group>
    {Array.from({ length: 70 }, (_, i) => { const x = -26 + (i % 35) * 1.6 + rnd(i) * 1.2, z = -9.5 - Math.floor(i / 35) * 4 - rnd(i + 3) * 4, h = 5 + rnd(i + 7) * 4;
      return rnd(i + 11) < 0.7 ? <Spruce key={i} p={[x, 0, z]} h={h} snow={snow} /> : <Tree key={i} p={[x, 0, z]} h={h * 0.8} seed={i * 7} />; })}
    {Array.from({ length: 40 }, (_, i) => <Spruce key={'b' + i} p={[-30 + i * 1.6 + rnd(i + 40) * 1.4, 0, -20 - rnd(i + 41) * 8]} h={6 + rnd(i + 42) * 4} snow={snow} />)}
  </group>
);
const Snowfall: React.FC<{ t: number; c: V3; r: V3; n: number; s?: number }> = ({ t, c, r, n, s = 0.05 }) => {
  const mat = bm('flake8', () => new THREE.MeshBasicMaterial({ map: glowTex(), color: '#E8EEFF', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const H = 2 * r[1], y = c[1] + r[1] - (((t * (0.4 + rnd(i) * 0.4) + rnd(i + 1) * H) % H + H) % H);
        return <mesh key={i} position={[c[0] + (rnd(i + 2) - 0.5) * 2 * r[0] + 0.15 * Math.sin(t + i), y, c[2] + (rnd(i + 3) - 0.5) * 2 * r[2]]} material={mat} scale={s * (0.5 + rnd(i + 4))}><planeGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};
const Smoke: React.FC<{ t: number; p: V3; k: number }> = ({ t, p, k }) => (
  <group>
    {Array.from({ length: 22 }, (_, i) => { const life = 6, u = (((t * 0.8 + i * (life / 22)) % life) + life) % life / life;
      return <Glow key={i} p={[p[0] + u * 2.2 + Math.sin(t * 0.7 + i) * 0.25 * u, p[1] + u * 4.5, p[2] - u * 0.6]} s={0.5 + u * 2.2} col="#A8AEB8" o={k * 0.32 * (1 - u) * Math.min(1, u * 6)} />; })}
  </group>
);
// das Hofgebäude: Wohnhaus links, Stall rechts
const Farm: React.FC<{ t: number; lit: number; smoke: number; doorWarm: boolean; gate: number; snow: boolean }> = ({ t, lit, smoke, doorWarm, gate, snow }) => {
  const wall = tm('fwall8', plasterTex(), { rough: 0.95, rep: [3, 1] });
  const roof = tm('froof8', shingleTex(), { rough: 0.9, rep: [4, 3] });
  const snowM = tm('fsnow8', snowTex(), { rough: 0.9 });
  const plank = tm('fplank8', plankTex(), { rough: 0.9, rep: [4, 1] });
  const dark = tm('fdark8', null, { color: '#14161C', rough: 0.4 });
  const door = tm('fdoor8', null, { color: '#2E2218', rough: 0.7 });
  const win = col('fwin8', '#FFC070');
  const gap = col('fgap8', '#030304');
  const roofs = (cx: number, w: number, h: number, d: number, rise: number, key: string) => {
    const sl = Math.hypot(d / 2 + 0.3, rise), ang = Math.atan2(rise, d / 2 + 0.3);
    return [-1, 1].map((sd) => <group key={key + sd}>
      <Box p={[cx, h + rise / 2, sd * (d / 4 + 0.08)]} s={[w + 0.5, 0.2, sl]} r={[sd * ang, 0, 0]} m={roof} />
      {snow && <Box p={[cx, h + rise / 2 + 0.12, sd * (d / 4 + 0.07)]} s={[w + 0.52, 0.06, sl]} r={[sd * ang, 0, 0]} m={snowM} />}
    </group>);
  };
  const d = 5, rH = 2.0, rB = 2.2;
  return (
    <group>
      {/* Wohnhaus */}
      <Box p={[0, HW / 2, 0]} s={[7, HW, d]} m={wall} />
      {roofs(0, 7, HW, d, rH, 'h')}
      <mesh position={[-3.5, HW, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall}><shapeGeometry args={[tri(d, rH)]} /></mesh>
      <Box p={[1.5, HW + rH * 0.75, -0.6]} s={[0.5, 1.6, 0.5]} m={tm('chim8', null, { color: '#5A4E46', rough: 0.9 })} />
      {/* Dachluke vorn */}
      <Box p={[-1.5, HW + rH * 0.55, d / 4 + 0.2]} s={[0.7, 0.08, 0.55]} r={[Math.atan2(rH, d / 2 + 0.3), 0, 0]} m={dark} />
      {/* Fenster und Tür vorn */}
      {[0.9, 2.5].map((x) => <group key={x}>
        <Plane p={[x, 1.55, d / 2 + 0.012]} s={[0.75, 0.85]} m={lit > 0.5 ? win : dark} />
        {lit > 0.5 && <Glow p={[x, 1.55, d / 2 + 0.25]} s={1.3} col={WARM} o={0.5} />}
        <Box p={[x, 1.55, d / 2 + 0.03]} s={[0.06, 0.85, 0.04]} m={door} /><Box p={[x, 1.55, d / 2 + 0.03]} s={[0.75, 0.05, 0.04]} m={door} />
      </group>)}
      {[-2.6].map((x) => <Plane key={x} p={[x, 1.55, d / 2 + 0.012]} s={[0.75, 0.85]} m={dark} />)}
      <Plane p={[-1.0, 1.0, d / 2 + 0.012]} s={[1.0, 2.0]} m={doorWarm ? win : door} />
      {doorWarm && <Glow p={[-1.0, 1.2, d / 2 + 0.4]} s={2.2} col={WARM} o={0.45} />}
      {/* Stall */}
      <Box p={[7.25, BW / 2, 0]} s={[7.5, BW, d]} m={plank} />
      {roofs(7.25, 7.5, BW, d, rB, 'b')}
      <mesh position={[11, BW, 0]} rotation={[0, Math.PI / 2, 0]} material={plank}><shapeGeometry args={[tri(d, rB)]} /></mesh>
      {/* Stalltor vorn, zwei Flügel; „gate“ öffnet den rechten einen Spalt */}
      <Plane p={[7.5, 1.4, d / 2 + 0.01]} s={[2.6, 2.8]} m={gap} />
      <Box p={[6.85, 1.4, d / 2 + 0.05]} s={[1.3, 2.8, 0.08]} m={door} />
      <group position={[8.8, 1.4, d / 2 + 0.05]} rotation={[0, -gate, 0]}><Box p={[-0.65, 0, 0]} s={[1.3, 2.8, 0.08]} m={door} /></group>
      {/* hintere Stalltür zum Wald */}
      <Box p={[BARN_BACK[0], 1.0, -d / 2 - 0.04]} s={[1.0, 2.0, 0.08]} m={door} />
      {smoke > 0 && <Smoke t={t} p={[1.5, HW + rH * 0.75 + 0.9, -0.6]} k={smoke} />}
    </group>
  );
};
// die Spur: Stiefel aus dem Wald zur hinteren Stalltür, keine zurück
const PRINTS: { p: V3; rz: number }[] = (() => {
  const out: { p: V3; rz: number }[] = [];
  const ax = BARN_BACK[0] - PRINT0[0], az = (BARN_BACK[2] - 0.35) - PRINT0[2], L = Math.hypot(ax, az), dx = ax / L, dz = az / L;
  const rz = Math.atan2(-dx, -dz);
  for (let k = 0, s = 0; s < L; k++, s += 0.38) { const side = k % 2 ? 0.11 : -0.11; out.push({ p: [PRINT0[0] + dx * s - dz * side + Math.sin(s * 0.4) * 0.15, 0.008, PRINT0[2] + dz * s + dx * side], rz: rz + (rnd(k) - 0.5) * 0.12 }); }
  return out;
})();
const Prints: React.FC = () => {
  const m = bm('bootm8', () => new THREE.MeshBasicMaterial({ map: bootTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }));
  return <group>{PRINTS.map((q, i) => <mesh key={i} position={q.p} rotation={[-Math.PI / 2, 0, q.rz]} material={m} renderOrder={2}><planeGeometry args={[0.16, 0.32]} /></mesh>)}</group>;
};

// ---------------------------------------------------------------- Orte
const Aussen: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const herbst = n === 8;
  const ground = herbst ? tm('earthg8', earthTex(), { rough: 0.95, rep: [30, 30] }) : tm('snowgr8', snowTex(), { rough: 0.9, rep: [30, 30] });
  const lit = n === 1 ? 1 : n === 9 ? 1 : n === 10 ? (t < T.tot ? 1 : 0) : 0;
  const night = todOf(n) === 'nacht';
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[240, 240]} r={[-Math.PI / 2, 0, 0]} m={ground} />
      <Farm t={t} lit={lit} smoke={n === 14 ? 1 : 0} doorWarm={n === 9} gate={n === 15 ? 0.22 : 0} snow={!herbst} />
      <Forest snow={!herbst} />
      {(n === 2 || n === 3) && <Prints />}
      {n === 9 && <group position={[-0.6, 0, 0]}><Box p={[0, 0.2, 0]} s={[0.01, 0.01, 0.01]} m={col('nil8', '#000')} /></group>}
      {night && <Snowfall t={t} c={[3, 3, 8]} r={[9, 3, 9]} n={220} s={0.05} />}
      {night && <Glow p={[-20, 22, -50]} s={7} col="#DDE6FF" o={0.6} />}
      {!night && <Motes t={t} c={[4, 1.6, 4]} r={[6, 1.4, 5]} n={30} col="#FFFFFF" o={herbst ? 0.15 : 0.3} s={0.012} />}
    </group>
  );
};
const Gedenk: React.FC<{ t: number }> = ({ t }) => {
  const snow = tm('snowgr8', snowTex(), { rough: 0.9, rep: [30, 30] });
  const st = tm('stele8m', steleTex(), { rough: 0.9, noBump: true });
  const stone = tm('stele8s', null, { color: '#5E5E62', rough: 0.9 });
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[240, 240]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      <Forest snow />
      <Box p={[0, 0.7, 0]} s={[0.6, 1.4, 0.2]} m={stone} />
      <Plane p={[0, 0.7, 0.101]} s={[0.6, 1.4]} m={st} />
      <Box p={[0, 1.43, 0]} s={[0.64, 0.06, 0.24]} m={tm('fsnow8', snowTex(), { rough: 0.9 })} />
      <Snowfall t={t} c={[0, 2, 4]} r={[4, 2, 5]} n={140} s={0.04} />
    </group>
  );
};
const Stube: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('sw8', plasterTex(), { rough: 0.95, rep: [2, 1] });
  const floor = tm('sf8', floorTex(), { rough: 0.8, rep: [2, 2] });
  const wood = tm('swood8', null, { color: '#4A3424', rough: 0.6 });
  const beam = tm('sbeam8', null, { color: '#2A1E16', rough: 0.8 });
  const lampOn = n === 4 || n === 6 || n === 7;
  const sway = n === 4 ? 0.12 * Math.sin((t - T.schritte) * 3.2) * Math.exp(-Math.max(0, t - T.schritte) * 0.4) * (t > T.schritte ? 1 : 0) : 0;
  const bread = n === 13 ? 1 - 0.65 * smooth(clamp((t - cutOf(13) - 0.3) / 1.4)) : 1;
  return (
    <group>
      <Plane p={SP(0, 0, 0)} s={[6, 5]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={SP(0, 1.3, -2.05)} s={[5.2, 2.6, 0.1]} m={wall} />
      <Box p={SP(-2.55, 1.3, 0)} s={[0.1, 2.6, 4.2]} m={wall} />
      <Box p={SP(2.55, 1.3, 0)} s={[0.1, 2.6, 4.2]} m={wall} />
      <Box p={SP(0, 2.62, 0)} s={[5.2, 0.06, 4.2]} m={beam} />
      {[-1.6, -0.5, 0.6, 1.7].map((z) => <Box key={z} p={SP(0, 2.5, z * 0.9)} s={[5.1, 0.16, 0.18]} m={beam} />)}
      {/* Fenster rechts mit Mondlicht */}
      <Plane p={SP(2.49, 1.5, -0.4)} s={[0.9, 0.8]} r={[0, -Math.PI / 2, 0]} m={col('swin8', lampOn ? '#1A2238' : '#3A4A70')} />
      {/* Tisch, Bank */}
      <Box p={SP(0, TABLE_Y - 0.03, 0)} s={[1.9, 0.06, 1.0]} m={wood} />
      {[[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]].map(([x, z]) => <Box key={x + '' + z} p={SP(x, TABLE_Y / 2, z)} s={[0.07, TABLE_Y, 0.07]} m={wood} />)}
      <Box p={SP(0, 0.42, -0.85)} s={[1.9, 0.06, 0.35]} m={wood} />
      {/* Hängelampe */}
      <group position={SP(0, 2.5, 0)} rotation={[sway, 0, 0]}>
        <Box p={[0, -0.25, 0]} s={[0.02, 0.5, 0.02]} m={beam} />
        <mesh position={[0, -0.55, 0]} material={tm('slamp8', null, { color: '#3A3020', rough: 0.4, emissive: lampOn ? '#FFB060' : '#000000', emi: lampOn ? 0.8 : 0 })}><coneGeometry args={[0.2, 0.16, 16, 1, true]} /></mesh>
        {lampOn && <Glow p={[0, -0.62, 0]} s={1.4} col={WARM} o={0.6} />}
      </group>
      {/* Schlüsselbrett: ein Schlüssel, ein leerer Haken mit hellem Abdruck */}
      <Box p={SP(-2.2, 1.45, -1.98)} s={[0.6, 0.3, 0.03]} m={wood} />
      {[-2.35, -2.05].map((x) => <mesh key={x} position={SP(x, 1.5, -1.94)} rotation={[Math.PI / 2, 0, 0]} material={tm('hook8', null, { color: '#2A2A2A', rough: 0.4, metal: 0.6 })}><cylinderGeometry args={[0.008, 0.008, 0.06, 6]} /></mesh>)}
      <Plane p={SP(-2.35, 1.42, -1.955)} s={[0.07, 0.14]} m={bm('keym8', () => new THREE.MeshBasicMaterial({ map: keyTex(false), transparent: true, alphaTest: 0.1, toneMapped: false }))} />
      <Plane p={SP(-2.05, 1.42, -1.962)} s={[0.07, 0.14]} m={bm('keyg8', () => new THREE.MeshBasicMaterial({ map: keyTex(true), transparent: true, depthWrite: false, toneMapped: false }))} />
      {/* Zeitung */}
      {(n === 6 || n === 4) && <Plane p={SP(0.3, TABLE_Y + 0.004, 0.05)} s={[0.36, 0.48]} r={[-Math.PI / 2, 0, 0.18]} m={flat('news8m', newsTex())} />}
      {/* Brot mit Messer */}
      {(n === 13 || n === 4) && <group position={SP(-0.5, TABLE_Y, -0.15)}>
        <Box p={[0, 0.005, 0]} s={[0.4, 0.01, 0.3]} m={wood} />
        <mesh position={[-0.08 + 0.08 * (1 - bread), 0.06, 0]} scale={[0.15 * bread, 0.07, 0.1]} material={tm('bread8', null, { color: '#8A5A2E', rough: 0.85 })}><sphereGeometry args={[1, 16, 12]} /></mesh>
        <Box p={[0.12, 0.012, 0.06]} s={[0.18, 0.004, 0.025]} r={[0, 0.4, 0]} m={tm('knife8', null, { color: '#9A9EA4', rough: 0.3, metal: 0.8 })} />
        {Array.from({ length: n === 13 ? Math.round(12 * (1 - bread) / 0.65) : 0 }, (_, i) => <Box key={i} p={[0.05 + rnd(i) * 0.15, 0.014, (rnd(i + 5) - 0.5) * 0.2]} s={[0.012, 0.008, 0.01]} m={tm('crumb8', null, { color: '#B07A44', rough: 0.9 })} />)}
      </group>}
      {/* Tür und der Koffer der neuen Magd */}
      <Box p={SP(1.9, 1.0, -2.0)} s={[0.9, 2.0, 0.06]} m={tm('sdoor8', null, { color: '#2E2218', rough: 0.7 })} />
      {n === 11 && <group position={SP(1.9, 0, -1.55)} rotation={[0, 0.25, 0]}>
        <Box p={[0, 0.22, 0]} s={[0.6, 0.42, 0.2]} m={tm('case8', null, { color: '#5A3A22', rough: 0.6 })} />
        <Box p={[0, 0.22, 0]} s={[0.04, 0.43, 0.21]} m={tm('strap8', null, { color: '#2A1A10', rough: 0.6 })} />
        <Box p={[0, 0.46, 0]} s={[0.16, 0.03, 0.04]} m={tm('strap8', null, { color: '#2A1A10', rough: 0.6 })} />
      </group>}
      {/* auf „Schritte“ rieselt Staub von der Decke */}
      {n === 4 && t > T.schritte && Array.from({ length: 36 }, (_, i) => { const t0 = T.schritte + rnd(i) * 1.6, u = t - t0; if (u < 0) return null;
        return <Glow key={i} p={SP(-1.2 + rnd(i + 3) * 2.4, 2.45 - u * 0.5, -0.9 + rnd(i + 7) * 1.4)} s={0.035} col="#FFE0B0" o={0.7 * Math.max(0, 1 - u / 4)} />; })}
      <Motes t={t} c={SP(0, 1.4, 0)} r={[2, 0.9, 1.5]} n={20} col={lampOn ? '#FFD8A0' : '#A8B8E0'} o={0.25} s={0.006} />
    </group>
  );
};
const Boden: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const floor = tm('bf8', floorTex(), { rough: 0.85, rep: [2, 4] });
  const roofIn = tm('broof8', plankTex(), { rough: 0.9, rep: [3, 3] });
  const beam = tm('bbeam8', null, { color: '#2A1E16', rough: 0.85 });
  const hay = tm('bhay8', hayTex(), { rough: 0.95 });
  const ang = Math.atan2(2.6, 2.6), sl = Math.hypot(2.6, 2.6);
  const lift = n === 16 ? smooth(clamp((t - cutOf(16) - 0.4) / 1.0)) : 0;
  return (
    <group>
      <Plane p={DP(0, 0, 0)} s={[5.4, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      {[-1, 1].map((sd) => <Box key={sd} p={DP(sd * 1.3, 1.6, 0)} s={[0.05, sl, 10]} r={[0, 0, sd * (Math.PI / 2 - ang)]} m={roofIn} />)}
      {Array.from({ length: 10 }, (_, i) => <group key={i}>{[-1, 1].map((sd) => <Box key={sd} p={DP(sd * 1.2, 1.55, -4.5 + i)} s={[0.1, sl, 0.12]} r={[0, 0, sd * (Math.PI / 2 - ang)]} m={beam} />)}</group>)}
      <Box p={DP(0, 2.9, 0)} s={[0.14, 0.14, 10]} m={beam} />
      {/* Giebelwand hinten mit kleinem Fenster */}
      <mesh position={DP(0, 0, -4.6)} material={roofIn}><shapeGeometry args={[tri(5.4, 2.9)]} /></mesh>
      <Plane p={DP(0.0, 1.7, -4.58)} s={[0.4, 0.4]} m={col('bwin8', '#4A5A84')} />
      <Glow p={DP(0, 1.7, -4.4)} s={1.2} col="#8EA4E0" o={0.35} />
      {/* Heu an den Seiten */}
      {[[-1.7, -2.5, 1.6], [1.8, -1.0, 1.2], [-1.8, 1.8, 1.0], [1.7, 2.8, 1.4]].map(([x, z, w], i) => <Box key={i} p={DP(x, 0.35, z)} s={[1.0, 0.7, w]} m={hay} />)}
      {/* Laterne in der Hand des Bauern (Einstellung 5) */}
      {n === 5 && t < T.niemand && <group position={DP(0.32, 1.05, 0.68)}>
        <Box p={[0, 0, 0]} s={[0.12, 0.18, 0.12]} m={tm('lant8', null, { color: '#2A2620', rough: 0.4, metal: 0.5, emissive: '#FFB060', emi: 0.6 })} />
        <Glow p={[0, 0, 0.05]} s={1.6} col={WARM} o={0.7} />
      </group>}
      {/* Abriss: eine Diele hebt sich, darunter liegt ein Holzstiel im Dunkeln */}
      {n === 16 && <group>
        <Box p={DP(0.2, -0.08, 0)} s={[0.22, 0.16, 1.4]} m={col('bhole8', '#040302')} />
        <mesh position={DP(0.22, -0.03, 0.1)} rotation={[Math.PI / 2, 0, 0.08]} material={tm('handle8', null, { color: '#5A4026', rough: 0.7 })}><cylinderGeometry args={[0.018, 0.02, 0.9, 8]} /></mesh>
        <group position={DP(0.2, 0.005 + lift * 0.25, -0.7)} rotation={[lift * 0.55, 0, 0]}><Box p={[0, 0, 0.7]} s={[0.22, 0.03, 1.4]} m={floor} /></group>
        {[[-0.6, 3.0, -1], [0.8, 2.8, 1.5]].map(([x, y, z], i) => <Glow key={i} p={DP(x, y, z)} s={1.6} col="#D8E0F0" o={0.35} />)}
      </group>}
      <Motes t={t} c={DP(0, 1.2, 0)} r={[1.6, 1.0, 3]} n={26} col={n === 5 ? '#FFD8A0' : '#D8E0F0'} o={0.3} s={0.007} />
    </group>
  );
};
const Stall: React.FC<{ t: number }> = ({ t }) => {
  const floor = tm('stf8', hayTex(), { rough: 0.95, rep: [3, 3] });
  const plank = tm('stw8', plankTex(), { rough: 0.9, rep: [3, 1] });
  const wood = tm('stwood8', null, { color: '#3A2A1E', rough: 0.8 });
  const hay = tm('sthay8', hayTex(), { rough: 0.95 });
  const cow = tm('cow8', null, { color: '#5A3A26', rough: 0.9 });
  const cowW = tm('coww8', null, { color: '#D8D0C0', rough: 0.9 });
  return (
    <group>
      <Plane p={STP(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={STP(0, 1.5, -3.2)} s={[8, 3, 0.1]} m={plank} />
      <Box p={STP(-3.0, 1.5, 0)} s={[0.1, 3, 7]} m={plank} />
      <Box p={STP(3.0, 1.5, 0)} s={[0.1, 3, 7]} m={plank} />
      {/* Trog mit frischem Heu */}
      <Box p={STP(0, 0.3, -0.6)} s={[4.4, 0.6, 0.5]} m={wood} />
      <Box p={STP(0, 0.64, -0.6)} s={[4.2, 0.14, 0.42]} m={hay} />
      {[-1.5, -0.3, 0.9, 2.0].map((x, i) => <Box key={i} p={STP(x, 0.74, -0.6 + (rnd(i) - 0.5) * 0.1)} s={[0.5, 0.12, 0.3]} r={[0, rnd(i + 2), 0]} m={hay} />)}
      {/* Kühe hinter dem Trog, Köpfe zum Heu */}
      {[-1.2, 1.2].map((x, k) => { const bob = 0.04 * Math.sin(t * 1.3 + k * 2); return <group key={k} position={STP(x, 0, -1.9)}>
        <Box p={[0, 1.0, 0]} s={[0.75, 0.75, 1.6]} m={cow} />
        <Box p={[0.2, 1.05, 0.2]} s={[0.4, 0.5, 0.5]} m={cowW} />
        <Box p={[0, 0.85 + bob, 1.05]} s={[0.36, 0.4, 0.5]} m={cow} />
        <Box p={[0, 0.85 + bob, 1.31]} s={[0.22, 0.3, 0.02]} m={cowW} />
        {[-1, 1].map((sd) => <Box key={'e' + sd} p={[sd * 0.26, 1.02 + bob, 0.95]} s={[0.18, 0.08, 0.1]} m={cow} />)}
        {[-1, 1].map((sd) => <Box key={'h' + sd} p={[sd * 0.15, 1.1 + bob, 1.0]} s={[0.04, 0.12, 0.04]} r={[0, 0, sd * 0.4]} m={tm('horn8', null, { color: '#D8CCB0', rough: 0.6 })} />)}
        {[-0.25, 0.25].map((xx) => [-0.6, 0.6].map((zz) => <Box key={xx + '' + zz} p={[xx, 0.32, zz]} s={[0.12, 0.64, 0.12]} m={cow} />))}
      </group>; })}
      {/* Laterne am Balken */}
      <Box p={STP(1.4, 2.05, 0.4)} s={[0.12, 0.18, 0.12]} m={tm('lant8', null, { color: '#2A2620', rough: 0.4, metal: 0.5, emissive: '#FFB060', emi: 0.6 })} />
      <Glow p={STP(1.4, 2.05, 0.45)} s={1.6} col={WARM} o={0.6} />
      <Motes t={t} c={STP(0, 1.3, 0)} r={[2.4, 1.0, 1.5]} n={30} col="#FFD8A0" o={0.3} s={0.007} />
    </group>
  );
};
const Akten: React.FC<{ t: number }> = ({ t }) => {
  const wall = tm('akw8', null, { color: '#2E2620', rough: 0.95 });
  return (
    <group>
      <Plane p={AP(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('akf8', floorTex(), { rough: 0.85 })} />
      <Box p={AP(0, 1.6, -1.35)} s={[6, 3.2, 0.1]} m={wall} />
      <Box p={AP(0, 1.5, -1.27)} s={[2.3, 2.3, 0.05]} m={tm('akfr8', null, { color: '#3A2416', rough: 0.5 })} />
      <Plane p={AP(0, 1.5, -1.24)} s={[2.2, 2.2]} m={flat('board8m', boardTex())} />
      <Glow p={AP(0.9, 2.4, -0.6)} s={1.6} col={WARM} o={0.35} />
      <Motes t={t} c={AP(0, 1.5, -0.4)} r={[1.4, 0.8, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'stube') {
    if (n === 4 || n === 6 || n === 7) return [{ pos: SP(0, 1.9, 0), col: '#FFC080', i: 3.5 }, { pos: SP(-1.8, 1.6, -1.0), col: '#FFD8A0', i: 0.8 }];
    if (n === 17) return [{ pos: AP(0.8, 2.3, 0.8), col: '#FFC888', i: 3.2 }];
    return [{ pos: SP(2.2, 1.6, -0.4), col: '#8EA4E0', i: 1.6 }];
  }
  if (tod === 'boden') return n === 5 && t < T.niemand ? [{ pos: DP(0.32, 1.1, 0.8), col: '#FFB870', i: 3.2 }] : [{ pos: DP(0, 2.2, 0.5), col: '#B8C8F0', i: n === 16 ? 3.6 : 0.6 }];
  if (tod === 'stall') return [{ pos: STP(1.4, 2.0, 0.5), col: '#FFB870', i: 3.2 }];
  if ((n === 1 || n === 9 || (n === 10 && t < T.tot))) return [{ pos: [1.7, 1.5, 3.4], col: WARM, i: 2.2 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  return (
    <group>
      {[1, 2, 3, 8, 9, 10, 14, 15].includes(n) && <Aussen t={t} n={n} />}
      {n === 18 && <Gedenk t={t} />}
      {tod === 'stube' && n !== 17 && <Stube t={t} n={n} />}
      {n === 17 && <Akten t={t} />}
      {tod === 'boden' && <Boden t={t} n={n} />}
      {tod === 'stall' && <Stall t={t} />}
    </group>
  );
};
