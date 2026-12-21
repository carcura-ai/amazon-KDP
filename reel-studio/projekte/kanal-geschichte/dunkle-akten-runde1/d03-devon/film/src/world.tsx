// Die Welt von Dunkle Akte 03: Garten mit Mauer und Schuppen im Schnee, die Mauer mit dem Rohr, die Karte von Devon,
// die Stube des Forschers, das weite Feld bei Nacht. Die Spur: einzelne hufeisenförmige Abdrücke hintereinander.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, WALL_X0, WALL_X1, WALL_H, SHED_X0, SHED_X1, EAVE, RIDGE, P, M, MAP_Y, SU, FL } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';
const WARM = '#FFB866';

const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r, cast = true }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>
);
const Plane: React.FC<{ p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number }> = ({ p, s, m, r, ro }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} receiveShadow renderOrder={ro ?? 0}><planeGeometry args={s} /></mesh>
);
const Glow: React.FC<{ p: V3; s: number; col: string; o?: number }> = ({ p, s, col, o = 0.8 }) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={glowTex()} color={col} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
);
const basic = (key: string, col: string) => useMemo(() => new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), [key]);

// ---------------------------------------------------------------- Texturen
const snowTex = () => ct('snowg', 512, 512, (g, r) => {
  g.fillStyle = '#E6ECF6'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, R = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(150,165,200,${0.05 + r() * 0.05})`); gr.addColorStop(1, 'rgba(150,165,200,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.5})`; g.fillRect(r() * 512, r() * 512, 1, 1); }
});
// der Abdruck: hufeisenförmig, eingedrückt (Schatten innen, heller Wulst außen), oben offen – eigene Zeichnung
const hoofTex = () => ct('hoof', 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const halo = g.createRadialGradient(128, 136, 30, 128, 136, 118); halo.addColorStop(0, 'rgba(90,105,150,0.35)'); halo.addColorStop(1, 'rgba(90,105,150,0)');
  g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
  g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = 'rgba(70,84,128,0.85)';
  g.beginPath(); g.arc(128, 128, 66, Math.PI * 0.82, Math.PI * 0.18 + Math.PI * 2, false); g.stroke();   // die Hufeisen-Form, Öffnung oben
  g.lineWidth = 12; g.strokeStyle = 'rgba(40,50,90,0.6)'; g.beginPath(); g.arc(128, 132, 64, Math.PI * 0.85, Math.PI * 0.15 + Math.PI * 2, false); g.stroke();
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(128, 124, 88, Math.PI * 0.9, Math.PI * 0.1 + Math.PI * 2, false); g.stroke();
});
const stoneTex = () => ct('stoneW', 512, 512, (g, r) => {
  g.fillStyle = '#4A4A50'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 46) for (let x = -(y / 46 % 2) * 40; x < 512; x += 80) { const v = 0.75 + r() * 0.4; g.fillStyle = `rgb(${Math.round(98 * v)},${Math.round(96 * v)},${Math.round(100 * v)})`; g.beginPath(); g.roundRect(x + 3, y + 3, 74, 40, 10); g.fill(); }
});
const brickTex = () => ct('brickW', 512, 512, (g, r) => {
  g.fillStyle = '#3A2A24'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = -(y / 32 % 2) * 32; x < 512; x += 64) { const v = 0.75 + r() * 0.35; g.fillStyle = `rgb(${Math.round(130 * v)},${Math.round(62 * v)},${Math.round(48 * v)})`; g.fillRect(x + 2, y + 2, 60, 28); }
});
const plankTex = () => ct('shedpl', 512, 512, (g, r) => {
  g.fillStyle = '#3A2C22'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 42) { const v = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(70 * v)},${Math.round(52 * v)})`; g.fillRect(x + 2, 0, 38, 512); }
});
const plasterTex = () => ct('plaster', 512, 512, (g, r) => { g.fillStyle = '#D8D0BC'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 3, 3); } });
const thatchTex = () => ct('thatch', 512, 512, (g, r) => { g.fillStyle = '#5A4630'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${150 + r() * 60},${120 + r() * 40},${70},${0.3})`; g.lineWidth = 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + 30); g.stroke(); } });
const gloveTex = () => ct('glove', 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#6A4428';
  g.beginPath(); g.roundRect(70, 120, 120, 120, 30); g.fill();
  [[78, 30], [108, 14], [138, 18], [166, 40]].forEach(([x, y]) => { g.beginPath(); g.roundRect(x, y, 24, 120, 12); g.fill(); });
  g.save(); g.translate(70, 150); g.rotate(-0.8); g.beginPath(); g.roundRect(-60, -12, 70, 26, 12); g.fill(); g.restore();
  g.strokeStyle = '#4A2E1A'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 220); g.lineTo(180, 220); g.stroke();
});
// die Karte: eigene, vereinfachte Küstenlinie (keine echte Karte), Titel, die Linie zeichnet sich, 30 Punkte
const mapTex = (step: number, dots: number) => ct('map' + step + '_' + dots, 1024, 768, (g, r) => {
  g.fillStyle = '#D8C8A0'; g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.05})`; g.fillRect(r() * 1024, r() * 768, 3, 3); }
  const vg = g.createRadialGradient(512, 384, 200, 512, 384, 620); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,40,15,0.45)'); g.fillStyle = vg; g.fillRect(0, 0, 1024, 768);
  // Meer unten, Küste als Wellenlinie
  g.fillStyle = 'rgba(70,100,120,0.25)'; g.beginPath(); g.moveTo(0, 768); g.lineTo(0, 600);
  for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 600 + Math.sin(x * 0.012) * 40 + Math.sin(x * 0.041) * 14 - (x > 560 && x < 700 ? 90 * Math.sin((x - 560) / 140 * Math.PI) : 0));
  g.lineTo(1024, 768); g.fill();
  g.strokeStyle = '#4A3420'; g.lineWidth = 3; g.beginPath();
  for (let x = 0; x <= 1024; x += 16) { const y = 600 + Math.sin(x * 0.012) * 40 + Math.sin(x * 0.041) * 14 - (x > 560 && x < 700 ? 90 * Math.sin((x - 560) / 140 * Math.PI) : 0); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#3A2614'; g.font = `700 54px ${SERIF}`; g.textAlign = 'left'; g.fillText('DEVON', 60, 100); g.font = `italic 34px ${SERIF}`; g.fillText('Februar 1855', 62, 146);
  // die Spur: eine Schlangenlinie über die Karte
  const path: [number, number][] = []; for (let k = 0; k <= 60; k++) { const u = k / 60; path.push([160 + u * 720, 470 - u * 120 + Math.sin(u * 9) * 60]); }
  const m = Math.round(60 * step / 20);
  g.strokeStyle = '#8A1E14'; g.lineWidth = 7; g.setLineDash([16, 12]); g.lineCap = 'round'; g.beginPath(); path.slice(0, m + 1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < dots; i++) { const u = (i + 0.5) / 30, k = Math.round(u * 60), [x, y] = path[k]; const ox = (rnd(i * 3) - 0.5) * 70, oy = (rnd(i * 3 + 1) - 0.5) * 70;
    g.fillStyle = '#8A1E14'; g.beginPath(); g.arc(x + ox, y + oy, 9, 0, 7); g.fill(); g.strokeStyle = '#F0E4C8'; g.lineWidth = 2; g.stroke(); }
});
const corkTex = () => ct('cork', 512, 512, (g, r) => { g.fillStyle = '#A8784A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,35,15' : '220,180,120'},${r() * 0.3})`; g.fillRect(r() * 512, r() * 512, 2, 2); } });
const cardTex = (k: number) => ct('card' + k, 384, 448, (g) => {
  g.fillStyle = '#F2EAD6'; g.fillRect(0, 0, 384, 448); g.strokeStyle = '#3A2A1A'; g.lineWidth = 4; g.strokeRect(10, 10, 364, 428);
  g.strokeStyle = '#2A1E14'; g.fillStyle = '#2A1E14'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (k === 0) { // Maus
    g.beginPath(); g.ellipse(200, 210, 100, 62, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(270, 150, 30, 0, 7); g.stroke(); g.beginPath(); g.arc(300, 205, 6, 0, 7); g.fill();
    g.beginPath(); g.moveTo(100, 220); g.bezierCurveTo(40, 220, 40, 300, 90, 320); g.stroke(); [150, 250].forEach((x) => { g.beginPath(); g.moveTo(x, 268); g.lineTo(x - 6, 300); g.stroke(); });
  } else if (k === 1) { // Ballon
    g.beginPath(); g.ellipse(192, 150, 92, 112, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(192, 262); g.lineTo(192, 290); g.stroke();
    g.beginPath(); g.moveTo(100, 160); g.quadraticCurveTo(192, 330, 284, 160); g.stroke(); g.strokeRect(160, 300, 64, 44);
  } else { // Streich: ein Stiefel
    g.beginPath(); g.moveTo(140, 70); g.lineTo(220, 70); g.lineTo(220, 240); g.lineTo(300, 270); g.quadraticCurveTo(330, 300, 300, 320); g.lineTo(130, 320); g.lineTo(140, 70); g.stroke();
  }
  g.font = `800 50px ${FONT}`; g.textAlign = 'center'; g.fillText(['MÄUSE', 'BALLON', 'STREICH'][k], 192, 410);
});

// ---------------------------------------------------------------- Bausteine
const Hoof: React.FC<{ p: V3; r?: V3; s?: number; o?: number }> = ({ p, r, s = 0.13, o = 1 }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: hoofTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }), []);
  const mm = o < 1 ? m.clone() : m; mm.opacity = o;
  return <mesh position={p} rotation={r ?? [-Math.PI / 2, 0, -Math.PI / 2]} material={mm} renderOrder={2}><planeGeometry args={[s, s]} /></mesh>;
};
const Tree: React.FC<{ p: V3; h: number; seed: number }> = ({ p, h, seed }) => {
  const bark = tm('bark3', null, { color: '#1E1814', rough: 0.95 });
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} material={bark} castShadow><cylinderGeometry args={[0.07, 0.16, h, 7]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => { const a = rnd(seed + i) * 6.28, y = h * (0.4 + rnd(seed + i + 9) * 0.55), l = h * 0.38;
        return <mesh key={i} position={[Math.cos(a) * l * 0.4, y + l * 0.3, Math.sin(a) * l * 0.4]} rotation={[Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]} material={bark} castShadow><cylinderGeometry args={[0.015, 0.045, l, 5]} /></mesh>; })}
    </group>
  );
};
const Snowfall: React.FC<{ t: number; c: V3; r: V3; n: number; s?: number }> = ({ t, c, r, n, s = 0.05 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: glowTex(), color: '#E8EEFF', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const H = 2 * r[1], y = c[1] + r[1] - (((t * (0.5 + rnd(i) * 0.5) + rnd(i + 1) * H) % H + H) % H);
        return <mesh key={i} position={[c[0] + (rnd(i + 2) - 0.5) * 2 * r[0] + 0.15 * Math.sin(t + i), y, c[2] + (rnd(i + 3) - 0.5) * 2 * r[2]]} material={mat} scale={s * (0.5 + rnd(i + 4))}><planeGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};
// ein Häuschen mit Reetdach und warmem Fenster; Firstrichtung x
const Cottage: React.FC<{ p: V3; w?: number; d?: number; h?: number; ry?: number; lit?: boolean }> = ({ p, w = 3, d = 2.2, h = 1.9, ry = 0, lit = true }) => {
  const wall = tm('cotw', plasterTex(), { rough: 0.95, rep: [2, 1] });
  const roof = tm('cotr', thatchTex(), { rough: 0.95, rep: [2, 1] });
  const snow = tm('cots', snowTex(), { rough: 0.9 });
  const win = basic('cotwin', '#FFC070'), door = tm('cotd', null, { color: '#3A2A1E', rough: 0.6 });
  const rh = 1.1, sl = Math.hypot(d / 2 + 0.15, rh), ang = Math.atan2(rh, d / 2 + 0.15);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} m={wall} />
      {[-1, 1].map((sd) => <group key={sd}>
        <Box p={[0, h + rh / 2, sd * (d / 4 + 0.04)]} s={[w + 0.3, 0.18, sl]} r={[sd * ang, 0, 0]} m={roof} />
        <Box p={[0, h + rh / 2 + 0.1, sd * (d / 4 + 0.03)]} s={[w + 0.32, 0.06, sl]} r={[sd * ang, 0, 0]} m={snow} />
      </group>)}
      <mesh position={[w / 2, h, 0]} rotation={[0, Math.PI / 2, 0]} material={wall}><shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rh); s.closePath(); return s; })()]} /></mesh>
      <mesh position={[-w / 2, h, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall}><shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rh); s.closePath(); return s; })()]} /></mesh>
      <Plane p={[-0.5, 0.8, d / 2 + 0.01]} s={[0.7, 1.6]} m={door} />
      {[0.55, -1.15].map((x) => lit ? <group key={x}><Plane p={[x + 0.25, 1.15, d / 2 + 0.012]} s={[0.5, 0.45]} m={win} /><Glow p={[x + 0.25, 1.15, d / 2 + 0.15]} s={0.9} col={WARM} o={0.45} /></group> : <Plane key={x} p={[x + 0.25, 1.15, d / 2 + 0.012]} s={[0.5, 0.45]} m={tm('cotwd', null, { color: '#20242E' })} />)}
    </group>
  );
};
const Church: React.FC<{ p: V3 }> = ({ p }) => {
  const st = tm('chst', stoneTex(), { rough: 0.95, rep: [1, 3] });
  const snow = tm('cots', snowTex(), { rough: 0.9 });
  return (
    <group position={p}>
      <Box p={[0, 3, 0]} s={[1.6, 6, 1.6]} m={st} />
      <mesh position={[0, 7.2, 0]} material={snow} castShadow><coneGeometry args={[1.25, 2.4, 4]} /></mesh>
      {[-0.55, 0.55].map((x) => <Box key={x} p={[x, 6.25, 0]} s={[0.36, 0.5, 1.62]} m={st} />)}
      <Box p={[0, 1.6, 3]} s={[3, 3.2, 5]} m={st} />
      <Box p={[0, 3.6, 3]} s={[3.2, 0.2, 5.2]} m={snow} />
    </group>
  );
};

// ---------------------------------------------------------------- die Spur im Garten
type Print = { p: V3; r: V3 };
const SLOPE = (RIDGE - EAVE) / ((SHED_X1 - SHED_X0) / 2), RA = Math.atan(SLOPE);
const roofY = (x: number) => x < (SHED_X0 + SHED_X1) / 2 ? EAVE + (x - SHED_X0) * SLOPE : EAVE + (SHED_X1 - x) * SLOPE;
const GARDEN: Print[] = (() => {
  const out: Print[] = [], j = (i: number) => (rnd(i * 7) - 0.5) * 0.012;
  const flat: V3 = [-Math.PI / 2, 0, -Math.PI / 2];
  let i = 0;
  for (let x = -6.5; x < WALL_X0 - 0.12; x += 0.22) out.push({ p: [x, 0.006, j(i++)], r: flat });
  for (const x of [WALL_X0 + 0.08, WALL_X0 + 0.3]) out.push({ p: [x, WALL_H + 0.085, j(i++)], r: flat });
  for (let x = WALL_X1 + 0.2; x < SHED_X0 - 0.15; x += 0.22) out.push({ p: [x, 0.006, j(i++)], r: flat });
  for (let x = SHED_X0 + 0.12; x < SHED_X1 - 0.1; x += 0.22) { const up = x < (SHED_X0 + SHED_X1) / 2; out.push({ p: [x, roofY(x) + 0.17, j(i++)], r: [-Math.PI / 2, up ? RA : -RA, -Math.PI / 2] }); }
  for (let x = SHED_X1 + 0.25; x < 11; x += 0.22) out.push({ p: [x, 0.006, j(i++)], r: flat });
  return out;
})();

// ---------------------------------------------------------------- Orte
const Garten: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const snow = tm('snowground', snowTex(), { rough: 0.9, rep: [8, 8] });
  const snowB = tm('snowbox', snowTex(), { rough: 0.9 });
  const stone = tm('wallst', stoneTex(), { rough: 0.95, rep: [4, 1] });
  const plank = tm('shedw', plankTex(), { rough: 0.9, rep: [2, 1] });
  const roofM = tm('shedr', null, { color: '#2A2420', rough: 0.8 });
  const sl = Math.hypot((SHED_X1 - SHED_X0) / 2 + 0.15, RIDGE - EAVE);
  const night = todOf(n) === 'nacht';
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[80, 80]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      {/* Mauer mit Schneekappe */}
      <Box p={[(WALL_X0 + WALL_X1) / 2, WALL_H / 2, 0]} s={[WALL_X1 - WALL_X0, WALL_H, 9]} m={stone} />
      <Box p={[(WALL_X0 + WALL_X1) / 2, WALL_H + 0.04, 0]} s={[WALL_X1 - WALL_X0 + 0.06, 0.08, 9.02]} m={snowB} />
      {/* Schuppen, Dach mit Schnee */}
      <Box p={[(SHED_X0 + SHED_X1) / 2, EAVE / 2, -0.2]} s={[SHED_X1 - SHED_X0 - 0.1, EAVE, 2.6]} m={plank} />
      {[-1, 1].map((sd) => <group key={sd} position={[(SHED_X0 + SHED_X1) / 2 + sd * ((SHED_X1 - SHED_X0) / 4 + 0.04), (EAVE + RIDGE) / 2, -0.2]} rotation={[0, 0, -sd * RA]}>
        <Box p={[0, 0, 0]} s={[sl, 0.08, 3.0]} m={roofM} /><Box p={[0, 0.07, 0]} s={[sl, 0.07, 3.02]} m={snowB} />
      </group>)}
      {/* das Bauernhaus links, das Dorf dahinter */}
      <Cottage p={[-3.6, 0, -3.2]} lit={night || n === 2} />
      <Cottage p={[-9, 0, -7]} ry={0.3} lit={night} />
      <Cottage p={[7.5, 0, -6]} ry={-0.4} w={2.6} lit={night} />
      <Cottage p={[2.5, 0, -11]} ry={0.1} lit={night} />
      <Church p={[-1.5, 0, -16]} />
      {[[-6.5, -2.5, 3.6], [9.5, -1.8, 4], [-11, -4, 4.4], [3, -6.5, 3.2], [12, -9, 5]].map(([x, z, h], i) => <Tree key={i} p={[x, 0, z]} h={h} seed={i * 5} />)}
      {/* die Spur – erst ab dem Morgen */}
      {!(n === 1) && GARDEN.map((g, i) => <Hoof key={i} p={g.p} r={g.r} />)}
      {night && <Snowfall t={t} c={[0, 3, 4]} r={[7, 3, 6]} n={260} s={0.05} />}
      {night && <Glow p={[-14, 14, -30]} s={5} col="#DDE6FF" o={0.7} />}
      {!night && <Motes t={t} c={[0, 1.4, 1]} r={[4, 1.2, 3]} n={30} col="#FFFFFF" o={0.35} s={0.01} />}
    </group>
  );
};
const Rohr: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const snow = tm('snowground', snowTex(), { rough: 0.9, rep: [8, 8] });
  const snowB = tm('snowbox', snowTex(), { rough: 0.9 });
  const brick = tm('brickm', brickTex(), { rough: 0.9, rep: [4, 1] });
  const pipe = tm('pipem', null, { color: '#5A5650', rough: 0.5, metal: 0.4 });
  const hole = basic('pipehole', '#020203');
  const glove = useMemo(() => new THREE.MeshStandardMaterial({ map: gloveTex(), transparent: true, alphaTest: 0.1, roughness: 0.8 }), []);
  const g = n === 7 ? smooth(clamp((t - (T.hand - 0.25)) / 0.25)) : 0;
  const prints: Print[] = [];
  for (let z = 2.8; z > 0.4; z -= 0.22) prints.push({ p: P((rnd(z * 9) - 0.5) * 0.012, 0.006, z), r: [-Math.PI / 2, 0, 0] });
  for (let z = -0.42; z > -4.5; z -= 0.22) prints.push({ p: P((rnd(z * 7) - 0.5) * 0.012, 0.006, z), r: [-Math.PI / 2, 0, 0] });
  return (
    <group>
      <Plane p={P(0, 0, 0)} s={[40, 40]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      <Box p={P(-1.6, 0.45, 0)} s={[3.08, 0.9, 0.5]} m={brick} /><Box p={P(1.6, 0.45, 0)} s={[3.08, 0.9, 0.5]} m={brick} />
      <Box p={P(0, 0.5, 0)} s={[0.12, 0.8, 0.5]} m={brick} />
      <Box p={P(0, 0.94, 0)} s={[6.3, 0.08, 0.56]} m={snowB} />
      <mesh position={P(0, 0.075, 0)} rotation={[Math.PI / 2, 0, 0]} material={pipe} castShadow><cylinderGeometry args={[0.058, 0.058, 0.56, 24, 1, true]} /></mesh>
      {[0.281, -0.281].map((z) => <mesh key={z} position={P(0, 0.075, z)} rotation={[0, z < 0 ? Math.PI : 0, 0]} material={hole}><circleGeometry args={[0.05, 24]} /></mesh>)}
      {prints.map((q, i) => <Hoof key={i} p={q.p} r={q.r} s={0.1} />)}
      {n === 7 && <mesh position={P(0.2, 0.008, 0.45)} rotation={[-Math.PI / 2, 0, 0.3]} material={glove} scale={[g, g, 1]}><planeGeometry args={[0.13, 0.13]} /></mesh>}
      {[[-3, -3, 3.5], [3.5, -4, 4]].map(([x, z, h], i) => <Tree key={i} p={P(x, 0, z)} h={h} seed={i * 3 + 40} />)}
      <Motes t={t} c={P(0, 0.8, 0.5)} r={[2, 0.8, 2]} n={20} col="#FFFFFF" o={0.3} s={0.008} />
    </group>
  );
};
const Karte: React.FC<{ t: number }> = ({ t }) => {
  const wood = tm('mapwood', null, { color: '#3A2416', rough: 0.5 });
  const step = Math.round(20 * clamp((t - T.sechzig) / (T.nacht - T.sechzig)));
  const dots = Math.round(30 * clamp((t - (T.dreissig - 0.1)) / (T.nacht + 0.4 - T.dreissig)));
  const map = tm('mapm' + step + '_' + dots, mapTex(step, dots), { rough: 0.9, noBump: true });
  const brass = tm('brass', null, { color: '#B08A40', rough: 0.3, metal: 0.8 });
  return (
    <group>
      <Box p={M(0, MAP_Y / 2, 0)} s={[2.4, MAP_Y, 1.6]} m={wood} />
      <Plane p={M(0, MAP_Y + 0.003, 0)} s={[1.2, 0.9]} r={[-Math.PI / 2, 0, 0]} m={map} />
      <mesh position={M(0.52, MAP_Y + 0.02, -0.32)} material={brass}><cylinderGeometry args={[0.04, 0.05, 0.04, 16]} /></mesh>
      <Glow p={M(0.75, MAP_Y + 0.5, -0.5)} s={1.4} col={WARM} o={0.35} />
      <Motes t={t} c={M(0, MAP_Y + 0.4, 0)} r={[0.6, 0.3, 0.4]} n={14} col="#FFD8A0" o={0.3} s={0.005} />
    </group>
  );
};
const Stube: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('stwall', null, { color: '#4A3A2C', rough: 0.95 });
  const floor = tm('stfloor', null, { color: '#2A1E16', rough: 0.7 });
  const cork = tm('corkm', corkTex(), { rough: 0.95 });
  const frame = tm('corkf', null, { color: '#3A2416', rough: 0.5 });
  const pin = tm('pinm', null, { color: '#B82A1E', rough: 0.4 });
  const lampShade = tm('stshade', null, { color: '#2A5A3A', rough: 0.4, emissive: '#FFB060', emi: 0.2 });
  const show = [T.maeuse, T.ballon, T.streich];
  return (
    <group>
      <Plane p={SU(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={SU(0, 1.6, -1.3)} s={[8, 3.2, 0.1]} m={wall} />
      <Box p={SU(0.6, 1.45, -1.22)} s={[1.9, 1.15, 0.05]} m={cork} />
      <Box p={SU(0.6, 1.45, -1.235)} s={[2.0, 1.25, 0.03]} m={frame} />
      {[0, 1, 2].map((k) => {
        const t0 = show[k], pop = n >= 12 ? 1 : smooth(clamp((t - (t0 - 0.12)) / 0.18));
        const fall = n === 12 ? clamp((t - (T.passt - 0.1 + k * 0.12)) / 0.7) : 0;
        if (pop <= 0) return null;
        const x = 0.0 + k * 0.6, y = 1.5 - fall * fall * 1.6, rz = (k - 1) * 0.06 + fall * (k - 1 || 0.8) * 1.6;
        return <group key={k} position={SU(x, y, -1.18 + fall * 0.2)} rotation={[0, 0, rz]} scale={[pop, pop, 1]}>
          <Plane p={[0, 0, 0]} s={[0.42, 0.49]} m={tm('cardm' + k, cardTex(k), { rough: 0.9, noBump: true })} />
          {fall < 0.05 && <mesh position={[0, 0.2, 0.02]} material={pin}><sphereGeometry args={[0.018, 10, 8]} /></mesh>}
        </group>;
      })}
      <Box p={SU(1.9, 0.38, -0.7)} s={[1.2, 0.76, 0.7]} m={frame} />
      <group position={SU(2.2, 0.76, -0.8)}>
        <Box p={[0, 0.2, 0]} s={[0.03, 0.4, 0.03]} m={pin} />
        <mesh position={[0, 0.42, 0]} material={lampShade}><coneGeometry args={[0.16, 0.14, 20, 1, true]} /></mesh>
        <Glow p={[0, 0.36, 0]} s={1.0} col={WARM} o={0.5} />
      </group>
      <Motes t={t} c={SU(0.4, 1.4, -0.4)} r={[1.4, 0.6, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};
const Feld: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const snow = tm('snowground', snowTex(), { rough: 0.9, rep: [8, 8] });
  const z0 = n === 14 ? 1.0 : 2.0;
  const last = -1.6;
  const prints: { z: number; o: number }[] = [];
  for (let z = z0; z > (n === 14 ? last - 0.01 : -70); z -= 0.22) prints.push({ z, o: 1 });
  if (n === 14) { // nach „du?“ erscheinen neue Abdrücke, einer nach dem anderen, und laufen davon
    const k = Math.floor(Math.max(0, t - (T.du + 0.15)) / 0.17);
    for (let i = 1; i <= Math.min(k, 40); i++) prints.push({ z: last - i * 0.22, o: 1 });
  }
  return (
    <group>
      <Plane p={FL(0, 0, -40)} s={[120, 120]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      {prints.map((q, i) => <Hoof key={i} p={FL((rnd(i * 5) - 0.5) * 0.012, 0.006, q.z)} o={q.o} />)}
      {Array.from({ length: 22 }, (_, i) => <Tree key={i} p={FL(-30 + i * 2.8 + rnd(i) * 1.5, 0, -45 - rnd(i + 3) * 6)} h={3 + rnd(i + 7) * 3} seed={i * 11} />)}
      <Glow p={FL(9, 12, -60)} s={7} col="#DDE6FF" o={0.75} />
      <Snowfall t={t} c={FL(0, 2, -2)} r={[3, 2, 4]} n={140} s={0.035} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'karte') return [{ pos: M(0.7, MAP_Y + 0.7, -0.4), col: '#FFC888', i: 4 }];
  if (tod === 'stube') return [{ pos: SU(2.2, 1.15, -0.6), col: '#FFC080', i: 3.5 }, { pos: SU(0.6, 2.4, 0.8), col: '#FFD8A0', i: 1.2 }];
  if (n === 1) return [{ pos: [-3.3, 1.2, -1.7], col: WARM, i: 2.5 }, { pos: [2.8, 1.2, -9.6], col: WARM, i: 2 }];
  if (n >= 13) return [{ pos: FL(0.5, 1.5, -0.5), col: '#9AB0FF', i: 1.2 }];
  if (n === 10) return [{ pos: [-1.3, 1.0, -0.5], col: WARM, i: 1.5 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void cutOf;
  return (
    <group>
      {(n <= 6 || n === 10) && <Garten t={t} n={n} />}
      {(n === 7 || n === 8) && <Rohr t={t} n={n} />}
      {tod === 'karte' && <Karte t={t} />}
      {tod === 'stube' && <Stube t={t} n={n} />}
      {n >= 13 && <Feld t={t} n={n} />}
    </group>
  );
};
