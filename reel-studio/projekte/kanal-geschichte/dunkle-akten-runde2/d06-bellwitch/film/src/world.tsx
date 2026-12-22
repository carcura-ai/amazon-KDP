// Die Welt von Dunkle Akte 06: das Blockhaus bei Nacht, die Stube (Holzwand mit Klopfen und Kratzern, Bett, Kerze, Fläschchen),
// das Archiv (Notiz zu Jackson, Pinnwand, Zeitung/Gericht/Kirche ohne Eintrag, das Buch von 1894). Keine Figuren, keine echten Gesichter.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, WIN, SP, AP, DESK_Y } from './cues';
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
const flat = (key: string, tex: THREE.Texture) => tm(key, tex, { rough: 0.9, noBump: true });

// ---------------------------------------------------------------- Texturen
const logTex = () => ct('logs', 512, 512, (g, r) => {
  g.fillStyle = '#4A3424'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, '#2A1C12'); gr.addColorStop(0.2, '#6A4A32'); gr.addColorStop(0.7, '#523826'); gr.addColorStop(1, '#1A120C'); g.fillStyle = gr; g.fillRect(0, y, 512, 64); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 10 + r() * 30, 1); }
});
const plankTex = () => ct('planks', 512, 512, (g, r) => { g.fillStyle = '#5A4030'; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 3, 512); } for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 1, 8 + r() * 30); } });
const scratchTex = () => ct('scratch', 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const x0 = 120 + k * 50 + r() * 20, y0 = 110 + r() * 30; for (let j = 0; j < 4; j++) { g.strokeStyle = `rgba(220,190,150,${0.7 - j * 0.1})`; g.lineWidth = 5 - j; g.beginPath(); g.moveTo(x0 + j * 12, y0); g.quadraticCurveTo(x0 + j * 12 + 20, y0 + 150, x0 + j * 12 + 6, y0 + 300); g.stroke(); } }
});
const quiltTex = () => ct('quilt', 512, 512, (g) => { const c = ['#8A3A2A', '#C8B088', '#3A4A6A', '#A88A5A']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = c[(x + y * 3) % 4]; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
const paperBase = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, col = '#E8DEC4') => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 3); } };
const noteTex = () => ct('jnote', 640, 420, (g, r) => {
  paperBase(g, r, 640, 420); g.fillStyle = '#2A2420'; g.font = `italic 400 44px ${SERIF}`; g.fillText('Besuch auf der Farm:', 40, 90);
  g.font = `italic 700 60px ${SERIF}`; g.fillText('Andrew Jackson', 40, 190); g.fillStyle = '#A83A2A'; g.font = `800 150px ${FONT}`; g.fillText('?', 520, 220);
  g.fillStyle = 'rgba(60,50,40,0.75)'; g.font = `400 34px ${FONT}`; g.fillText('Quelle: keine', 40, 330);
});
const docTex = (k: number) => ct('doc' + k, 512, 640, (g, r) => {
  paperBase(g, r, 512, 640, k === 0 ? '#E2DAC6' : '#D8C8A8'); g.fillStyle = '#2A2420'; g.textAlign = 'center';
  const head = ['ZEITUNG', 'GERICHT', 'KIRCHE'][k]; g.font = `800 64px ${FONT}`; g.fillText(head, 256, 110); g.font = `400 34px ${SERIF}`; g.fillText('Tennessee 1817–1821', 256, 170);
  g.strokeStyle = 'rgba(42,36,32,0.25)'; g.lineWidth = 3; for (let y = 230; y < 600; y += 44) { g.beginPath(); g.moveTo(60, y); g.lineTo(452, y); g.stroke(); }
  g.fillStyle = 'rgba(42,36,32,0.55)'; g.font = `italic 400 34px ${SERIF}`; g.fillText('kein Eintrag', 256, 420);
});
const crossTex = () => ct('cross', 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = '#C0301E'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 40); g.lineTo(216, 216); g.moveTo(216, 40); g.lineTo(40, 216); g.stroke(); });
const bookTex = (year: number) => ct('book' + year, 512, 700, (g, r) => {
  g.fillStyle = '#5A2418'; g.fillRect(0, 0, 512, 700); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 700, 3, 3); }
  g.strokeStyle = '#D8B060'; g.lineWidth = 6; g.strokeRect(30, 30, 452, 640); g.fillStyle = '#E8C878'; g.textAlign = 'center';
  g.font = `700 54px ${SERIF}`; g.fillText('Die Geschichte', 256, 200); g.fillText('der Hexe', 256, 270); g.font = `800 120px ${SERIF}`; g.fillText(String(year), 256, 500);
});
const posterTex = (k: number) => ct('post' + k, 384, 448, (g, r) => {
  paperBase(g, r, 384, 448, ['#E8DCC0', '#D8CCB0', '#E0D2B8', '#DCD0B4', '#E4D8BE', '#D4C8AC'][k]);
  g.fillStyle = ['#2A2420', '#7A2418', '#2A2420', '#3A2A4A', '#7A2418', '#2A2420'][k]; g.textAlign = 'center';
  const t = [['DIE', 'HEXE'], ['SPUK', '1817'], ['DIE', 'STIMME'], ['TENNES-', 'SEE'], ['DER', 'FLUCH'], ['DIE', 'FARM']][k];
  g.font = `800 76px ${FONT}`; g.fillText(t[0], 192, 190); g.fillText(t[1], 192, 280);
});

// ---------------------------------------------------------------- Orte
const Hof: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const logs = tm('logm', logTex(), { rough: 0.85, rep: [2, 1] });
  const roof = tm('roofb', plankTex(), { rough: 0.9, color: '#3A2C24' });
  const ground = tm('hofground', null, { color: '#1E2418', rough: 0.95 });
  const fence = tm('fence', null, { color: '#3A2C20', rough: 0.9 });
  const trunk = tm('trunk', null, { color: '#2A2018', rough: 0.9 });
  const lit = n === 13 ? 1 - smooth(clamp((t - (T.kaum - 0.1)) / 0.35)) : 1;
  const winM = tm('winm' + Math.round(lit * 10), null, { color: '#2A2016', emissive: '#FFB060', emi: 1.6 * lit });
  const lanterns = n === 4 ? clamp((t - cutOf(4)) / Math.max(0.5, cutOf(5) - cutOf(4))) : 0;
  return (
    <group>
      <Plane p={[0, 0, 5]} s={[80, 50]} r={[-Math.PI / 2, 0, 0]} m={ground} />
      {/* Blockhaus */}
      <Box p={[0, 1.0, -1.6]} s={[4.4, 2.0, 3.2]} m={logs} />
      <mesh position={[0, 2.0, -1.6]} rotation={[0, 0, 0]} material={roof} castShadow><cylinderGeometry args={[0.001, 2.6, 1.3, 4, 1, false, Math.PI / 4]} /></mesh>
      <Box p={[1.8, 2.6, -2.2]} s={[0.4, 1.4, 0.4]} m={tm('chim', null, { color: '#4A4440', rough: 0.9 })} />
      <Box p={[-0.9, 0.75, 0.01]} s={[0.8, 1.5, 0.04]} m={roof} />
      <Box p={[WIN[0], WIN[1], WIN[2]]} s={[0.7, 0.55, 0.04]} m={winM} />
      {lit > 0.05 && <Glow p={[WIN[0], WIN[1], 0.3]} s={2.0} col={WARM} o={0.5 * lit} />}
      {/* Zaun */}
      {Array.from({ length: 14 }, (_, i) => <Box key={i} p={[-6 + i * 0.9, 0.45, 3.2]} s={[0.08, 0.9, 0.08]} m={fence} />)}
      <Box p={[-0.2, 0.7, 3.2]} s={[11.8, 0.07, 0.05]} m={fence} />
      {/* kahle Bäume */}
      {[[-5, -4], [5.5, -5], [-7, 1], [7, 0.5], [-3, -8], [3, -9]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
        <Box p={[0, 1.8, 0]} s={[0.22, 3.6, 0.22]} m={trunk} />
        {[0.6, 1.2, 1.8].map((h, j) => <Box key={j} p={[0.35 * (j % 2 ? 1 : -1), 2.4 + h * 0.5, 0]} s={[0.9, 0.07, 0.07]} r={[0, 0, (j % 2 ? 1 : -1) * 0.6]} m={trunk} />)}
      </group>)}
      {/* Laternen der Nachbarn auf dem Weg */}
      {n === 4 && Array.from({ length: 4 }, (_, i) => { const u = clamp(lanterns * 1.3 - i * 0.12), x = -4.5 + u * 3.6 + i * 0.6, z = 6 - u * 3.2 + i * 0.35;
        return <group key={i} position={[x, 0.95 + 0.03 * Math.sin(t * 6 + i), z]}><Box p={[0, 0, 0]} s={[0.12, 0.16, 0.12]} m={tm('lant', null, { color: '#2A2420', emissive: '#FFB060', emi: 1.2 })} /><Glow p={[0, 0, 0]} s={1.1} col={WARM} o={0.6} /></group>; })}
      <Glow p={[-10, 14, -30]} s={4} col="#DDE6FF" o={0.7} />
      <Motes t={t} c={[0, 1.4, 2]} r={[5, 1.2, 4]} n={20} col="#C8D4FF" o={0.25} s={0.01} />
    </group>
  );
};
const Stube: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('stlogs', logTex(), { rough: 0.85, rep: [3, 2] });
  const floor = tm('stfloor', plankTex(), { rough: 0.85, rep: [3, 3] });
  const wood = tm('bedwood', null, { color: '#4A3020', rough: 0.6 });
  const sheet = tm('sheet', null, { color: '#E8E0CC', rough: 0.95 });
  const quilt = tm('quiltm', quiltTex(), { rough: 0.95 });
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5A7A6A', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.75 }), []);
  const wax = tm('wax', null, { color: '#E8DCC0', rough: 0.6 });
  const ringM = useMemo(() => new THREE.MeshBasicMaterial({ color: '#C8D8FF', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }), []);
  const scratches = useMemo(() => new THREE.MeshBasicMaterial({ map: scratchTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), []);
  // Klopfen: kurze Stöße an der Wand ab „klopft“, je 0.45 s
  const kt = n === 2 && t >= T.klopft && t < T.kratzen ? ((t - T.klopft) % 0.45) : 9;
  const knock = kt < 0.1 ? Math.sin(kt / 0.1 * Math.PI) : 0;
  const scratch = n === 2 ? smooth(clamp((t - T.kratzen) / 0.9)) : 0;
  const voice = n === 2 ? smooth(clamp((t - (T.stimmen - 0.1)) / 0.4)) : 0;
  const pull = n === 3 ? smooth(clamp((t - (T.decken + 0.1)) / 1.0)) : 0;
  const flame = n === 7 ? 1 - smooth(clamp((t - (T.ich - 0.05)) / 0.25)) : 1;
  const flick = (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3)) * flame;
  return (
    <group>
      <Plane p={SP(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <group position={SP(knock * 0.004, 0, 0)}><Box p={SP(0, 1.5, -1.45)} s={[7, 3, 0.1]} m={wall} /></group>
      {scratch > 0 && <mesh position={SP(-0.8, 1.3, -1.39)} material={scratches} scale={[1, scratch, 1]}><planeGeometry args={[0.9, 0.9]} /></mesh>}
      {knock > 0 && <Glow p={SP(-0.8, 1.3, -1.3)} s={0.9 * knock} col="#FFE0B0" o={0.25} />}
      {voice > 0 && Array.from({ length: 3 }, (_, i) => <mesh key={i} position={SP(-0.8, 1.3, -1.36)} material={ringM}>
        <ringGeometry args={[0.15 + ((t * 0.6 + i / 3) % 1) * 0.7, 0.17 + ((t * 0.6 + i / 3) % 1) * 0.7, 40]} /></mesh>)}
      {/* Bett */}
      <Box p={SP(1.0, 0.25, -0.6)} s={[1.0, 0.3, 1.8]} m={wood} />
      <Box p={SP(1.0, 0.43, -0.6)} s={[0.95, 0.08, 1.75]} m={sheet} />
      <Box p={SP(1.0, 0.6, -1.43)} s={[1.0, 0.7, 0.06]} m={wood} />
      <Box p={SP(1.0, 0.5, -1.25)} s={[0.6, 0.1, 0.3]} m={sheet} />
      <group position={SP(1.0 + pull * 0.9, 0.49 - pull * 0.1, -0.35 + pull * 0.9)} rotation={[0, pull * 0.5, pull * 0.25]}>
        <Box p={[0, 0, 0]} s={[1.0, 0.04, 1.3]} m={quilt} />
      </group>
      {/* Nachttisch mit Kerze und Fläschchen */}
      <Box p={SP(-0.35, 0.35, -0.75)} s={[0.5, 0.7, 0.45]} m={wood} />
      <mesh position={SP(-0.45, 0.78, -0.75)} material={wax} castShadow><cylinderGeometry args={[0.03, 0.03, 0.14, 16]} /></mesh>
      {flame > 0.02 && <group position={SP(-0.45, 0.87, -0.75)}>
        <mesh scale={[1, 1 + 0.2 * Math.sin(t * 13), 1]}><sphereGeometry args={[0.012 * flick + 0.002, 10, 8]} /><meshBasicMaterial color="#FFE6A0" toneMapped={false} /></mesh>
        <Glow p={[0, 0.01, 0]} s={0.6 * flick} col={WARM} o={0.7 * flame} />
      </group>}
      {flame <= 0.02 && n === 7 && Array.from({ length: 6 }, (_, i) => { const u = ((t - T.ich) * 0.5 + i / 6) % 1; return <Glow key={i} p={SP(-0.45 + 0.02 * Math.sin(t * 2 + i), 0.88 + u * 0.4, -0.75)} s={0.06 + u * 0.08} col="#B8B8C0" o={0.25 * (1 - u)} />; })}
      {(n === 6 || n === 7) && <group position={SP(-0.25, 0.71, -0.7)} rotation={[0, 0, n === 6 && t > T.flaeschchen ? 0 : 0]}>
        <mesh position={[0, 0.05, 0]} material={glass}><cylinderGeometry args={[0.025, 0.03, 0.1, 16]} /></mesh>
        <mesh position={[0, 0.115, 0]} material={tm('cork', null, { color: '#8A6A44', rough: 0.9 })}><cylinderGeometry args={[0.012, 0.012, 0.03, 10]} /></mesh>
      </group>}
      <Motes t={t} c={SP(0, 1.2, -0.4)} r={[1.6, 0.8, 0.8]} n={18} col="#FFD8A0" o={0.25} s={0.005} />
    </group>
  );
};
const Archiv: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wood = tm('ardesk', null, { color: '#3A2618', rough: 0.5 });
  const wall = tm('arwall', null, { color: '#3A3028', rough: 0.95 });
  const floor = tm('arfloor', null, { color: '#2A1E16', rough: 0.7 });
  const cork = tm('arcork', null, { color: '#A8784A', rough: 0.95 });
  const pin = tm('arpin', null, { color: '#B82A1E', rough: 0.4 });
  const cross = useMemo(() => new THREE.MeshBasicMaterial({ map: crossTex(), transparent: true, depthWrite: false, toneMapped: false }), []);
  const crossAt = [T.zeitung - 0.25, T.gericht - 0.15, T.kirche - 0.15];
  const year = n === 11 ? Math.round(1817 + 77 * smooth(clamp((t - (T.y1894 - 1.6)) / 1.5))) : 1894;
  const bookIn = n === 11 ? smooth(clamp((t - cutOf(11)) / 0.5)) : 0;
  return (
    <group>
      <Plane p={AP(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={AP(0, 1.6, -1.3)} s={[8, 3.2, 0.1]} m={wall} />
      <Box p={AP(0, DESK_Y / 2, 0)} s={[3.4, DESK_Y, 1.1]} m={wood} />
      {/* Pinnwand voller Zettel (8) */}
      <Box p={AP(0.6, 1.45, -1.22)} s={[2.2, 1.3, 0.05]} m={cork} />
      {Array.from({ length: 6 }, (_, k) => { const pop = n === 8 ? smooth(clamp((t - cutOf(8) - k * 0.18) / 0.2)) : 1; if (pop <= 0) return null;
        return <group key={k} position={AP(-0.15 + (k % 3) * 0.75, 1.75 - Math.floor(k / 3) * 0.62, -1.17)} rotation={[0, 0, (rnd(k) - 0.5) * 0.12]} scale={[pop, pop, 1]}>
          <Plane p={[0, 0, 0]} s={[0.42, 0.49]} m={flat('postm' + k, posterTex(k))} />
          <mesh position={[0, 0.2, 0.02]} material={pin}><sphereGeometry args={[0.016, 10, 8]} /></mesh></group>; })}
      {/* Zeitung, Gericht, Kirche mit Kreuzen (9, 10) */}
      {[0, 1, 2].map((k) => { const c = n === 10 ? smooth(clamp((t - crossAt[k]) / 0.15)) : n > 10 ? 1 : 0;
        return <group key={k} position={AP(-0.12 + k * 0.12, DESK_Y + 0.006 + k * 0.001, -0.46 + k * 0.46)} rotation={[-Math.PI / 2, 0, (k - 1) * 0.06]}>
          <Plane p={[0, 0, 0]} s={[0.34, 0.42]} m={flat('docm' + k, docTex(k))} />
          {c > 0 && <mesh position={[0, 0, 0.003]} material={cross} scale={[0.3 + 0.7 * c, 0.3 + 0.7 * c, 1]}><planeGeometry args={[0.3, 0.3]} /></mesh>}
        </group>; })}
      {/* die Notiz zu Jackson (5) */}
      <Plane p={AP(1.2, DESK_Y + 0.006, 0.05)} s={[0.42, 0.28]} r={[-Math.PI / 2, 0, 0.04]} m={flat('jnotem', noteTex())} />
      {/* das Buch von 1894 (11) */}
      {n === 11 && <group position={AP(-1.3, DESK_Y + 0.02 + (1 - bookIn) * 0.3, 0.05)} rotation={[-Math.PI / 2, 0, (1 - bookIn) * 0.4]}>
        <Box p={[0, 0, -0.012]} s={[0.34, 0.46, 0.03]} m={tm('bookside', null, { color: '#E8DCC0', rough: 0.9 })} />
        <Plane p={[0, 0, 0.004]} s={[0.34, 0.46]} m={flat('bookm' + year, bookTex(year))} />
      </group>}
      <Glow p={AP(0.6, DESK_Y + 0.7, -0.6)} s={1.8} col={WARM} o={0.3} />
      <Motes t={t} c={AP(0, 1.3, -0.3)} r={[1.8, 0.6, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.005} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'stube') { const fl = n === 7 ? 1 - smooth(clamp((t - (T.ich - 0.05)) / 0.25)) : 1; return [{ pos: SP(-0.45, 1.0, -0.6), col: WARM, i: (2.6 + 0.4 * Math.sin(t * 17)) * fl + 0.05 }, { pos: SP(1.5, 2.2, 1.2), col: '#6A7AB0', i: 0.6 }]; }
  if (tod === 'archiv') return [{ pos: AP(0.4, 1.8, 0.6), col: '#FFD8A0', i: 3.2 }];
  if (n === 13) return [{ pos: [WIN[0], WIN[1], 0.6], col: WARM, i: 2.2 * (1 - smooth(clamp((t - (T.kaum - 0.1)) / 0.35))) }];
  return [{ pos: [WIN[0], WIN[1], 0.6], col: WARM, i: 2.2 }];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void rnd;
  return (
    <group>
      {tod === 'nacht' && <Hof t={t} n={n} />}
      {tod === 'stube' && <Stube t={t} n={n} />}
      {tod === 'archiv' && <Archiv t={t} n={n} />}
    </group>
  );
};
