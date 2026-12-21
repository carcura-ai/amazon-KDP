// Die Welt von Dunkle Akte 02: die Vitrine im Museum, die Wohnung von 1970 (Sofa, Bett, Tür, Zettel), die Séance mit Kerze,
// das Filmset mit Lichtkegel und Klappe. Die Puppe ist bis zur Auflösung nur ein schwarzer Umriss. Alles ist eine Funktion von t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, lerp, rnd, CASE, DOLL, SIGN, A, TABLE, SOFA, BED, ADOOR, SE, ST } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes, Beam } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';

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

// ---------------------------------------------------------------- die Puppe (drei Fassungen) – eigene, allgemeine Stoffpuppe
// Umriss: großer runder Kopf mit Wollhaar-Rand, Kleid als Dreieck, Arme und Beine wie Stoffschläuche; sitzend
const dollShape = (g: CanvasRenderingContext2D, k = 1) => {
  g.beginPath(); g.ellipse(256, 170 * k + 0, 118, 112, 0, 0, 7); g.fill();   // Kopf
  for (let i = 0; i < 26; i++) { const a = Math.PI * (0.95 + i / 25 * 1.1); g.beginPath(); g.arc(256 + Math.cos(a) * 128, 170 + Math.sin(a) * 120, 26, 0, 7); g.fill(); }   // Wollhaar
  g.beginPath(); g.moveTo(206, 270); g.lineTo(306, 270); g.lineTo(380, 470); g.lineTo(132, 470); g.closePath(); g.fill();   // Kleid
  g.lineCap = 'round'; g.lineWidth = 44; g.beginPath(); g.moveTo(214, 300); g.lineTo(150, 420); g.moveTo(298, 300); g.lineTo(362, 420); g.stroke();   // Arme
  g.lineWidth = 50; g.beginPath(); g.moveTo(206, 460); g.lineTo(190, 600); g.moveTo(306, 460); g.lineTo(322, 600); g.stroke();   // Beine (nach vorn hängend)
};
const dollShadowTex = () => ct('dollsil', 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640); g.fillStyle = '#060608'; g.strokeStyle = '#060608'; dollShape(g);
  g.fillStyle = 'rgba(230,230,240,0.9)'; [214, 298].forEach((x) => { g.beginPath(); g.arc(x, 168, 6, 0, 7); g.fill(); });   // zwei Knopfaugen glänzen
});
const dollRealTex = () => ct('dollreal', 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  // Beine: cremefarbener Stoff, braune Schuhe
  g.lineCap = 'round'; g.strokeStyle = '#F2E6D2'; g.lineWidth = 50; g.beginPath(); g.moveTo(206, 460); g.lineTo(190, 590); g.moveTo(306, 460); g.lineTo(322, 590); g.stroke();
  g.fillStyle = '#5A3A24'; [190, 322].forEach((x) => { g.beginPath(); g.ellipse(x, 600, 34, 22, 0, 0, 7); g.fill(); });
  // Kleid: grün mit weißer Schürze
  g.fillStyle = '#3A7A5A'; g.beginPath(); g.moveTo(206, 270); g.lineTo(306, 270); g.lineTo(380, 470); g.lineTo(132, 470); g.closePath(); g.fill();
  g.fillStyle = '#F6F2EA'; g.beginPath(); g.moveTo(226, 300); g.lineTo(286, 300); g.lineTo(320, 460); g.lineTo(192, 460); g.closePath(); g.fill();
  g.strokeStyle = '#F2E6D2'; g.lineWidth = 44; g.beginPath(); g.moveTo(214, 300); g.lineTo(150, 420); g.moveTo(298, 300); g.lineTo(362, 420); g.stroke();
  // Wollhaar rot
  g.fillStyle = '#C83A22'; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.95 + i / 25 * 1.1); g.beginPath(); g.arc(256 + Math.cos(a) * 128, 170 + Math.sin(a) * 120, 26, 0, 7); g.fill(); }
  g.strokeStyle = '#E2583A'; g.lineWidth = 4; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.95 + i / 25 * 1.1); g.beginPath(); g.arc(256 + Math.cos(a) * 128, 170 + Math.sin(a) * 120, 16, a, a + 2.5); g.stroke(); }
  // Gesicht
  g.fillStyle = '#F6EAD8'; g.beginPath(); g.ellipse(256, 170, 112, 106, 0, 0, 7); g.fill();
  g.fillStyle = '#1A1A1E'; [214, 298].forEach((x) => { g.beginPath(); g.arc(x, 160, 15, 0, 7); g.fill(); });   // Knopfaugen
  g.fillStyle = '#FFFFFF'; [210, 294].forEach((x) => { g.beginPath(); g.arc(x, 155, 4, 0, 7); g.fill(); });
  g.fillStyle = 'rgba(230,110,110,0.55)'; [190, 322].forEach((x) => { g.beginPath(); g.ellipse(x, 205, 22, 14, 0, 0, 7); g.fill(); });   // Bäckchen
  g.strokeStyle = '#B8322C'; g.lineWidth = 7; g.beginPath(); g.arc(256, 200, 44, 0.2, Math.PI - 0.2); g.stroke();   // Lächeln, gestickt
  g.strokeStyle = 'rgba(80,60,40,0.5)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.ellipse(256, 170, 106, 100, 0, 0, 7); g.stroke(); g.setLineDash([]);
});
// die Filmpuppe nur als bleiche Gestalt: Locken, Rüschenkleid, weißes Gesicht mit leeren dunklen Augen – keine Kopie eines Filmdesigns
const dollPorcelainTex = () => ct('dollporz', 512, 640, (g) => {
  g.clearRect(0, 0, 512, 640);
  g.fillStyle = '#1A1418'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(150 + i * 26, 250 + Math.abs(i - 4) * -8 + 40, 22, 70, 0, 0, 7); g.fill(); }   // Locken
  g.fillStyle = '#E8E2E0'; g.beginPath(); g.moveTo(200, 280); g.lineTo(312, 280); g.lineTo(420, 560); g.lineTo(92, 560); g.closePath(); g.fill();
  g.strokeStyle = '#B8B0B0'; g.lineWidth = 6; for (let y = 330; y < 560; y += 40) { g.beginPath(); g.moveTo(130 + (560 - y) * 0.0, y); g.lineTo(382, y); g.stroke(); }
  g.fillStyle = '#F4F0EE'; g.beginPath(); g.ellipse(256, 170, 92, 108, 0, 0, 7); g.fill();
  g.fillStyle = '#1A1418'; g.beginPath(); g.ellipse(256, 100, 110, 60, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#2A1E22'; [220, 292].forEach((x) => { g.beginPath(); g.ellipse(x, 172, 18, 14, 0, 0, 7); g.fill(); });
  g.strokeStyle = '#7A3A3A'; g.lineWidth = 4; g.beginPath(); g.moveTo(240, 232); g.lineTo(272, 232); g.stroke();
});
type Look = 'shadow' | 'real' | 'porz';
const Doll: React.FC<{ p: V3; s?: number; look?: Look; r?: number; o?: number }> = ({ p, s = 0.42, look = 'shadow', r = 0, o = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: look === 'real' ? dollRealTex() : look === 'porz' ? dollPorcelainTex() : dollShadowTex(), transparent: true, alphaTest: 0.05, roughness: 0.9, side: THREE.DoubleSide }), [look]);
  m.opacity = o;
  if (look === 'shadow') { m.emissive = new THREE.Color('#000000'); m.color = new THREE.Color('#ffffff'); }
  return <mesh position={[p[0], p[1] + s * 0.625 / 2 - 0.02, p[2]]} rotation={[0, r, 0]} material={m} castShadow><planeGeometry args={[s, s * 1.25]} /></mesh>;
};

// ---------------------------------------------------------------- Texturen
const wallTex = (key: string, base: string, stripe: string) => ct(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 48) { g.fillStyle = stripe; g.fillRect(x, 0, 18, 512); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const floorTex = () => ct('plankA', 512, 512, (g, r) => {
  g.fillStyle = '#4A3424'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { const v = 0.85 + r() * 0.3; g.fillStyle = `rgb(${Math.round(90 * v)},${Math.round(62 * v)},${Math.round(40 * v)})`; g.fillRect(0, y + 2, 512, 60); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, y, 512, 2); }
});
const signTex = () => ct('dontopen', 512, 160, (g) => {
  g.fillStyle = '#E8DCC0'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#2A1E14'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = '#9A1A1A'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('WARNUNG', 256, 56);
  g.fillStyle = '#2A1E14'; g.font = `800 40px ${FONT}`; g.fillText('AUF KEINEN FALL ÖFFNEN', 256, 112);
});
const noteTex = (k: number) => ct('note' + k, 256, 192, (g, r) => {
  g.fillStyle = '#EFE8D4'; g.fillRect(0, 0, 256, 192);
  for (let y = 40; y < 192; y += 30) { g.strokeStyle = 'rgba(80,110,170,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.strokeStyle = '#3A2A6A'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  // „HILF UNS“ in Kinderschrift: Strich für Strich, wacklig
  const W: [number, number][][] = [
    [[20, 50], [22, 110]], [[50, 48], [48, 112]], [[22, 80], [48, 78]], [[72, 50], [74, 110]], [[98, 48], [98, 112], [124, 110]], [[148, 50], [146, 112]], [[148, 50], [172, 52]], [[148, 80], [166, 80]],
    [[40, 130], [42, 170], [56, 178], [70, 168], [70, 128]], [[96, 176], [94, 130], [124, 174], [124, 128]], [[176, 134], [154, 130], [150, 148], [172, 154], [176, 172], [150, 176]],
  ];
  W.forEach((st) => { g.beginPath(); st.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * 6 + (k ? 18 : 0), jy = y + (r() - 0.5) * 6; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); }); g.stroke(); });
});
const giftTex = () => ct('gift', 256, 256, (g) => { g.fillStyle = '#D8D0E8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#C83A5A'; g.fillRect(110, 0, 36, 256); g.fillRect(0, 110, 256, 36); });
const clapTex = () => ct('clap', 512, 320, (g) => {
  g.fillStyle = '#141416'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#E8E8E8'; g.lineWidth = 4; for (let y = 120; y < 320; y += 66) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = '#F0F0F0'; g.font = `900 56px ${FONT}`; g.textAlign = 'left'; g.fillText('HOLLYWOOD', 26, 180); g.font = `700 36px ${FONT}`; g.fillText('SZENE 1   TAKE 1', 26, 246); g.fillText('1970', 26, 306);
});
const clapTopTex = () => ct('claptop', 512, 64, (g) => { g.fillStyle = '#F0F0F0'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#141416'; for (let x = -40; x < 520; x += 80) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 40, 64); g.lineTo(x + 80, 0); g.lineTo(x + 40, 0); g.fill(); } });
const curtainTex = () => ct('curtain', 512, 512, (g) => { for (let x = 0; x < 512; x++) { const v = 0.5 + 0.5 * Math.sin(x * 0.09); g.fillStyle = `rgb(${Math.round(40 + 50 * v)},${Math.round(10 + 8 * v)},${Math.round(18 + 10 * v)})`; g.fillRect(x, 0, 1, 512); } });
const clothTex = () => ct('cloth', 512, 512, (g, r) => { g.fillStyle = '#3A1A2A'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(200,160,60,0.5)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 20, 0, 7); g.stroke(); } });

// ---------------------------------------------------------------- Museum (1, 10, 12, 13)
const Museum: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const hell = todOf(n) === 'hell';
  const wall = tm('mwall' + hell, null, { color: hell ? '#D8CCB4' : '#1E1C22', rough: 0.95 });
  const floor = tm('mfloor', floorTex(), { rough: 0.6, rep: [3, 3] });
  const wood = tm('mwood', null, { color: '#3A2418', rough: 0.45 });
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#C8D8E8', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.05, metalness: 0.1, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false }), []);
  const sign = tm('signm', signTex(), { rough: 0.8, noBump: true });
  const chair = tm('dchair', null, { color: '#5A3420', rough: 0.6 });
  const shelf = tm('mshelf', null, { color: hell ? '#8A6A4A' : '#141216', rough: 0.8 });
  const [cx, , cz] = CASE;
  const look: Look = n === 13 ? 'real' : 'shadow';
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={[0, 2, -2.6]} s={[8, 4, 0.1]} m={wall} />
      {[-1.8, 1.8].map((x) => <group key={'sh' + x}>{[0.6, 1.3, 2.0].map((y) => <Box key={y} p={[x, y, -2.35]} s={[1.6, 0.04, 0.4]} m={shelf} />)}
        {[0.6, 1.3, 2.0].map((y, i) => <Box key={'o' + y} p={[x + (rnd(i + x) - 0.5) * 0.8, y + 0.15, -2.4]} s={[0.18, 0.26, 0.18]} m={shelf} />)}</group>)}
      {/* Schrank */}
      <Box p={[cx, 0.45, cz]} s={[0.9, 0.9, 0.62]} m={wood} />
      <Box p={[cx, 0.905, cz]} s={[0.96, 0.03, 0.68]} m={wood} />
      <Box p={[cx, 1.93, cz]} s={[0.96, 0.05, 0.68]} m={wood} />
      {[[-0.46, -0.32], [0.46, -0.32], [-0.46, 0.32], [0.46, 0.32]].map(([x, z], i) => <Box key={'pf' + i} p={[cx + x, 1.42, cz + z]} s={[0.03, 1.0, 0.03]} m={wood} />)}
      <Plane p={[cx, 1.42, cz + 0.32]} s={[0.9, 1.0]} m={glass} ro={8} />
      <Plane p={[cx - 0.45, 1.42, cz]} s={[0.62, 1.0]} r={[0, Math.PI / 2, 0]} m={glass} ro={8} />
      <Plane p={[cx + 0.45, 1.42, cz]} s={[0.62, 1.0]} r={[0, Math.PI / 2, 0]} m={glass} ro={8} />
      <Plane p={[SIGN[0], SIGN[1], SIGN[2] + 0.005]} s={[0.6, 0.19]} m={sign} />
      {/* Stühlchen und die Puppe */}
      <Box p={[DOLL[0], DOLL[1] + 0.06, DOLL[2] - 0.05]} s={[0.3, 0.03, 0.22]} m={chair} />
      <Box p={[DOLL[0], DOLL[1] + 0.2, DOLL[2] - 0.15]} s={[0.3, 0.3, 0.03]} m={chair} />
      <Doll p={[DOLL[0], DOLL[1] + 0.06, DOLL[2] - 0.02]} s={0.4} look={look} />
      {!hell && <Beam from={[DOLL[0], 2.6, DOLL[2]]} to={[DOLL[0], 0.9, DOLL[2]]} w={0.7} col="#9AB0FF" o={n === 12 ? 0.04 : 0.1} />}
      <Motes t={t} c={[0, 1.4, -1.2]} r={[1.2, 0.7, 0.8]} n={22} col={hell ? '#FFFFFF' : '#B0C0FF'} o={0.25} s={0.007} />
    </group>
  );
};

// ---------------------------------------------------------------- Wohnung (2–7, 9)
const Wohnung: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('awall', wallTex('awt', '#5A6A5A', 'rgba(200,180,120,0.18)'), { rough: 0.95, bump: 0.4, rep: [3, 1.5] });
  const floor = tm('afloor', floorTex(), { rough: 0.6, rep: [4, 4] });
  const sofaM = tm('sofa', null, { color: '#B8682A', rough: 0.9 });   // 70er Orange
  const bedM = tm('bed', null, { color: '#E8E2D2', rough: 0.9 });
  const bedF = tm('bedf', null, { color: '#5A3A24', rough: 0.6 });
  const blanket = tm('blanket', null, { color: '#4A6A8A', rough: 0.95 });
  const wood = tm('awood', null, { color: '#6A4428', rough: 0.5 });
  const doorM = tm('adoor', null, { color: '#8A6444', rough: 0.5 });
  const black = basic('avoid', '#000000');
  const hall = basic('ahall', '#3A4468');   // der Flur dahinter, kaltes Licht: die Puppe hebt sich als Umriss ab
  const gift = tm('giftm', giftTex(), { rough: 0.6, noBump: true });
  const lampShade = tm('alshade', null, { color: '#E8C890', rough: 0.8, emissive: '#FFB060', emi: 0.6 });
  const metal = tm('almetal', null, { color: '#3A3430', rough: 0.4, metal: 0.7 });
  const card = tm('cardbox', null, { color: '#A8885A', rough: 0.9 });
  // der Deckel springt in 2 auf „Geschenk“
  const lid = n === 2 ? smooth(clamp((t - (T.geschenk - 0.05)) / 0.25)) : n > 2 ? 1 : 0;
  // die Tür steht in 6 einen Spalt offen, die Puppe dahinter
  const door = n === 6 ? -1.1 : n === 9 ? 1.2 : 0.02;   // in 6 schwingt sie nach hinten auf
  // wo die Puppe sitzt
  const doll: V3 | null = n === 3 ? A(-1.3, 0.42, -1.85) : n === 4 ? A(-1.3, 0.42, -1.85) : n === 5 ? A(1.35, 0.52, -1.75) : n === 6 ? A(0.4, 0.0, -2.75) : null;
  const notes = n === 7 ? Math.min(3, Math.floor((t - cutOf(7)) / 0.45) + 1) : 0;
  const go = n === 9 ? clamp((t - T.mit) / 1.2) : 0;
  return (
    <group>
      <Plane p={A(0, 0, 0)} s={[6, 7]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      {/* Rückwand mit Türöffnung */}
      <Box p={A(-1.4, 1.4, -2.55)} s={[2.9, 2.8, 0.1]} m={wall} /><Box p={A(1.85, 1.4, -2.55)} s={[2.3, 2.8, 0.1]} m={wall} /><Box p={A(0.25, 2.45, -2.55)} s={[0.9, 0.7, 0.1]} m={wall} />
      <Box p={A(-2.55, 1.4, 0)} s={[0.1, 2.8, 6]} m={wall} /><Box p={A(2.55, 1.4, 0)} s={[0.1, 2.8, 6]} m={wall} />
      <Plane p={A(0.25, 1.05, -2.95)} s={[1.4, 2.2]} m={n === 6 ? hall : black} />
      <group position={A(-0.2, 1.05, -2.5)} rotation={[0, -door, 0]}><Box p={[0.45, 0, 0]} s={[0.9, 2.1, 0.05]} m={doorM} /></group>
      {/* Sofa */}
      <group position={SOFA}>
        <Box p={[0, 0.22, 0]} s={[1.5, 0.44, 0.7]} m={sofaM} /><Box p={[0, 0.6, -0.3]} s={[1.5, 0.5, 0.18]} m={sofaM} />
        {[-0.8, 0.8].map((x) => <Box key={x} p={[x, 0.4, 0]} s={[0.16, 0.5, 0.7]} m={sofaM} />)}
      </group>
      {/* Bett */}
      <group position={BED}>
        <Box p={[0, 0.2, 0]} s={[1.0, 0.4, 1.9]} m={bedF} /><Box p={[0, 0.45, 0]} s={[0.95, 0.12, 1.85]} m={bedM} />
        <Box p={[0, 0.52, 0.25]} s={[0.98, 0.06, 1.3]} m={blanket} /><Box p={[0, 0.55, -0.7]} s={[0.6, 0.1, 0.3]} m={bedM} />
        <Box p={[0, 0.6, -0.95]} s={[1.0, 0.8, 0.06]} m={bedF} />
      </group>
      {/* Tisch mit Geschenk */}
      <group position={[TABLE[0], 0, TABLE[2]]}>
        <mesh position={[0, 0.7, 0]} material={wood} castShadow receiveShadow><cylinderGeometry args={[0.45, 0.45, 0.04, 32]} /></mesh>
        <Box p={[0, 0.35, 0]} s={[0.06, 0.68, 0.06]} m={wood} />
        {n <= 2 && <group position={[0.05, 0.72, 0.05]}>
          <Box p={[0, 0.1, 0]} s={[0.3, 0.2, 0.3]} m={gift} />
          <group position={[0, 0.2 + lid * 0.25, 0]} rotation={[lid * 0.9, 0, lid * 0.4]}><Box p={[0, 0.02, 0]} s={[0.32, 0.04, 0.32]} m={gift} /></group>
          {lid > 0 && <Glow p={[0, 0.25, 0]} s={0.6 * lid} col="#FFE8C0" o={0.5} />}
        </group>}
      </group>
      {/* Stehlampe */}
      <group position={A(-2.1, 0, -0.6)}>
        <Box p={[0, 0.75, 0]} s={[0.04, 1.5, 0.04]} m={metal} />
        <mesh position={[0, 1.6, 0]} material={lampShade}><cylinderGeometry args={[0.16, 0.24, 0.3, 20, 1, true]} /></mesh>
        <Glow p={[0, 1.55, 0]} s={0.9} col="#FFB060" o={0.5} />
      </group>
      {doll && <Doll p={doll} s={n === 6 ? 0.42 : 0.4} />}
      {/* Zettel am Boden */}
      {Array.from({ length: notes }, (_, i) => <Plane key={'nt' + i} p={A(-0.15 + i * 0.16, 0.003 + i * 0.001, 0.35 + (i % 2) * 0.12)} s={[0.21, 0.16]} r={[-Math.PI / 2, 0, -0.3 + i * 0.35]} m={tm('notem' + i, noteTex(i % 2), { rough: 0.9, noBump: true })} />)}
      {/* 9: der Karton mit der Puppe, getragen */}
      {n === 9 && <group position={A(0.55 - 0.25 * go, 0.95, -1.45 - 0.2 * go)}>
        <Box p={[0, 0, 0]} s={[0.46, 0.3, 0.34]} m={card} />
        <Doll p={[0, 0.06, 0]} s={0.3} />
      </group>}
      <Motes t={t} c={A(0, 1.3, -1.0)} r={[1.8, 0.8, 1.2]} n={18} col="#FFC890" o={0.2} s={0.008} />
    </group>
  );
};

// ---------------------------------------------------------------- Séance (8)
const flick = (t: number, i = 0) => 0.85 + 0.1 * Math.sin(t * 13 + i * 2.1) + 0.05 * Math.sin(t * 31 + i);
const Seance: React.FC<{ t: number }> = ({ t }) => {
  const cloth = tm('clothm', clothTex(), { rough: 0.95, bump: 0.3 });
  const curtain = tm('curt', curtainTex(), { rough: 0.95, bump: 1.5 });
  const wax = tm('wax2', null, { color: '#EDE6D6', rough: 0.6, emissive: '#5A3A10', emi: 0.2 });
  const flame = basic('flame2', '#FFD27A');
  // auf „Annabelle“ duckt sich die Flamme kurz, als hätte jemand geatmet
  const dip = clamp(1 - Math.exp(-Math.max(0, t - T.annabelle) * 3) * (t > T.annabelle ? 1 : 0)) ;
  const f = flick(t) * (t > T.annabelle && t < T.annabelle + 0.6 ? 0.45 + 0.55 * dip : 1);
  return (
    <group>
      <Plane p={SE(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('sefl', null, { color: '#140C0C', rough: 0.9 })} />
      <Plane p={SE(0, 1.6, -1.6)} s={[5, 3.2]} m={curtain} />
      <mesh position={SE(0, 0.37, -0.1)} material={cloth} castShadow receiveShadow><cylinderGeometry args={[0.6, 0.72, 0.74, 40, 1, false]} /></mesh>
      <mesh position={SE(0, 0.92, -0.1)} material={wax} castShadow><cylinderGeometry args={[0.03, 0.033, 0.36, 16]} /></mesh>
      <mesh position={SE(0, 1.13, -0.1)} scale={[0.6 * f, f, 0.6 * f]} material={flame}><sphereGeometry args={[0.024, 10, 8]} /></mesh>
      <Glow p={SE(0, 1.13, -0.08)} s={0.5 * f} col="#FFB050" o={0.85} />
      <Motes t={t} c={SE(0, 1.3, -0.3)} r={[0.8, 0.5, 0.5]} n={16} col="#FFC890" o={0.3} s={0.006} />
    </group>
  );
};

// ---------------------------------------------------------------- Filmset (11)
const Filmset: React.FC<{ t: number }> = ({ t }) => {
  const floor = tm('setfl', null, { color: '#0E0E10', rough: 0.6 });
  const chair = tm('pchair', null, { color: '#2A1A1E', rough: 0.4, metal: 0.2 });
  const clap = tm('clapm', clapTex(), { rough: 0.6, noBump: true });
  const clapTop = tm('claptopm', clapTopTex(), { rough: 0.6, noBump: true });
  const stand = tm('stand', null, { color: '#1A1A1C', rough: 0.4, metal: 0.8 });
  const lampOn = basic('spot', '#FFFFFF');
  const shut = smooth(clamp((t - (T.hollywood - 0.12)) / 0.12));
  const out = clamp((t - T.hollywood - 0.5) / 0.4);
  return (
    <group>
      <Plane p={ST(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <mesh position={ST(0, 0.01, -1.0)} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 40]} /><meshBasicMaterial color="#3A3A44" transparent opacity={0.6} toneMapped={false} /></mesh>
      <Beam from={ST(0, 3.4, -1.0)} to={ST(0, 0, -1.0)} w={1.4} col="#F0F0FF" o={0.16} />
      <Box p={ST(0, 0.45, -1.05)} s={[0.36, 0.04, 0.3]} m={chair} /><Box p={ST(0, 0.7, -1.2)} s={[0.36, 0.5, 0.04]} m={chair} />
      {[[-0.16, -0.9], [0.16, -0.9], [-0.16, -1.18], [0.16, -1.18]].map(([x, z], i) => <Box key={'cl' + i} p={ST(x, 0.22, z)} s={[0.03, 0.44, 0.03]} m={chair} />)}
      <Doll p={ST(0, 0.47, -1.02)} s={0.5} look="porz" />
      {/* Scheinwerfer auf Stativ links und rechts */}
      {[-1.4, 1.4].map((x) => <group key={'st' + x} position={ST(x, 0, -1.6)}>
        <Box p={[0, 0.9, 0]} s={[0.04, 1.8, 0.04]} m={stand} /><Box p={[0, 1.85, 0.1]} s={[0.35, 0.3, 0.3]} r={[0.3, -x * 0.25, 0]} m={stand} />
        <Plane p={[-x * 0.03, 1.82, 0.26]} s={[0.26, 0.2]} r={[0.3, -x * 0.25, 0]} m={lampOn} /><Glow p={[-x * 0.03, 1.82, 0.32]} s={1.2} col="#FFFFFF" o={0.4} />
      </group>)}
      {/* die Klappe vorn, fällt dann aus dem Bild */}
      <group position={ST(-0.05, 0.62 - out * 1.5, 0.6)} rotation={[-0.15, 0.08, out * 0.6]}>
        <Plane p={[0, 0, 0]} s={[0.5, 0.31]} m={clap} />
        <group position={[-0.25, 0.17, 0.005]} rotation={[0, 0, 0.45 * (1 - shut)]}><Plane p={[0.25, 0.03, 0]} s={[0.5, 0.06]} m={clapTop} /></group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'museum') return [{ pos: [DOLL[0], 2.4, DOLL[2] + 0.2], col: '#9AB0FF', i: 2.2 }, { pos: [0.6, 1.4, 0.8], col: '#FFB060', i: 0.5 }];
  if (tod === 'dunkel') return [{ pos: [DOLL[0], 2.4, DOLL[2] + 0.2], col: '#6A7AB0', i: 0.6 }];
  if (tod === 'hell') return [{ pos: [0.3, 2.2, 0.3], col: '#FFF0D8', i: 3.5 }, { pos: [DOLL[0], 1.6, DOLL[2] + 0.8], col: '#FFE8C8', i: 1.5 }];
  if (tod === 'wohnung') return [{ pos: A(-2.1, 1.55, -0.6), col: '#FFB060', i: 2.8 }, { pos: A(1.2, 2.4, 0.8), col: '#7A88C8', i: 1.0 }];
  if (tod === 'seance') return [{ pos: SE(0, 1.15, -0.1), col: '#FFB050', i: 1.6 * flick(t) }];
  if (tod === 'set') return [{ pos: ST(0, 3.0, -0.9), col: '#F0F2FF', i: 9 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void lerp; void ADOOR; void CASE;
  return (
    <group>
      {(tod === 'museum' || tod === 'dunkel' || tod === 'hell') && <Museum t={t} n={n} />}
      {tod === 'wohnung' && <Wohnung t={t} n={n} />}
      {tod === 'seance' && <Seance t={t} />}
      {tod === 'set' && <Filmset t={t} />}
    </group>
  );
};
