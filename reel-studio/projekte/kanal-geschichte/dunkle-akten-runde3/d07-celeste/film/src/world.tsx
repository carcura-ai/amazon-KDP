// Die Welt von Dunkle Akte 07: das Schiff im grauen Atlantik (Steuerrad, leere Davits), das zweite Schiff im Dunst mit Ruderboot,
// der Laderaum (Fässer, Laterne, zerlegte Pumpe, Wasser, Dunst), die Kajüte (Vorräte, Seekiste, Musterrolle, Logbuch, Pinnwand mit Legenden).
// Die Besatzung wird nie gezeigt. Materialien nur über tm()/bm() (Cache, keine Hooks in Bedingungen).
import React from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, DECK, WHEEL, DAVIT, LP, KP, DESK_Y } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';
const HAND = '"Brush Script MT", "Segoe Script", Georgia, serif';
const WARM = '#FFB866';

const BM = new Map<string, THREE.MeshBasicMaterial>();
const bm = (key: string, mk: () => THREE.MeshBasicMaterial) => { let m = BM.get(key); if (!m) { m = mk(); BM.set(key, m); } return m; };
const flat = (key: string, tex: THREE.Texture) => tm(key, tex, { rough: 0.9, noBump: true });

const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r, cast = true }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>
);
const Plane: React.FC<{ p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number }> = ({ p, s, m, r, ro }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} receiveShadow renderOrder={ro ?? 0}><planeGeometry args={s} /></mesh>
);
const Glow: React.FC<{ p: V3; s: number; col: string; o?: number }> = ({ p, s, col, o = 0.8 }) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={glowTex()} color={col} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
);

// ---------------------------------------------------------------- Texturen
const plankTex = () => ct('cplanks', 512, 512, (g, r) => { g.fillStyle = '#6A5038'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 48) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, 512, 3); } for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 10 + r() * 40, 1); } });
const hullTex = () => ct('hull', 512, 256, (g, r) => { g.fillStyle = '#1E2228'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#E8E0D0'; g.fillRect(0, 40, 512, 10); for (let y = 60; y < 256; y += 26) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, y, 512, 2); } for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * 512, r() * 256, 6, 1); } });
const sailTex = () => ct('sail', 256, 256, (g, r) => { g.fillStyle = '#D8D0BC'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x, 0, 2, 256); } for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(90,80,60,${r() * 0.08})`; g.fillRect(r() * 256, r() * 256, 4, 4); } });
const seaTex = () => ct('sea', 512, 512, (g, r) => { g.fillStyle = '#34465A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, w = 20 + r() * 60; g.strokeStyle = `rgba(${r() > 0.6 ? '200,215,230' : '20,30,44'},${0.12 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); } });
const barrelTex = (empty: boolean) => ct('barrel' + (empty ? 'e' : ''), 256, 256, (g, r) => { g.fillStyle = empty ? '#8A6A48' : '#7A5434'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 22) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 2, 256); } g.fillStyle = '#2A2420'; [30, 120, 210].forEach((y) => g.fillRect(0, y, 256, 14)); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 1, 10); } });
const paperBase = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, col = '#E8DEC4') => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 3); } };
// Musterrolle: zehn Zeichen ohne Namen, sie verblassen nacheinander
const rosterTex = (k: number) => ct('roster' + k, 640, 760, (g, r) => {
  paperBase(g, r, 640, 760); g.fillStyle = '#2A2420'; g.textAlign = 'center'; g.font = `800 52px ${FONT}`; g.fillText('AN BORD', 320, 90);
  g.font = `400 30px ${SERIF}`; g.fillText('New York → Genua, Nov. 1872', 320, 140);
  const lbl = ['Kapitän', 'Familie', 'Familie', 'Matrose', 'Matrose', 'Matrose', 'Matrose', 'Matrose', 'Matrose', 'Matrose'];
  for (let i = 0; i < 10; i++) {
    const x = 110 + (i % 5) * 105, y = 270 + Math.floor(i / 5) * 250, a = i < k ? 0.18 : 1;
    g.globalAlpha = a; g.strokeStyle = '#2A2420'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y - 40, 24, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x, y + 50); g.moveTo(x - 30, y + 10); g.lineTo(x + 30, y + 10); g.moveTo(x, y + 50); g.lineTo(x - 22, y + 95); g.moveTo(x, y + 50); g.lineTo(x + 22, y + 95); g.stroke();
    g.font = `400 22px ${FONT}`; g.fillStyle = '#2A2420'; g.fillText(lbl[i], x, y + 130);
  }
  g.globalAlpha = 1; g.fillStyle = '#A83A2A'; g.font = `800 64px ${FONT}`; g.fillText('10', 320, 730);
});
const logTex = (chars: number) => ct('log' + chars, 768, 1000, (g, r) => {
  paperBase(g, r, 768, 1000, '#E6DCC2'); g.strokeStyle = 'rgba(60,80,140,0.25)'; g.lineWidth = 2; for (let y = 160; y < 1000; y += 64) { g.beginPath(); g.moveTo(40, y); g.lineTo(728, y); g.stroke(); }
  g.fillStyle = '#2A2420'; g.font = `700 44px ${SERIF}`; g.fillText('Logbuch', 50, 100); g.font = `400 30px ${SERIF}`; g.fillText('November 1872', 470, 100);
  g.fillStyle = 'rgba(42,36,32,0.55)'; g.font = `italic 400 38px ${HAND}`;
  ['Wind mäßig, See ruhig.', 'Kurs Ost.', 'Alles in Ordnung.'].forEach((l, i) => g.fillText(l, 60, 205 + i * 64));
  const line = 'Die Azoren in Sicht.'; g.fillStyle = '#1A1A30'; g.font = `italic 700 46px ${HAND}`; g.fillText(line.slice(0, chars), 60, 205 + 4 * 64);
  g.fillStyle = 'rgba(42,36,32,0.4)'; g.font = `italic 400 26px ${SERIF}`; g.fillText('nachgestellt', 600, 970);
});
const legendTex = (k: number) => ct('legend' + k, 384, 448, (g, r) => {
  paperBase(g, r, 384, 448); g.strokeStyle = '#2A1E14'; g.fillStyle = '#2A1E14'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (k === 0) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(80 + i * 90, 330); g.bezierCurveTo(60 + i * 90, 200, 160 + i * 90, 200, 120 + i * 90, 90); g.stroke(); } g.beginPath(); g.moveTo(30, 330); g.lineTo(354, 330); g.stroke(); }
  else if (k === 1) { g.fillRect(90, 80, 8, 260); g.beginPath(); g.moveTo(98, 85); g.lineTo(300, 110); g.lineTo(290, 210); g.lineTo(98, 200); g.closePath(); g.fill(); g.fillStyle = '#F2EAD6'; g.beginPath(); g.arc(195, 150, 26, 0, 7); g.fill(); }
  else { g.fillStyle = '#5A2418'; g.fillRect(100, 70, 190, 270); g.fillStyle = '#E8C878'; g.font = `700 30px ${SERIF}`; g.textAlign = 'center'; g.fillText('1884', 195, 200); g.font = `400 20px ${SERIF}`; g.fillText('Erzählung', 195, 240); }
  g.fillStyle = '#2A1E14'; g.textAlign = 'center'; g.font = `800 40px ${FONT}`; g.fillText(['SEEUNGEHEUER', 'PIRATEN', 'A. C. DOYLE'][k], 192, 410);
});
const stampTex = () => ct('erfunden', 512, 160, (g) => { g.clearRect(0, 0, 512, 160); g.strokeStyle = '#C0301E'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 132); g.fillStyle = '#C0301E'; g.font = `900 84px ${FONT}`; g.textAlign = 'center'; g.fillText('ERFUNDEN', 256, 112); });

// ---------------------------------------------------------------- das Schiff
const hullShape = (() => { const s = new THREE.Shape(); s.moveTo(-3, -0.5); s.lineTo(2.4, -0.5); s.quadraticCurveTo(3.4, -0.2, 3.6, DECK + 0.15); s.lineTo(-3.2, DECK + 0.1); s.lineTo(-3.2, 0.2); s.closePath(); return s; })();
const Ship: React.FC<{ t: number; boatOn: boolean; sails?: number }> = ({ t, boatOn, sails = 0.75 }) => {
  const hull = tm('hullm', hullTex(), { rough: 0.6 });
  const deck = tm('deckm', plankTex(), { rough: 0.8, rep: [3, 1] });
  const wood = tm('mast', null, { color: '#4A3424', rough: 0.7 });
  const sail = tm('sailm', sailTex(), { rough: 0.95, side: THREE.DoubleSide });
  const rope = tm('rope', null, { color: '#2A241C', rough: 0.9 });
  const metal = tm('davitm', null, { color: '#3A3A3E', rough: 0.4, metal: 0.7 });
  const roll = 0.03 * Math.sin(t * 0.9), pitch = 0.015 * Math.sin(t * 0.6 + 1);
  const wheelRot = 0.35 * Math.sin(t * 0.7);
  return (
    <group rotation={[roll, 0, pitch]} position={[0, 0.05 * Math.sin(t * 0.8), 0]}>
      <mesh position={[0, 0, -0.8]} material={hull} castShadow receiveShadow><extrudeGeometry args={[hullShape, { depth: 1.6, bevelEnabled: false }]} /></mesh>
      <Box p={[0.1, DECK + 0.08, 0]} s={[6.4, 0.05, 1.5]} m={deck} />
      <Box p={[0.2, DECK + 0.35, 0]} s={[0.9, 0.5, 1.0]} m={wood} />
      {/* Masten und Rahen; die Segel hängen halb */}
      {[[1.2, 5.2], [-0.8, 4.8]].map(([x, h], i) => <group key={i}>
        <Box p={[x, DECK + h / 2, 0]} s={[0.1, h, 0.1]} m={wood} />
        {[0.45, 0.68, 0.88].map((k, j) => <group key={j}>
          <Box p={[x, DECK + h * k, 0]} s={[0.05, 0.05, 2.2 - j * 0.5]} m={wood} />
          {(i + j) % 2 === 0 && <mesh position={[x + 0.02, DECK + h * k - (0.45 * sails) * (1 - j * 0.2), 0]} rotation={[0, Math.PI / 2, 0.05 * Math.sin(t + j)]} material={sail}>
            <planeGeometry args={[2.1 - j * 0.5, 0.9 * sails * (1 - j * 0.2)]} /></mesh>}
        </group>)}
      </group>)}
      <Box p={[3.0, DECK + 0.6, 0]} s={[1.8, 0.05, 0.05]} r={[0, 0, 0.35]} m={wood} />
      {/* Taue */}
      {[-0.7, 0.7].map((z) => <Box key={z} p={[0.2, DECK + 2.4, z]} s={[0.02, 4.6, 0.02]} r={[z > 0 ? -0.15 : 0.15, 0, 0]} m={rope} />)}
      {/* Steuerrad */}
      <group position={WHEEL} rotation={[0, Math.PI / 2, 0]}>
        <group rotation={[0, 0, wheelRot]}>
          <mesh material={wood}><torusGeometry args={[0.32, 0.025, 8, 28]} /></mesh>
          {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[0, 0, 0]} s={[0.78, 0.03, 0.03]} r={[0, 0, (i * Math.PI) / 8]} m={wood} cast={false} />)}
        </group>
        <Box p={[0, -0.35, -0.08]} s={[0.12, 0.5, 0.12]} m={wood} />
      </group>
      {/* Davits am Heck; das Boot hängt nur, wenn boatOn */}
      {[-0.55, 0.55].map((z) => <group key={z}>
        <Box p={[DAVIT[0], DAVIT[1] + 0.35, z]} s={[0.06, 0.7, 0.06]} m={metal} />
        <Box p={[DAVIT[0] - 0.2, DAVIT[1] + 0.68, z]} s={[0.4, 0.05, 0.05]} m={metal} />
        <Box p={[DAVIT[0] - 0.38, DAVIT[1] + 0.35 + 0.0, z]} s={[0.015, 0.62, 0.015]} r={[0.25 * Math.sin(t * 1.6 + z), 0, 0.2 * Math.sin(t * 1.3 + z)]} m={rope} />
      </group>)}
      {boatOn && <Box p={[DAVIT[0] - 0.38, DAVIT[1] + 0.05, 0]} s={[0.4, 0.25, 1.3]} m={wood} />}
    </group>
  );
};
const Rowboat: React.FC<{ p: V3; r?: number; lantern?: boolean; t: number }> = ({ p, r = 0, lantern, t }) => {
  const wood = tm('rowb', null, { color: '#9A7A58', rough: 0.8 });
  const wake = bm('wake', () => new THREE.MeshBasicMaterial({ color: '#E8EEF4', transparent: true, opacity: 0.5, depthWrite: false }));
  return <group position={[p[0], p[1] + 0.03 * Math.sin(t * 1.5), p[2]]} rotation={[0, r, 0.04 * Math.sin(t * 1.2)]} scale={1.3}>
    <mesh position={[-1.4, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={wake}><planeGeometry args={[2.2, 0.35]} /></mesh>
    <Box p={[0, 0.08, 0]} s={[1.3, 0.22, 0.45]} m={wood} />
    <mesh position={[0.75, 0.08, 0]} rotation={[0, 0, 0]} material={wood}><coneGeometry args={[0.24, 0.35, 4]} /></mesh>
    {[-1, 1].map((sd) => <Box key={sd} p={[-0.1, 0.12, sd * 0.45]} s={[0.04, 0.03, 0.7]} r={[0, 0.4 * Math.sin(t * 2.2), 0]} m={wood} />)}
    {lantern && <group position={[0.4, 0.35, 0]}><Box p={[0, 0, 0]} s={[0.08, 0.12, 0.08]} m={tm('lantc', null, { color: '#2A2420', emissive: '#FFB060', emi: 1.2 })} /><Glow p={[0, 0, 0]} s={0.8} col={WARM} o={0.5} /></group>}
  </group>;
};
const Sea: React.FC<{ t: number }> = ({ t }) => {
  const sea = tm('seam', seaTex(), { rough: 0.35, metal: 0.15, rep: [24, 24] });
  const foam = bm('foam', () => new THREE.MeshBasicMaterial({ color: '#DCE4EE', transparent: true, opacity: 0.45, depthWrite: false }));
  return <group>
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sea} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
    {Array.from({ length: 50 }, (_, i) => { const x = (rnd(i) - 0.5) * 60, z = (rnd(i + 1) - 0.5) * 60 + ((t * 0.4 + rnd(i + 2) * 10) % 10) - 5;
      return <mesh key={i} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0.2]} material={foam}><planeGeometry args={[0.8 + rnd(i + 3) * 1.5, 0.05]} /></mesh>; })}
    <Glow p={[30, 18, -80]} s={30} col="#E8EEF8" o={0.25} />
  </group>;
};

// ---------------------------------------------------------------- Orte
const See: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const away = n === 13 ? smooth(clamp((t - (T.weiter - 1.2)) / 3.0)) : n === 14 ? 1 : 0;
  const boatLeave = n === 13 ? smooth(clamp((t - (T.alle - 0.2)) / 2.4)) : 0;
  return (
    <group>
      <Sea t={t} />
      <group position={[n === 14 ? 7 : away * 10, 0, 0]}><Ship t={t} boatOn={n === 13 && boatLeave < 0.05} sails={n === 13 || n === 14 ? 0.95 : 0.75} /></group>
      {/* das andere Schiff im Dunst und sein Ruderboot (3) */}
      {n === 3 && <group>
        <group position={[-13, 0, -7]} scale={0.9}><Ship t={t + 2} boatOn sails={0.9} /></group>
        <Rowboat t={t} lantern p={[-2.5 - 4 * (1 - smooth(clamp((t - cutOf(3)) / 4))), 0, 3.2]} r={-0.3} />
      </group>}
      {/* das Rettungsboot rudert weg (13) */}
      {n === 13 && boatLeave > 0.02 && <Rowboat t={t} p={[-3.6 - boatLeave * 1.5, 0, 1.2 + boatLeave * 3]} r={-0.6} />}
      <Motes t={t} c={[0, 2, 2]} r={[8, 2, 6]} n={24} col="#E0E8F4" o={0.2} s={0.02} />
    </group>
  );
};
const Raum: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('hold', plankTex(), { rough: 0.85, rep: [3, 2], color: '#8A7060' });
  const metal = tm('pump', null, { color: '#5A5A5E', rough: 0.4, metal: 0.7 });
  const full = tm('barrelf', barrelTex(false), { rough: 0.7 }), empty = tm('barrele', barrelTex(true), { rough: 0.7, emissive: '#FFB060', emi: 0 });
  const water = bm('holdwater', () => new THREE.MeshStandardMaterial({ color: '#3A6A78', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.7 }) as unknown as THREE.MeshBasicMaterial);
  const mark = n === 10 ? smooth(clamp((t - (T.neun - 0.1)) / 0.6)) : 0;
  const wl = n === 11 ? 0.04 + 0.16 * smooth(clamp((t - (T.wasser - 0.6)) / 1.4)) : n === 12 ? 0.2 : 0.04;
  const vapour = n === 12 ? smooth(clamp((t - (T.explodiert - 1.6)) / 1.2)) : 0;
  const sway = 0.08 * Math.sin(t * 1.1);
  return (
    <group>
      <Plane p={LP(0, 0, 0)} s={[8, 10]} r={[-Math.PI / 2, 0, 0]} m={wall} />
      <Box p={LP(0, 1.3, -3.2)} s={[6, 2.6, 0.1]} m={wall} />
      {[-2.4, 2.4].map((x) => <Box key={x} p={LP(x, 1.3, 0)} s={[0.1, 2.6, 7]} m={wall} />)}
      <Box p={LP(0, 2.5, 0)} s={[5, 0.1, 7]} m={wall} />
      {/* Fässer in Reihen; neun sind leer und werden markiert */}
      {Array.from({ length: 5 }, (_, row) => Array.from({ length: 6 }, (_, col) => {
        const i = row * 6 + col, isEmpty = [2, 5, 9, 13, 16, 20, 23, 26, 28].includes(i);
        return <group key={i} position={LP(-1.75 + col * 0.7, 0.34, -2.8 + row * 0.62)}>
          <mesh material={isEmpty && mark > 0 ? tm('barrelemark', barrelTex(true), { rough: 0.7, emissive: '#FFB060', emi: 0.35 }) : isEmpty && n >= 10 ? empty : full} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.3, 0.68, 18]} /></mesh>
        </group>;
      }))}
      {/* Pumpe: zerlegt am Boden (11, 12) */}
      <group position={LP(-1.6, 0, 0.6)}>
        <mesh position={[0, 0.5, 0]} material={metal}><cylinderGeometry args={[0.08, 0.08, 1.0, 14]} /></mesh>
        {n >= 11 && [[0.4, 0.06, 0.3, 0.5], [0.6, 0.05, -0.1, 1.2], [0.2, 0.04, 0.5, 0.2]].map(([x, y, z, r], i) => <Box key={i} p={[x, y, z]} s={[0.35, 0.06, 0.08]} r={[0, r, 0]} m={metal} />)}
        {n < 11 && <Box p={[0, 1.05, 0]} s={[0.4, 0.06, 0.08]} m={metal} />}
      </group>
      {/* Wasser im Rumpf */}
      <mesh position={LP(0, wl, 0)} rotation={[-Math.PI / 2, 0, 0]} material={water}><planeGeometry args={[4.8, 6.8]} /></mesh>
      {/* Laterne */}
      <group position={LP(0.2, 2.1, 0.4)} rotation={[0, 0, sway]}>
        <Box p={[0, -0.25, 0]} s={[0.01, 0.5, 0.01]} m={metal} />
        <Box p={[0, -0.55, 0]} s={[0.14, 0.2, 0.14]} m={tm('lanth', null, { color: '#2A2420', emissive: '#FFB060', emi: 1.4 })} />
        <Glow p={[0, -0.55, 0]} s={1.2} col={WARM} o={0.55} />
      </group>
      {/* Alkoholdunst über den Fässern (12) */}
      {vapour > 0 && Array.from({ length: 22 }, (_, i) => { const u = ((t * 0.12 + rnd(i)) % 1); return <Glow key={i} p={LP(-1.8 + rnd(i + 1) * 3.6, 0.7 + u * 1.3, -2.6 + rnd(i + 2) * 2.4)} s={0.6 + u * 0.8} col="#D8E8C0" o={0.3 * vapour * (1 - u)} />; })}
      <Motes t={t} c={LP(0, 1.2, -0.5)} r={[2, 0.8, 2]} n={20} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};
const Kajuete: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('cabwall', plankTex(), { rough: 0.85, rep: [3, 2], color: '#9A8068' });
  const floor = tm('cabfloor', plankTex(), { rough: 0.8, rep: [4, 4], color: '#6A5040' });
  const wood = tm('cabwood', null, { color: '#3A2618', rough: 0.5 });
  const sack = tm('sack', null, { color: '#B8A078', rough: 0.95 });
  const tin = tm('tin', null, { color: '#8A8A90', rough: 0.35, metal: 0.7 });
  const cloth = tm('coat', null, { color: '#2A3448', rough: 0.9 });
  const pin = tm('cpin', null, { color: '#B82A1E', rough: 0.4 });
  const k = n === 6 ? Math.round(10 * clamp((t - (T.zehn - 0.2)) / 4.0)) : 0;   // die Zeichen verblassen nacheinander
  const lineChars = n === 8 ? Math.round(20 * clamp((t - (T.azoren - 0.5)) / 1.0)) : 20;
  const shown = [T.seeung, T.piraten, T.doyle - 0.3];
  const stampIn = n === 9 ? smooth(clamp((t - (T.erfunden - 0.05)) / 0.15)) : 0;
  return (
    <group>
      <Plane p={KP(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={KP(0, 1.5, -1.3)} s={[8, 3, 0.1]} m={wall} />
      {/* Regal mit Vorräten (5) */}
      <group position={KP(-2.6, 0, -1.05)}>
        {[0.4, 0.95, 1.5].map((y) => <Box key={y} p={[0, y, 0]} s={[1.4, 0.05, 0.4]} m={wood} />)}
        {Array.from({ length: 5 }, (_, i) => <mesh key={'s' + i} position={[-0.5 + i * 0.25, 0.58, 0]} material={sack} castShadow><sphereGeometry args={[0.13, 12, 10]} /></mesh>)}
        {Array.from({ length: 8 }, (_, i) => <mesh key={'t' + i} position={[-0.56 + i * 0.16, 1.05, 0.02]} material={tin}><cylinderGeometry args={[0.06, 0.06, 0.16, 14]} /></mesh>)}
        {Array.from({ length: 4 }, (_, i) => <mesh key={'b' + i} position={[-0.45 + i * 0.3, 1.66, 0]} rotation={[Math.PI / 2, 0, 0]} material={tm('barrelf', barrelTex(false), { rough: 0.7 })}><cylinderGeometry args={[0.12, 0.12, 0.3, 14]} /></mesh>)}
      </group>
      {/* Seekiste, Mantel am Haken, Stiefel (5) */}
      <Box p={KP(1.0, 0.22, -0.7)} s={[0.9, 0.44, 0.5]} m={wood} />
      <Box p={KP(1.0, 0.62, -0.98)} s={[0.92, 0.5, 0.06]} r={[-0.25, 0, 0]} m={wood} />
      <Box p={KP(0.85, 0.46, -0.7)} s={[0.4, 0.06, 0.4]} r={[0, 0.2, 0]} m={tm('shirt', null, { color: '#C8C0B0', rough: 0.95 })} />
      <Box p={KP(1.2, 0.47, -0.65)} s={[0.3, 0.08, 0.3]} r={[0, -0.3, 0]} m={tm('shirt2', null, { color: '#5A6A8A', rough: 0.95 })} />
      <Box p={KP(2.2, 1.35, -1.2)} s={[0.5, 0.85, 0.06]} m={cloth} />
      {[0.75, 0.95].map((x) => <Box key={x} p={KP(x + 0.5, 0.12, -0.35)} s={[0.12, 0.24, 0.3]} m={tm('boot', null, { color: '#1A1410', rough: 0.6 })} />)}
      {/* Tisch mit Musterrolle (6) und Logbuch (8) */}
      <Box p={KP(-0.4, DESK_Y / 2, 0)} s={[2.2, DESK_Y, 0.9]} m={wood} />
      <Plane p={KP(0, DESK_Y + 0.006, 0)} s={[0.4, 0.48]} r={[-Math.PI / 2, 0, 0]} m={flat('rosterm' + k, rosterTex(k))} />
      <Box p={KP(-0.9, DESK_Y + 0.01, 0)} s={[0.52, 0.02, 0.66]} m={tm('logcover', null, { color: '#4A2A18', rough: 0.6 })} />
      <Plane p={KP(-0.9, DESK_Y + 0.022, 0)} s={[0.46, 0.6]} r={[-Math.PI / 2, 0, 0]} m={flat('logm' + lineChars, logTex(lineChars))} />
      {/* Pinnwand mit den Legenden (9) */}
      <Box p={KP(0.6, 1.45, -1.22)} s={[1.9, 1.15, 0.05]} m={tm('ccork', null, { color: '#A8784A', rough: 0.95 })} />
      {[0, 1, 2].map((i) => { const pop = n === 9 ? smooth(clamp((t - (shown[i] - 0.12)) / 0.18)) : 0; if (pop <= 0) return null;
        return <group key={i} position={KP(0.1 + i * 0.5, 1.45, -1.18)} rotation={[0, 0, (i - 1) * 0.06]} scale={[pop, pop, 1]}>
          <Plane p={[0, 0, 0]} s={[0.42, 0.49]} m={flat('legm' + i, legendTex(i))} />
          <mesh position={[0, 0.2, 0.02]} material={pin}><sphereGeometry args={[0.018, 10, 8]} /></mesh>
          {i < 2 && stampIn > 0 && <mesh position={[0, -0.02, 0.012]} rotation={[0, 0, -0.25]} scale={[1.6 - 0.6 * stampIn, 1.6 - 0.6 * stampIn, 1]} material={bm('stampm', () => new THREE.MeshBasicMaterial({ map: stampTex(), transparent: true, depthWrite: false, toneMapped: false }))}><planeGeometry args={[0.4, 0.125]} /></mesh>}
        </group>; })}
      <Glow p={KP(0.4, DESK_Y + 0.8, -0.5)} s={1.8} col={WARM} o={0.3} />
      <Motes t={t} c={KP(0, 1.3, -0.3)} r={[1.8, 0.6, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.005} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'raum') return [{ pos: LP(0.2, 1.5, 0.4), col: WARM, i: 3.2 + 0.3 * Math.sin(t * 3) }];
  if (tod === 'kajuete') return [{ pos: KP(0.2, 1.9, 0.8), col: '#FFD8A0', i: 3.0 }, { pos: KP(1.0, 1.3, 0.4), col: '#FFC888', i: 2.0 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  return (
    <group>
      {tod === 'see' && <See t={t} n={n} />}
      {tod === 'raum' && <Raum t={t} n={n} />}
      {tod === 'kajuete' && <Kajuete t={t} n={n} />}
    </group>
  );
};
