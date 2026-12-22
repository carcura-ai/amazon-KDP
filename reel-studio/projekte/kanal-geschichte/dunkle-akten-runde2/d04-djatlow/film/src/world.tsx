// Die Welt von Dunkle Akte 04: der Hang im Ural bei Nacht mit dem Zelt, die Akte, die Pinnwand der Theorien,
// der Bildschirm des Forschers und der Querschnitt (Kante, Schneelast, Schneebrett). Die Wanderer werden nie gezeigt.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, rnd, CUT_Z, CUT_H, AKP, DESK_Y, SU, Q } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const MONO = '"Courier New", monospace';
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
const canvasTex = () => ct('tentc', 512, 512, (g, r) => { g.fillStyle = '#8A7A5A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2, 6); } for (let x = 0; x < 512; x += 128) { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, 0, 3, 512); } });
const footTex = () => ct('sockprint', 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  [[96, 1], [160, -1]].forEach(([x, sd]) => {
    const gr = g.createRadialGradient(x, 128, 10, x, 128, 70); gr.addColorStop(0, 'rgba(70,84,128,0.75)'); gr.addColorStop(1, 'rgba(70,84,128,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, 128 + sd * 30, 24, 52, sd * 0.1, 0, 7); g.fill();
  });
});
const corkTex = () => ct('cork', 512, 512, (g, r) => { g.fillStyle = '#A8784A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,35,15' : '220,180,120'},${r() * 0.3})`; g.fillRect(r() * 512, r() * 512, 2, 2); } });
const cardTex = (k: number) => ct('dcard' + k, 384, 448, (g) => {
  g.fillStyle = '#F2EAD6'; g.fillRect(0, 0, 384, 448); g.strokeStyle = '#3A2A1A'; g.lineWidth = 4; g.strokeRect(10, 10, 364, 428);
  g.strokeStyle = '#2A1E14'; g.fillStyle = '#2A1E14'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (k === 0) { // Yeti: großer zotteliger Umriss
    g.beginPath(); g.moveTo(192, 60); for (let a = 0; a <= 24; a++) { const t = a / 24 * Math.PI * 2, R = 95 + (a % 2) * 14; g.lineTo(192 + Math.sin(t) * R * 0.75, 190 - Math.cos(t) * R * 1.25); } g.stroke();
    g.beginPath(); g.arc(170, 120, 7, 0, 7); g.arc(214, 120, 7, 0, 7); g.fill();
  } else if (k === 1) { // Rakete
    g.beginPath(); g.moveTo(192, 50); g.quadraticCurveTo(250, 120, 240, 300); g.lineTo(144, 300); g.quadraticCurveTo(134, 120, 192, 50); g.stroke();
    g.beginPath(); g.moveTo(144, 250); g.lineTo(110, 320); g.lineTo(144, 300); g.moveTo(240, 250); g.lineTo(274, 320); g.lineTo(240, 300); g.stroke();
    g.beginPath(); g.arc(192, 160, 22, 0, 7); g.stroke();
  } else { // UFO
    g.beginPath(); g.ellipse(192, 200, 140, 40, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(192, 170, 60, 50, 0, Math.PI, 0); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(140 + i * 35, 240); g.lineTo(120 + i * 45, 330); g.stroke(); }
  }
  g.font = `800 50px ${FONT}`; g.textAlign = 'center'; g.fillText(['YETI', 'RAKETE', 'UFO'][k], 192, 410);
});
// die Akte: Schreibmaschinenschrift, die letzte Zeile tippt sich
const akteTex = (chars: number) => ct('akte' + chars, 768, 1024, (g, r) => {
  g.fillStyle = '#E8DFC8'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(90,60,30,${r() * 0.05})`; g.fillRect(r() * 768, r() * 1024, 3, 3); }
  g.fillStyle = '#2A2420'; g.font = `700 46px ${MONO}`; g.textAlign = 'left'; g.fillText('AKTE  1959', 70, 120);
  g.font = `400 30px ${MONO}`;
  ['Ort: Hang im Nordural', 'Gruppe: neun Personen', 'Zelt: von innen aufgeschnitten', '', 'Ursache:'].forEach((l, i) => g.fillText(l, 70, 220 + i * 52));
  const line = 'eine Naturgewalt, der sie nicht widerstehen konnten.';
  const words = line.slice(0, chars).split(' '); let x = 70, y = 220 + 5 * 52; g.font = `700 32px ${MONO}`;
  for (const w of words) { const ww = g.measureText(w + ' ').width; if (x + ww > 700) { x = 70; y += 50; } g.fillText(w, x, y); x += ww; }
  g.strokeStyle = 'rgba(150,30,20,0.8)'; g.lineWidth = 6; g.strokeRect(470, 60, 230, 90); g.fillStyle = 'rgba(150,30,20,0.8)'; g.font = `800 40px ${FONT}`; g.fillText('GEHEIM', 500, 122);
});
const screenTex = () => ct('slopescreen', 640, 400, (g) => {
  g.fillStyle = '#0E1A2A'; g.fillRect(0, 0, 640, 400);
  g.strokeStyle = 'rgba(120,170,230,0.25)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 400); g.stroke(); } for (let y = 0; y < 400; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  g.strokeStyle = '#E8F0FF'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 80); g.lineTo(290, 200); g.lineTo(290, 236); g.lineTo(360, 236); g.lineTo(610, 340); g.stroke();
  g.fillStyle = '#FFB060'; g.beginPath(); g.moveTo(305, 236); g.lineTo(325, 210); g.lineTo(345, 236); g.fill();
  g.fillStyle = 'rgba(160,200,255,0.4)'; g.beginPath(); g.moveTo(150, 135); g.lineTo(290, 200); g.lineTo(290, 170); g.closePath(); g.fill();
  g.fillStyle = '#9AB8E8'; g.font = `600 22px ${FONT}`; g.fillText('Schneebrett-Modell', 30, 36);
});
const labelTex = (txt: string) => ct('lbl' + txt, 512, 128, (g) => { g.clearRect(0, 0, 512, 128); g.fillStyle = '#FFD27A'; g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillText(txt, 256, 86); });

// ---------------------------------------------------------------- Bausteine
const Snowfall: React.FC<{ t: number; c: V3; r: V3; n: number; s?: number; wind?: number }> = ({ t, c, r, n, s = 0.05, wind = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: glowTex(), color: '#E8EEFF', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const H = 2 * r[1], y = c[1] + r[1] - (((t * (0.5 + rnd(i) * 0.5) + rnd(i + 1) * H) % H + H) % H);
        const W = 2 * r[0], x = c[0] - r[0] + ((((rnd(i + 2) * W) + t * wind * (0.6 + rnd(i + 5) * 0.6)) % W + W) % W);
        return <mesh key={i} position={[x + 0.15 * Math.sin(t + i), y, c[2] + (rnd(i + 3) - 0.5) * 2 * r[2]]} material={mat} scale={s * (0.5 + rnd(i + 4))}><planeGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};
const Fir: React.FC<{ p: V3; h: number }> = ({ p, h }) => {
  const leaf = tm('firn', null, { color: '#101A16', rough: 0.9 }), snow = tm('firs', null, { color: '#C8D0E0', rough: 0.9 });
  return <group position={p}>{[0.3, 0.55, 0.78].map((k, i) => <mesh key={i} position={[0, h * k, 0]} material={i === 2 ? snow : leaf} castShadow><coneGeometry args={[h * (0.3 - i * 0.08), h * 0.45, 8]} /></mesh>)}</group>;
};
// das Zelt: First entlang x, Länge L, Breite B, Höhe H; Licht innen, Schnitt in der Vorderwand (+z)
const L = 3.6, B = 1.8, H = 1.2, TILT = Math.atan2(B / 2, H);
const Tent: React.FC<{ glow: number; slit: number; open: number; flat?: number }> = ({ glow, slit, open, flat = 1 }) => {
  const cv = tm('tentm' + Math.round(glow * 10), canvasTex(), { rough: 0.95, emissive: '#FFA040', emi: glow * 0.16 });
  cv.side = THREE.DoubleSide;
  const slitM = basic('slit', '#050505');
  const side = Math.hypot(B / 2, H);
  return (
    <group scale={[1, flat, 1]}>
      {[-1, 1].map((sd) => <mesh key={sd} position={[0, H / 2, sd * B / 4]} rotation={[sd * -TILT, 0, 0]} material={cv} castShadow receiveShadow><planeGeometry args={[L, side]} /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={'e' + sd} position={[sd * L / 2, 0, 0]} rotation={[0, sd * Math.PI / 2, 0]} material={cv}><shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-B / 2, 0); s.lineTo(B / 2, 0); s.lineTo(0, H); s.closePath(); return s; })()]} /></mesh>)}
      {slit > 0 && <mesh position={[0.35, H / 2 + 0.012 * Math.sin(TILT), B / 4 + 0.012 * Math.cos(TILT)]} rotation={[-TILT, 0, 0]} material={slitM}><planeGeometry args={[0.02 + 0.16 * open, side * 0.85 * slit]} /></mesh>}
      {glow > 0.05 && <Glow p={[0, 0.5, 0]} s={3.5 * glow} col={WARM} o={0.45 * glow} />}
    </group>
  );
};

// ---------------------------------------------------------------- Orte
const Hang: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const snow = tm('snowground', snowTex(), { rough: 0.9, rep: [10, 10] });
  const ski = tm('ski', null, { color: '#5A3A22', rough: 0.5 });
  const foot = useMemo(() => new THREE.MeshBasicMaterial({ map: footTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }), []);
  const glow = n === 1 ? 1 : n === 2 ? 0.25 + 0.75 * (1 - smooth(clamp((t - (T.etwas - 0.1)) / 0.5))) * (0.85 + 0.15 * Math.sin(t * 23)) : 0;
  const slit = n === 3 ? smooth(clamp((t - (T.schneiden + 0.1)) / 0.7)) : n >= 4 ? 1 : 0;
  const open = n === 3 ? smooth(clamp((t - (T.rennen - 0.2)) / 0.5)) : n >= 4 ? 1 : 0;
  const tent = n !== 13;
  const slopeA = 0.26;   // Neigung bergauf/bergab
  return (
    <group>
      {/* Fläche, auf der das Zelt steht */}
      <Plane p={[0, 0, 0.2]} s={[30, 3.0]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      {/* bergauf: die Kante und der Hang dahinter */}
      <Box p={[0, CUT_H / 2 - 0.3, CUT_Z - 0.3]} s={[30, CUT_H + 0.6, 0.6]} m={tm('cutwall', snowTex(), { rough: 0.9, color: '#A8B6D4' })} />
      {!tent && <Plane p={[0, 0.004, -0.2]} s={[3.8, 2.0]} r={[-Math.PI / 2, 0, 0]} m={tm('trodden', null, { color: '#B0BCD6', rough: 0.95 })} />}
      <mesh position={[0, CUT_H + Math.sin(slopeA) * 15, CUT_Z - 0.6 - Math.cos(slopeA) * 15]} rotation={[-Math.PI / 2 + slopeA, 0, 0]} material={snow} receiveShadow><planeGeometry args={[60, 30]} /></mesh>
      <Plane p={[0, 0, 30]} s={[80, 57]} r={[-Math.PI / 2, 0, 0]} m={snow} />
      {tent && <group position={[0, 0, -0.2]}><Tent glow={glow} slit={slit} open={open} /></group>}
      {/* die Skier */}
      {tent && Array.from({ length: 9 }, (_, i) => <Box key={i} p={[2.3 + i * 0.09, 0.8, -0.8 + (i % 2) * 0.06]} s={[0.07, 1.7, 0.02]} r={[0.05 * (rnd(i) - 0.5), 0, 0.08 * (rnd(i + 3) - 0.5)]} m={ski} />)}
      {/* Fußspuren bergab, acht Reihen nebeneinander */}
      {n >= 4 && n <= 5 && Array.from({ length: 8 }, (_, k) => Array.from({ length: 40 }, (_, i) => {
        const z = 0.9 + i * 0.55, x = -0.9 + k * 0.26 + Math.sin(i * 0.4 + k) * 0.05, y = 0.006;
        return <mesh key={k + '_' + i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} material={foot} renderOrder={2}><planeGeometry args={[0.22, 0.22]} /></mesh>;
      }))}
      {/* Wald bergab, Berge dahinter */}
      {Array.from({ length: 40 }, (_, i) => <Fir key={i} p={[-24 + i * 1.3 + rnd(i) * 0.8, 0, 26 + rnd(i + 1) * 6]} h={3 + rnd(i + 2) * 2.5} />)}
      {[[-18, -30, 14], [4, -40, 18], [22, -32, 12]].map(([x, z, h], i) => <mesh key={'b' + i} position={[x, h / 2 + 4, z]} material={tm('mount', null, { color: '#C8D0E4', rough: 0.95 })}><coneGeometry args={[h * 0.9, h, 6]} /></mesh>)}
      <Snowfall t={t} c={[0, 2.5, 2]} r={[6, 2.5, 5]} n={260} s={0.045} wind={1.2} />
      <Glow p={[-12, 16, -40]} s={6} col="#DDE6FF" o={0.75} />
    </group>
  );
};
const Akte: React.FC<{ t: number }> = ({ t }) => {
  const wood = tm('akwood', null, { color: '#3A2416', rough: 0.5 });
  const line = 'eine Naturgewalt, der sie nicht widerstehen konnten.';
  const k = Math.round(14 * clamp((t - (T.naturgewalt - 0.3)) / (T.konnten - T.naturgewalt + 0.3)));
  const paper = tm('aktem' + k, akteTex(Math.round(line.length * k / 14)), { rough: 0.9, noBump: true });
  const folder = tm('akfold', null, { color: '#B89A60', rough: 0.8 });
  return (
    <group>
      <Box p={AKP(0, DESK_Y / 2, 0)} s={[2.4, DESK_Y, 1.6]} m={wood} />
      <Box p={AKP(0.02, DESK_Y + 0.004, 0.01)} s={[0.66, 0.008, 0.86]} m={folder} />
      <Plane p={AKP(0, DESK_Y + 0.01, 0)} s={[0.6, 0.8]} r={[-Math.PI / 2, 0, 0]} m={paper} />
      <Glow p={AKP(0.6, DESK_Y + 0.5, -0.5)} s={1.4} col={WARM} o={0.35} />
      <Motes t={t} c={AKP(0, DESK_Y + 0.4, 0)} r={[0.6, 0.3, 0.4]} n={14} col="#FFD8A0" o={0.3} s={0.005} />
    </group>
  );
};
const Stube: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('stwall', null, { color: '#3A3430', rough: 0.95 });
  const floor = tm('stfloor', null, { color: '#2A1E16', rough: 0.7 });
  const cork = tm('corkm', corkTex(), { rough: 0.95 });
  const frame = tm('corkf', null, { color: '#3A2416', rough: 0.5 });
  const pin = tm('pinm', null, { color: '#B82A1E', rough: 0.4 });
  const screen = basic('scr', '#ffffff'); screen.map = screenTex();
  const show = [T.yeti, T.rakete, T.ausser];
  const fallT = [T.kein + 0.15, T.keine + 0.15, T.keine + 0.45];
  return (
    <group>
      <Plane p={SU(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={SU(0, 1.6, -1.3)} s={[8, 3.2, 0.1]} m={wall} />
      <Box p={SU(0.6, 1.45, -1.22)} s={[1.9, 1.15, 0.05]} m={cork} />
      <Box p={SU(0.6, 1.45, -1.235)} s={[2.0, 1.25, 0.03]} m={frame} />
      {[0, 1, 2].map((k) => {
        const pop = n === 12 ? 1 : smooth(clamp((t - (show[k] - 0.12)) / 0.18));
        const fall = n === 12 ? clamp((t - fallT[k]) / 0.7) : 0;
        if (pop <= 0) return null;
        const x = k * 0.6, y = 1.5 - fall * fall * 1.6, rz = (k - 1) * 0.06 + fall * (k - 1 || 0.8) * 1.6;
        return <group key={k} position={SU(x, y, -1.18 + fall * 0.2)} rotation={[0, 0, rz]} scale={[pop, pop, 1]}>
          <Plane p={[0, 0, 0]} s={[0.42, 0.49]} m={tm('dcardm' + k, cardTex(k), { rough: 0.9, noBump: true })} />
          {fall < 0.05 && <mesh position={[0, 0.2, 0.02]} material={pin}><sphereGeometry args={[0.018, 10, 8]} /></mesh>}
        </group>;
      })}
      {/* Schreibtisch mit Bildschirm (Einstellung 8) */}
      <Box p={SU(2.1, 0.38, -0.85)} s={[1.4, 0.76, 0.7]} m={frame} />
      <Box p={SU(2.1, 1.12, -0.98)} s={[0.9, 0.58, 0.05]} m={tm('scrframe', null, { color: '#1A1A1E', rough: 0.4 })} />
      <Plane p={SU(2.1, 1.12, -0.95)} s={[0.84, 0.52]} m={screen} />
      <Glow p={SU(2.1, 1.12, -0.85)} s={1.3} col="#8AB0FF" o={0.25} />
      <Motes t={t} c={SU(0.8, 1.4, -0.4)} r={[1.6, 0.6, 0.6]} n={16} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};
// der Querschnitt: Hangprofil als Scheibe (extrudiert in z), Stufe bei x 0
const Modell: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const snowM = tm('qsnow', null, { color: '#E8EEF8', rough: 0.9 });
  const rock = tm('qrock', null, { color: '#3A4050', rough: 0.9 });
  const loadM = tm('qload', null, { color: '#B8D0F0', rough: 0.8, emissive: '#5070A0', emi: 0.25 });
  const bg = tm('qbg', null, { color: '#101626', rough: 1 });
  const S = 0.42;   // Hangneigung
  const top = (x: number) => x < 0 ? 0.9 + 0.35 - x * S : x < 0.8 ? 0.9 : 0.9 - (x - 0.8) * S;   // Oberfläche
  const profile = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-3.2, -0.6); s.lineTo(-3.2, top(-3.2)); s.lineTo(0, top(-0.001)); s.lineTo(0, 0.9); s.lineTo(0.8, 0.9); s.lineTo(3.4, top(3.4)); s.lineTo(3.4, -0.6); s.closePath(); return s; }, []);
  const load = n === 10 ? smooth(clamp((t - (T.wind - 0.2)) / 2.6)) : n >= 11 ? 1 : 0;
  const slide = n === 11 ? smooth(clamp((t - (T.bricht + 0.1)) / 0.9)) : 0;
  const squash = n === 11 ? 1 - 0.65 * smooth(clamp((t - (T.zelt - 0.6)) / 0.35)) : 1;
  const lbl = n === 9 ? smooth(clamp((t - (T.kante - 0.1)) / 0.3)) : 0;
  // die Schneelast: Keil oberhalb der Kante von x −1.4 bis 0
  const wedge = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-1.4, top(-1.4)); s.lineTo(0, top(-0.001)); s.lineTo(0, top(-0.001) + 0.28); s.lineTo(-1.4, top(-1.4) + 0.05); s.closePath(); return s; }, []);
  const dir = new THREE.Vector2(1, -S).normalize();
  const windM = basic('windm', '#E8F0FF');
  const lblM = useMemo(() => new THREE.MeshBasicMaterial({ map: labelTex('KANTE'), transparent: true, toneMapped: false }), []);
  const arrowM = basic('arrow', '#FFD27A');
  return (
    <group>
      <Plane p={Q(0, 1.5, -1.2)} s={[14, 8]} m={bg} />
      <group position={Q(0, 0, -0.35)}>
        <mesh material={rock} castShadow receiveShadow><extrudeGeometry args={[profile, { depth: 0.7, bevelEnabled: false }]} /></mesh>
        {/* dünne Schneedecke auf der Oberfläche */}
        <mesh position={[0, 0.0, 0]} material={snowM} scale={[1, 1, 1]}><extrudeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-3.2, top(-3.2)); s.lineTo(0, top(-0.001)); s.lineTo(0, top(-0.001) - 0.07); s.lineTo(-3.2, top(-3.2) - 0.07); s.closePath(); return s; })(), { depth: 0.71, bevelEnabled: false }]} /></mesh>
        {load > 0 && <group position={[dir.x * slide * 0.75, dir.y * slide * 0.75 + (slide > 0.85 ? -0.1 * (slide - 0.85) / 0.15 : 0), 0]}>
          <mesh material={loadM} scale={[1, load, 1]} position={[0, (1 - load) * 1.25, 0]} castShadow><extrudeGeometry args={[wedge, { depth: 0.72, bevelEnabled: false }]} /></mesh>
        </group>}
        {/* das Zelt auf der Stufe */}
        <group position={[0.4, 0.9, 0.35]} rotation={[0, Math.PI / 2, 0]} scale={[0.26, 0.26 * squash, 0.26]}><Tent glow={0} slit={0} open={0} /></group>
      </group>
      {/* Wind: Schneefahnen den Hang hinab bis zur Kante */}
      {n === 10 && Array.from({ length: 40 }, (_, i) => { const u = ((t * 0.6 + rnd(i)) % 1), x = -3 + u * 3.0, y = top(x) + 0.12 + rnd(i + 2) * 0.35;
        return <mesh key={i} position={Q(x, y, 0.4)} rotation={[0, 0, -Math.atan(S)]} material={windM}><planeGeometry args={[0.18, 0.012]} /></mesh>; })}
      {lbl > 0 && <group position={Q(-0.25, 1.75, 0.4)} scale={[lbl, lbl, 1]}>
        <Plane p={[0, 0, 0]} s={[0.9, 0.22]} m={lblM} />
        <Box p={[0.25, -0.28, 0]} s={[0.025, 0.36, 0.01]} r={[0, 0, 0.35]} m={arrowM} />
      </group>}
    </group>
  );
};

// ---------------------------------------------------------------- Lichter
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'akte') return [{ pos: AKP(0.7, DESK_Y + 0.7, -0.4), col: '#FFC888', i: 4 }];
  if (tod === 'stube') return [{ pos: SU(0.6, 2.4, 0.8), col: '#FFD8A0', i: 2.2 }, { pos: SU(2.1, 1.2, -0.6), col: '#8AB0FF', i: 1.2 }];
  if (tod === 'modell') return [{ pos: Q(-2, 3.5, 3), col: '#E8EEFF', i: 6 }];
  if (n <= 2) { const g = n === 1 ? 1 : 1 - smooth(clamp((t - (T.etwas - 0.1)) / 0.5)); return [{ pos: [0, 0.6, -0.2], col: WARM, i: 3.5 * g }]; }
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void cutOf;
  return (
    <group>
      {tod === 'nacht' && <Hang t={t} n={n} />}
      {tod === 'akte' && <Akte t={t} />}
      {tod === 'stube' && <Stube t={t} n={n} />}
      {tod === 'modell' && <Modell t={t} n={n} />}
    </group>
  );
};
