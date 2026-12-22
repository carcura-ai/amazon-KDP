// Die Welt von Dunkle Akte 05: Strand im Morgengrauen mit Ufermauer und Hut, die Wache (Jackett ohne Etiketten,
// Papierfetzen, Buch mit Code, Karteikarte), das Auto bei Nacht, das Labor mit DNA und Stammbaum. Der Tote wird nie gezeigt.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, HAT, WP, DESK_Y, AP, LP } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';
const MONO = '"Courier New", monospace';
const WARM = '#FFC07A';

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
const flat = (key: string, tex: THREE.Texture) => tm(key, tex, { rough: 0.9, noBump: true });
const alphaMat = (tex: THREE.Texture) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.85, side: THREE.DoubleSide });

// ---------------------------------------------------------------- Texturen
const sandTex = () => ct('sand', 512, 512, (g, r) => { g.fillStyle = '#C8B08A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 14000; i++) { const v = r(); g.fillStyle = v > 0.5 ? `rgba(255,240,210,${r() * 0.25})` : `rgba(90,70,40,${r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2, 2); } for (let y = 0; y < 512; y += 22) { g.strokeStyle = 'rgba(120,95,60,0.12)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + y) * 5); g.stroke(); } });
const concreteTex = () => ct('concr', 512, 512, (g, r) => { g.fillStyle = '#8A8680'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 3, 3); } for (let x = 0; x < 512; x += 128) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 3, 512); } });
const jacketTex = () => ct('jacket', 512, 768, (g) => {
  g.clearRect(0, 0, 512, 768);
  g.fillStyle = '#4A3A2C';   // Jackett, offen, Futter sichtbar
  g.beginPath(); g.moveTo(150, 60); g.lineTo(362, 60); g.lineTo(470, 140); g.lineTo(450, 720); g.lineTo(62, 720); g.lineTo(42, 140); g.closePath(); g.fill();
  g.fillStyle = '#8A6A4A'; g.beginPath(); g.moveTo(200, 70); g.lineTo(312, 70); g.lineTo(300, 560); g.lineTo(212, 560); g.closePath(); g.fill();   // Futter
  g.fillStyle = '#3A2C20'; [[150, 60, 230, 330], [362, 60, 282, 330]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1 === 230 ? 200 : 312, y1 - 40); g.closePath(); g.fill(); });
  // die Stelle, an der das Etikett saß: ausgeschnitten, Fäden stehen ab
  g.fillStyle = '#5A4430'; g.fillRect(222, 120, 68, 34);
  g.strokeStyle = '#F2E8D0'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(222, 120, 68, 34); g.setLineDash([]);
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(222 + i * 8, 120); g.lineTo(220 + i * 8 + (i % 2) * 4, 112); g.stroke(); }
  g.fillStyle = '#2A2018'; [[120, 420], [120, 500], [392, 420]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
});
const scrapTex = () => ct('scrap', 512, 160, (g, r) => {
  g.fillStyle = '#EEE6D2'; g.beginPath(); g.moveTo(8, 14); for (let x = 8; x <= 504; x += 12) g.lineTo(x, 10 + r() * 8); for (let x = 504; x >= 8; x -= 12) g.lineTo(x, 146 + r() * 8); g.closePath(); g.fill();
  g.fillStyle = '#1E1A16'; g.font = `italic 700 72px ${SERIF}`; g.textAlign = 'center'; g.fillText('Tamám Shud', 256, 104);
});
const codeTex = (lines: number) => ct('code' + lines, 512, 704, (g, r) => {
  g.fillStyle = '#E8DEC4'; g.fillRect(0, 0, 512, 704); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.05})`; g.fillRect(r() * 512, r() * 704, 3, 3); }
  g.fillStyle = 'rgba(60,50,40,0.35)'; g.font = `italic 22px ${SERIF}`; g.textAlign = 'left'; g.fillText('nachgestellt', 30, 680);
  g.fillStyle = '#3A3A40'; g.font = `400 46px ${MONO}`;
  const rows = ['M R G O A B A B D', 'M L I A O I', 'W T B I M P A N E T P', 'M L I A B O A I A Q C', 'I T T M T S A M S T G A B'];
  rows.slice(0, lines).forEach((l, i) => { g.save(); g.translate(40, 160 + i * 92); g.rotate((r() - 0.5) * 0.03); g.fillText(l, 0, 0); g.restore(); });
});
const cardTex = (year: number, name: number) => ct('kartei' + year + '_' + name, 768, 480, (g) => {
  g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, 768, 480); g.fillStyle = '#C84A3A'; g.fillRect(0, 70, 768, 4);
  g.strokeStyle = 'rgba(80,110,170,0.35)'; g.lineWidth = 2; for (let y = 120; y < 480; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(768, y); g.stroke(); }
  g.fillStyle = '#2A2420'; g.font = `700 40px ${MONO}`; g.textAlign = 'left'; g.fillText('FALL: STRAND, ADELAIDE', 30, 52);
  g.font = `400 34px ${MONO}`; g.fillText('Gefunden: 1. Dez. 1948', 30, 160); g.fillText('Name:', 30, 272);
  const full = 'Elektroingenieur, Melbourne';
  if (name > 0) { g.fillStyle = '#1A3A8A'; g.font = `700 34px ${MONO}`; g.fillText(full.slice(0, Math.round(full.length * name / 10)), 160, 272); }
  else { g.fillStyle = '#8A2A1E'; g.font = `700 36px ${MONO}`; g.fillText('UNBEKANNT', 160, 272); }
  g.fillStyle = '#2A2420'; g.font = `400 34px ${MONO}`; g.fillText('Stand:', 30, 384); g.font = `800 60px ${MONO}`; g.fillText(String(year), 200, 394);
});
const dnaTex = () => ct('dna', 640, 400, (g, r) => {
  g.fillStyle = '#0C1622'; g.fillRect(0, 0, 640, 400);
  for (let x = 30; x < 610; x += 6) { const h = 40 + r() * 200, c = ['#4AD08A', '#E8C04A', '#E85A4A', '#4A9AE8'][Math.floor(r() * 4)]; g.fillStyle = c; g.globalAlpha = 0.85; g.fillRect(x, 330 - h, 4, h); }
  g.globalAlpha = 1; g.fillStyle = '#9AC8E8'; g.font = `600 24px ${FONT}`; g.fillText('DNA-Probe: Haar', 30, 40);
});
const treeTex = (k: number, hit: number) => ct('tree' + k + '_' + hit, 768, 640, (g) => {
  g.fillStyle = '#E8E2D2'; g.fillRect(0, 0, 768, 640);
  const nodes: [number, number][] = []; for (let lv = 0; lv < 4; lv++) { const n = [1, 2, 4, 8][lv]; for (let i = 0; i < n; i++) nodes.push([(i + 0.5) * 768 / n, 90 + lv * 150]); }
  const show = Math.round(nodes.length * k / 10);
  g.strokeStyle = '#6A5A4A'; g.lineWidth = 4;
  for (let i = 1; i < show; i++) { const p = Math.floor((i - 1) / 2); g.beginPath(); g.moveTo(nodes[p][0], nodes[p][1] + 26); g.lineTo(nodes[i][0], nodes[i][1] - 26); g.stroke(); }
  nodes.slice(0, show).forEach(([x, y], i) => { const hi = hit && i === 12; g.fillStyle = hi ? '#2A9A5A' : '#B8A888'; g.beginPath(); g.arc(x, y, hi ? 34 : 24, 0, 7); g.fill(); if (hi) { g.strokeStyle = '#2A9A5A'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 48, 0, 7); g.stroke(); } });
  if (hit) { g.fillStyle = '#2A9A5A'; g.font = `800 46px ${FONT}`; g.textAlign = 'center'; g.fillText('TREFFER', nodes[12][0], nodes[12][1] + 90); }
});

// ---------------------------------------------------------------- Bausteine
const Hat: React.FC<{ p: V3; r?: number }> = ({ p, r = 0.3 }) => {
  const felt = tm('hatfelt', null, { color: '#2E2A28', rough: 0.85 }), band = tm('hatband', null, { color: '#14100E', rough: 0.6 });
  return <group position={p} rotation={[0.15, r, 0.1]}>
    <mesh position={[0, 0.012, 0]} material={felt} castShadow><cylinderGeometry args={[0.2, 0.2, 0.014, 32]} /></mesh>
    <mesh position={[0, 0.08, 0]} material={felt} castShadow><cylinderGeometry args={[0.1, 0.12, 0.13, 24]} /></mesh>
    <mesh position={[0, 0.035, 0]} material={band}><cylinderGeometry args={[0.122, 0.122, 0.03, 24]} /></mesh>
  </group>;
};
const Car: React.FC<{ t: number }> = ({ t }) => {
  const paint = tm('car40', null, { color: '#3A5A4A', rough: 0.3, metal: 0.4 });
  const chrome = tm('chrome', null, { color: '#C8CCD0', rough: 0.15, metal: 1 });
  const tyre = tm('tyre', null, { color: '#111111', rough: 0.8 });
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2A3448', roughness: 0.1, transparent: true, opacity: 0.35 }), []);
  const seat = tm('seat', null, { color: '#5A3A2A', rough: 0.8 });
  const book = tm('rubai', null, { color: '#6A2A1E', rough: 0.6 });
  return (
    <group position={AP(0, 0, 0)}>
      <Box p={[0, 0.55, 0]} s={[3.6, 0.6, 1.6]} m={paint} />
      <Box p={[-0.2, 1.05, 0]} s={[1.9, 0.45, 1.45]} m={paint} />
      {[[1.55, 0.78], [-1.6, 0.78]].map(([x], i) => <Box key={i} p={[x, 0.55, 0]} s={[0.5, 0.45, 1.66]} m={paint} />)}
      <Plane p={[-0.2, 1.08, 0.731]} s={[1.6, 0.34]} m={glass} />
      <Box p={[1.9, 0.5, 0]} s={[0.06, 0.25, 1.2]} m={chrome} />
      {[[1.2, 0.82], [-1.25, 0.82], [1.2, -0.82], [-1.25, -0.82]].map(([x, z], i) => <mesh key={i} position={[x, 0.33, z]} rotation={[Math.PI / 2, 0, 0]} material={tyre}><cylinderGeometry args={[0.33, 0.33, 0.22, 20]} /></mesh>)}
      <Box p={[-0.6, 0.85, 0]} s={[0.7, 0.12, 1.3]} m={seat} />
      <Box p={[-0.65, 0.93, 0.3]} s={[0.22, 0.04, 0.16]} r={[0, 0.3, 0]} m={book} />
      <Glow p={[-0.65, 1.0, 0.35]} s={0.5} col={WARM} o={0.25 + 0.05 * Math.sin(t * 2)} />
    </group>
  );
};

// ---------------------------------------------------------------- Orte
const Strand: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const sand = tm('sandm', sandTex(), { rough: 0.95, rep: [10, 10] });
  const wall = tm('seawall', concreteTex(), { rough: 0.9, rep: [8, 1] });
  const sea = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4A5A78', roughness: 0.15, metalness: 0.3 }), []);
  const foam = basic('foam', '#EEF0F4');
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[80, 40]} r={[-Math.PI / 2, 0, 0]} m={sand} />
      <Box p={[0, 0.6, -3.4]} s={[60, 1.2, 0.5]} m={wall} />
      <Box p={[0, 1.25, -3.3]} s={[60, 0.1, 0.7]} m={wall} />
      <mesh position={[0, 0.02, 32]} rotation={[-Math.PI / 2, 0, 0]} material={sea}><planeGeometry args={[120, 40]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => { const u = ((t * 0.12 + i * 0.25) % 1); return <mesh key={i} position={[0, 0.025, 12 - u * 2.2]} rotation={[-Math.PI / 2, 0, 0]} material={foam} scale={[1, 1 - u * 0.6, 1]}><planeGeometry args={[80, 0.08 + 0.1 * (1 - u)]} /></mesh>; })}
      <Hat p={HAT} />
      {/* Fußspuren im Sand zur Mauer: nur eine Spur, die nicht zurückführt */}
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[0.6 + (i % 2) * 0.16 - 0.08 + i * 0.05, 0.004, 4.5 - i * 0.48]} rotation={[-Math.PI / 2, 0, 0]} material={basic('fp', '#A8906C')}><circleGeometry args={[0.07, 12]} /></mesh>)}
      <Motes t={t} c={[0.5, 1.2, 0]} r={[3, 1, 3]} n={24} col="#FFE0C0" o={0.3} s={0.008} />
      <Glow p={[30, 3, 60]} s={14} col="#FFB890" o={0.5} />
      {n === 1 && <Glow p={[-6, 1.6, -3.1]} s={1.2} col="#FFE8B0" o={0.0} />}
    </group>
  );
};
const Wache: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wood = tm('wdesk', null, { color: '#3A2618', rough: 0.5 });
  const wall = tm('wwall', null, { color: '#3E4A44', rough: 0.95 });
  const floor = tm('wfloor', null, { color: '#2A2018', rough: 0.7 });
  const metal = tm('wmetal', null, { color: '#9A9EA4', rough: 0.3, metal: 0.9 });
  const leather = tm('wallet', null, { color: '#5A3A22', rough: 0.6 });
  const jacket = useMemo(() => alphaMat(jacketTex()), []);
  const scrap = useMemo(() => alphaMat(scrapTex()), []);
  const out = n === 4 ? smooth(clamp((t - (T.fetzen - 0.4)) / 0.8)) : 1;
  const codeLines = n === 7 ? Math.round(5 * clamp((t - (T.buchst - 0.2)) / 1.4)) : 5;
  const year = n === 8 ? Math.round(1948 + 73 * smooth(clamp((t - cutOf(8) - 0.2) / ((cutOf(9) - cutOf(8)) - 0.5)))) : 2022;
  const name = n === 11 ? Math.round(10 * clamp((t - (T.ingenieur - 0.3)) / 1.6)) : 0;
  return (
    <group>
      <Plane p={WP(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={WP(0, 1.6, -1.3)} s={[8, 3.2, 0.1]} m={wall} />
      <Box p={WP(0.6, DESK_Y / 2, 0)} s={[2.6, DESK_Y, 1.0]} m={wood} />
      {/* Kleiderständer mit Jackett */}
      <Box p={WP(-0.6, 0.95, -0.75)} s={[0.04, 1.9, 0.04]} m={wood} />
      <Box p={WP(-0.6, 1.78, -0.72)} s={[0.6, 0.03, 0.03]} m={metal} />
      <mesh position={WP(-0.6, 1.36, -0.66)} material={jacket} castShadow><planeGeometry args={[0.62, 0.93]} /></mesh>
      {/* leere Brieftasche */}
      {n === 2 && <group position={WP(0.15, DESK_Y + 0.006, 0.2)}><Box p={[-0.07, 0, 0]} s={[0.13, 0.008, 0.1]} m={leather} /><Box p={[0.07, 0, 0]} s={[0.13, 0.008, 0.1]} r={[0, 0, 0.08]} m={leather} /></group>}
      {/* Schere */}
      <group position={WP(0.0, DESK_Y + 0.006, 0.25)} rotation={[0, 0.6, 0]}><Box p={[0, 0, 0]} s={[0.16, 0.006, 0.012]} r={[0, 0.12, 0]} m={metal} /><Box p={[0, 0, 0]} s={[0.16, 0.006, 0.012]} r={[0, -0.12, 0]} m={metal} /></group>
      {/* Tasche und Fetzen mit Pinzette (4), groß (5) */}
      <Box p={WP(0.55, DESK_Y + 0.004, -0.05)} s={[0.16, 0.006, 0.12]} m={leather} />
      <group position={WP(0.55, DESK_Y + 0.012, -0.02 + out * 0.08)}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={scrap}><planeGeometry args={[0.12, 0.038]} /></mesh>
        {n === 4 && <group position={[0.05, 0.01, 0.01]}><Box p={[0.05, 0, 0.004]} s={[0.12, 0.004, 0.004]} m={metal} /><Box p={[0.05, 0, -0.004]} s={[0.12, 0.004, 0.004]} m={metal} /></group>}
      </group>
      {/* das Buch mit dem Code */}
      <Plane p={WP(-0.5, DESK_Y + 0.008, 0)} s={[0.32, 0.44]} r={[-Math.PI / 2, 0, 0]} m={flat('codem' + codeLines, codeTex(codeLines))} />
      <Box p={WP(-0.5, DESK_Y + 0.003, 0)} s={[0.34, 0.006, 0.46]} m={tm('rubaic', null, { color: '#6A2A1E', rough: 0.6 })} />
      {/* die Karteikarte */}
      <Plane p={WP(1.5, DESK_Y + 0.006, 0)} s={[0.4, 0.25]} r={[-Math.PI / 2, 0, 0]} m={flat('kartm' + year + '_' + name, cardTex(year, name))} />
      <Glow p={WP(1.0, DESK_Y + 0.6, -0.5)} s={1.6} col={WARM} o={0.35} />
      <Motes t={t} c={WP(0.4, 1.2, -0.2)} r={[1.4, 0.6, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.005} />
    </group>
  );
};
const Strasse: React.FC<{ t: number }> = ({ t }) => {
  const road = tm('road', null, { color: '#1A1C22', rough: 0.4, metal: 0.2 });
  const pole = tm('pole', null, { color: '#1A1A1A', rough: 0.5 });
  return (
    <group>
      <Plane p={AP(0, 0, 0)} s={[40, 30]} r={[-Math.PI / 2, 0, 0]} m={road} />
      <Box p={AP(-3.2, 1.6, -1.6)} s={[0.08, 3.2, 0.08]} m={pole} />
      <Glow p={AP(-3.2, 3.2, -1.6)} s={1.6} col="#FFD8A0" o={0.6} />
      <Car t={t} />
      <Box p={AP(0, 1.5, -6)} s={[30, 3, 0.2]} m={tm('housewall', null, { color: '#2A2A30', rough: 0.9 })} />
      {[-6, -2, 3, 7].map((x) => <Plane key={x} p={AP(x, 1.6, -5.88)} s={[0.8, 1.0]} m={basic('wwin', '#E8B870')} />)}
    </group>
  );
};
const Labor: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const bench = tm('bench', null, { color: '#D8DCE0', rough: 0.4 });
  const wall = tm('lwall', null, { color: '#2E3640', rough: 0.95 });
  const floor = tm('lfloor', null, { color: '#1E2228', rough: 0.6 });
  const metal = tm('lmetal', null, { color: '#C8CCD2', rough: 0.25, metal: 0.8 });
  const dark = tm('ldark', null, { color: '#1A1C20', rough: 0.4 });
  const scr = basic('dnascr', '#ffffff'); scr.map = dnaTex();
  const k = n === 10 ? Math.round(10 * clamp((t - cutOf(10)) / Math.max(0.3, T.treffer - cutOf(10) - 0.1))) : 10;
  const hit = n === 10 ? (t >= T.treffer - 0.05 ? 1 : 0) : 1;
  return (
    <group>
      <Plane p={LP(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={LP(0, 1.6, -1.3)} s={[8, 3.2, 0.1]} m={wall} />
      <Box p={LP(0.6, 0.45, -0.7)} s={[1.8, 0.9, 0.7]} m={bench} />
      {/* Mikroskop */}
      <group position={LP(0.3, 0.9, -0.7)}>
        <Box p={[0, 0.02, 0]} s={[0.2, 0.04, 0.26]} m={dark} />
        <Box p={[0, 0.2, -0.08]} s={[0.05, 0.36, 0.05]} m={dark} />
        <mesh position={[0, 0.3, 0.0]} rotation={[0.5, 0, 0]} material={metal}><cylinderGeometry args={[0.03, 0.035, 0.26, 16]} /></mesh>
      </group>
      <Box p={LP(1.05, 1.28, -0.95)} s={[0.9, 0.58, 0.05]} m={dark} />
      <Plane p={LP(1.05, 1.28, -0.92)} s={[0.84, 0.52]} m={scr} />
      <Glow p={LP(1.05, 1.28, -0.85)} s={1.2} col="#6AB0FF" o={0.25} />
      {/* Stammbaum an der Wand */}
      <Plane p={LP(-1.6, 1.65, -1.24)} s={[1.5, 1.25]} m={flat('treem' + k + '_' + hit, treeTex(k, hit))} />
      {hit > 0 && <Glow p={LP(-1.6 + (0.5 * 1.5 / 8 * 9 - 0.75), 1.65 + 0.625 - (90 + 3 * 150) / 640 * 1.25, -1.15)} s={0.5} col="#6AE89A" o={0.35} />}
      <Motes t={t} c={LP(0, 1.4, -0.4)} r={[1.8, 0.6, 0.6]} n={16} col="#C8E0FF" o={0.25} s={0.005} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'wache') return [{ pos: WP(1.0, 1.6, 0.4), col: '#FFD8A0', i: 3.2 }];
  if (tod === 'auto') return [{ pos: AP(-3.2, 3.0, -1.4), col: '#FFD8A0', i: 4 }, { pos: AP(-0.65, 1.3, 0.4), col: WARM, i: 0.8 }];
  if (tod === 'labor') return [{ pos: LP(0, 2.6, 0.8), col: '#E8F0FF', i: 3 }, { pos: LP(1.05, 1.3, -0.5), col: '#6AB0FF', i: 0.8 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void rnd;
  return (
    <group>
      {tod === 'strand' && <Strand t={t} n={n} />}
      {tod === 'wache' && <Wache t={t} n={n} />}
      {tod === 'auto' && <Strasse t={t} />}
      {tod === 'labor' && <Labor t={t} n={n} />}
    </group>
  );
};
