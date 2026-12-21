// Die Welt von Dunkle Akte 01: das Haus mit den zwei „Augen“ (außen, Nacht/Dämmerung/Tag/Schnee), das Zimmer (Fenster, Tür,
// Kalender), der Tisch (Buch, Filmrollen), die Kanzlei (Flaschen, Hausmodell 1:40) und die sechs Kerzen. Alles ist eine Funktion von t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, shotNo, todOf, T, cutOf, clamp, smooth, lerp, rnd, HZ, WIN, DOOR, R, RWIN, RDOOR, CAL, TB, TABLE_Y, O, DESK_Y, MODEL, MODEL_S, snowy } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const SERIF = 'Georgia, serif';
const WARM = '#FFB55A';

// ---------------------------------------------------------------- Bausteine
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean }> = ({ p, s, m, r, cast = true }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>
);
const Plane: React.FC<{ p: V3; s: [number, number]; m: THREE.Material; r?: V3; ro?: number }> = ({ p, s, m, r, ro }) => (
  <mesh position={p} rotation={r ?? [0, 0, 0]} material={m} receiveShadow renderOrder={ro ?? 0}><planeGeometry args={s} /></mesh>
);
const Glow: React.FC<{ p: V3; s: number; col: string; o?: number }> = ({ p, s, col, o = 0.8 }) => (
  <sprite position={p} scale={[s, s, 1]}><spriteMaterial map={glowTex()} color={col} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
);
const basic = (key: string, col: string) => { const m = useMemo(() => new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), [key]); return m; };

// ---------------------------------------------------------------- Texturen
const sidingTex = () => ct('siding', 512, 512, (g, r) => {
  g.fillStyle = '#6A5A4C'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) for (let x = -(y % 48 ? 20 : 0); x < 512; x += 40) {   // Holzschindeln
    const v = 0.85 + r() * 0.3; g.fillStyle = `rgb(${Math.round(106 * v)},${Math.round(90 * v)},${Math.round(76 * v)})`; g.fillRect(x + 1, y + 1, 38, 22);
    g.fillStyle = 'rgba(20,14,10,0.5)'; g.fillRect(x, y + 21, 40, 3);
  }
});
const shingleTex = () => ct('roofsh', 512, 512, (g, r) => {
  g.fillStyle = '#2A2624'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 20) for (let x = -(y % 40 ? 16 : 0); x < 512; x += 32) { const v = 0.7 + r() * 0.5; g.fillStyle = `rgb(${Math.round(48 * v)},${Math.round(44 * v)},${Math.round(42 * v)})`; g.fillRect(x + 1, y + 1, 30, 17); }
});
const grassTex = (snow: boolean, day: boolean) => ct('lawn' + snow + day, 512, 512, (g, r) => {
  g.fillStyle = snow ? '#C8D0E0' : day ? '#5E8A3A' : '#2A3A24'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) { const v = r(); g.fillStyle = snow ? `rgba(${v > 0.5 ? '255,255,255' : '150,160,190'},${0.2 + r() * 0.3})` : `rgba(${v > 0.5 ? '120,160,70' : '30,50,20'},${0.25 + r() * 0.3})`; g.fillRect(r() * 512, r() * 512, 2, 2 + r() * 4); }
});
const asphaltTex = () => ct('asph', 512, 512, (g, r) => { g.fillStyle = '#26262A'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2, 2); } });
const signTexAB = (txt: string, col: string) => ct('sale' + txt, 512, 320, (g) => {
  g.fillStyle = '#F2EEE4'; g.fillRect(0, 0, 512, 320); g.strokeStyle = col; g.lineWidth = 16; g.strokeRect(10, 10, 492, 300);
  g.fillStyle = col; g.font = `900 ${txt.length > 8 ? 78 : 92}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const parts = txt.split(' '); parts.length > 1 ? (g.fillText(parts[0], 256, 115), g.fillText(parts.slice(1).join(' '), 256, 215)) : g.fillText(txt, 256, 165);
});
const calTex = (k: number) => ct('cal' + k, 512, 640, (g, r) => {
  g.fillStyle = '#EFE8D8'; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = r() * 640, rr = 30 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,110,60,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.fillStyle = '#7A2A22'; g.fillRect(0, 0, 512, 110); g.fillStyle = '#F4EEE2'; g.font = `800 44px ${SERIF}`; g.textAlign = 'center'; g.fillText('DEZ 1975 · JAN 1976', 256, 72);
  const days = [...Array.from({ length: 14 }, (_, i) => 18 + i), ...Array.from({ length: 14 }, (_, i) => 1 + i)];
  days.forEach((d, i) => {
    const cx = 26 + (i % 7) * 66, cy = 160 + Math.floor(i / 7) * 112;
    g.strokeStyle = 'rgba(60,40,30,0.35)'; g.lineWidth = 2; g.strokeRect(cx - 2, cy - 10, 62, 104);
    g.fillStyle = '#3A2A20'; g.font = `700 34px ${SERIF}`; g.textAlign = 'center'; g.fillText(String(d), cx + 29, cy + 48);
    if (i < k) { g.strokeStyle = 'rgba(190,24,30,0.92)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 6, cy + 2); g.lineTo(cx + 52, cy + 84); g.moveTo(cx + 52, cy + 2); g.lineTo(cx + 6, cy + 84); g.stroke(); }
  });
});
const wallpaperTex = () => ct('wallp', 512, 512, (g, r) => {
  g.fillStyle = '#5A4A3E'; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(140,110,80,0.25)'; g.fillRect(x, 0, 22, 512); g.fillStyle = 'rgba(30,20,14,0.2)'; g.fillRect(x + 40, 0, 4, 512); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
const floorTex = () => ct('plank', 512, 512, (g, r) => {
  g.fillStyle = '#4A3424'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { const v = 0.85 + r() * 0.3; g.fillStyle = `rgb(${Math.round(78 * v)},${Math.round(54 * v)},${Math.round(36 * v)})`; g.fillRect(0, y + 2, 512, 60); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, y, 512, 2); }
});
const outsideTex = () => ct('outside', 512, 512, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#0A1028'); sky.addColorStop(1, '#2A3458'); g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#0A0E1A'; for (let x = 0; x < 512; x += 6) { const h = 140 + 60 * Math.sin(x * 0.03) + r() * 30; g.fillRect(x, 512 - h, 7, h); }   // Bäume
  g.fillStyle = '#B8C2DA'; g.fillRect(0, 470, 512, 42);   // Schnee
});
const bookTex = () => ct('book', 512, 768, (g, r) => {
  g.fillStyle = '#121014'; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * 512, r() * 768, 2, 2); }
  // das Haus als Silhouette mit zwei glühenden Viertelkreisen
  const cx = 256, by = 620, k = 38;
  g.fillStyle = '#2A2630'; g.beginPath(); g.moveTo(cx - 3.7 * k, by); g.lineTo(cx + 3.7 * k, by); g.lineTo(cx + 3.7 * k, by - 3 * k); g.lineTo(cx + 2.9 * k, by - 6.4 * k); g.lineTo(cx, by - 8.2 * k); g.lineTo(cx - 2.9 * k, by - 6.4 * k); g.lineTo(cx - 3.7 * k, by - 3 * k); g.closePath(); g.fill();
  g.fillStyle = '#FF9A3A'; [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(cx + sd * 0.3 * k, by - 6.55 * k); g.arc(cx + sd * 0.3 * k, by - 6.55 * k, k, sd < 0 ? Math.PI : -Math.PI / 2, sd < 0 ? -Math.PI / 2 : 0); g.closePath(); g.fill(); });
  g.fillStyle = '#E8E0D0'; g.font = `900 64px ${SERIF}`; g.textAlign = 'center'; g.fillText('AMITYVILLE', 256, 120); g.font = `400 34px ${SERIF}`; g.fillText('eine wahre Geschichte?', 256, 170);
  g.save(); g.translate(400, 300); g.rotate(0.25); g.fillStyle = '#C0181E'; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `900 22px ${FONT}`; g.fillText('BEST-', 0, -4); g.fillText('SELLER', 0, 22); g.restore();
});
const canLabel = (k: number) => ct('can' + k, 256, 64, (g) => { g.fillStyle = k % 2 ? '#C0181E' : '#E8E0D0'; g.fillRect(0, 0, 256, 64); g.fillStyle = k % 2 ? '#FFF' : '#1A1A1E'; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText(k === 0 ? 'FILM' : `TEIL ${k + 1}`, 128, 46); });
const shelfTex = () => ct('shelf', 512, 512, (g, r) => {
  g.fillStyle = '#2A1A12'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) { let x = 6; const y = row * 128; g.fillStyle = '#1A100A'; g.fillRect(0, y + 118, 512, 10);
    while (x < 500) { const w = 14 + r() * 18, h = 80 + r() * 34; const c = ['#5A1E1A', '#1E3A2A', '#2A2A4A', '#6A5030', '#3A2018'][Math.floor(r() * 5)]; g.fillStyle = c; g.fillRect(x, y + 118 - h, w, h); g.fillStyle = 'rgba(220,180,90,0.5)'; g.fillRect(x + 2, y + 118 - h + 12, w - 4, 3); x += w + 2; } }
});
const labelTex = () => ct('winelabel', 128, 128, (g) => { g.fillStyle = '#EDE4CE'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#5A1420'; g.fillRect(0, 0, 128, 22); g.fillStyle = '#3A2A20'; g.font = `700 22px ${SERIF}`; g.textAlign = 'center'; g.fillText('Rouge', 64, 72); g.font = `400 16px ${SERIF}`; g.fillText('1977', 64, 100); });

const dioramaTex = () => ct('diorama', 512, 340, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 340); sky.addColorStop(0, '#060A1E'); sky.addColorStop(1, '#1E2A54'); g.fillStyle = sky; g.fillRect(0, 0, 512, 340);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 512, r() * 220, 2, 2); }
  const gr = g.createRadialGradient(110, 70, 0, 110, 70, 70); gr.addColorStop(0, 'rgba(220,230,255,0.9)'); gr.addColorStop(0.3, 'rgba(220,230,255,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 260, 200);
  g.fillStyle = '#EEF2FF'; g.beginPath(); g.arc(110, 70, 18, 0, 7); g.fill();
  g.fillStyle = '#0A0E1A'; for (let x = 0; x < 512; x += 5) { const h = 60 + 40 * Math.sin(x * 0.05) + r() * 20; g.fillRect(x, 340 - h, 6, h); }
});

// ---------------------------------------------------------------- das Haus
// Fensterlicht: 0 = dunkel, 1 = warm. Einstellung 2: die sechs Fenster erlöschen nacheinander, von „Sechs“ bis „Nacht“.
const winLit = (t: number, i: number, n: number, model: boolean): number => {
  if (model) return 1;
  const tod = todOf(n);
  if (tod === 'tag' || n === 15) return 0;
  if (n === 8) return i === 0 || i === 2 ? 1 : 0;   // nach der Flucht: noch zwei Lichter an
  if (n === 2) { const a = T.sechs + 0.05 + i * ((T.nachtE - T.sechs) / 5.6); return t < a ? 1 : 0; }
  if (n === 3) return i >= 4 ? 0.85 : 0.6;
  return 1;
};
const quarter = (sd: number) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 1); if (sd < 0) sh.absarc(0, 0, 1, Math.PI / 2, Math.PI, false); else sh.absarc(0, 0, 1, Math.PI / 2, 0, true); sh.lineTo(0, 0); return new THREE.ShapeGeometry(sh, 24); };
const SEG: [number, number, number, number][] = [[3.7, 3.0, 2.9, 6.4], [2.9, 6.4, 0, 8.2]];
export const House: React.FC<{ t: number; n: number; model?: boolean; doorOpen?: number; snow?: boolean }> = ({ t, n, model = false, doorOpen = 0, snow = false }) => {
  const body = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-3.7, 0); sh.lineTo(3.7, 0); sh.lineTo(3.7, 3.0); sh.lineTo(2.9, 6.4); sh.lineTo(0, 8.2); sh.lineTo(-2.9, 6.4); sh.lineTo(-3.7, 3.0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }); g.translate(0, 0, -8);
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.5, uv.getY(i) / 2.5);
    return g;
  }, []);
  const eyes = useMemo(() => [quarter(-1), quarter(1)], []);
  const siding = tm('siding', sidingTex(), { rough: 0.9, bump: 1.5 });
  const roof = tm('roofm', shingleTex(), { rough: 0.85, bump: 2, rep: [3, 2] });
  const trim = tm('trim', null, { color: '#E8E4DA', rough: 0.6 });
  const snowM = tm('snowroof', null, { color: '#DDE4F0', rough: 0.9 });
  const doorM = tm('doorm', null, { color: '#2A1A14', rough: 0.5 });
  const glassOff = tm('glassoff', null, { color: '#0A0E18', rough: 0.15, metal: 0.3 });
  const glassOn = basic('glasson', WARM);
  const glassDim = basic('glassdim', '#C08040');
  const day = todOf(n) === 'tag';
  const glassDay = tm('glassday', null, { color: '#5A7A9A', rough: 0.1, metal: 0.5 });
  return (
    <group position={[0, 0, HZ]}>
      <mesh geometry={body} material={siding} castShadow receiveShadow />
      {[-1, 1].map((sd) => SEG.map(([x0, y0, x1, y1], k) => {
        const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, sd * (x1 - x0));
        const nx = -Math.sin(ang), ny = Math.cos(ang);   // Normale nach außen
        const cx = sd * (x0 + x1) / 2 + nx * 0.08, cy = (y0 + y1) / 2 + ny * 0.08;
        return (
          <group key={sd + '_' + k}>
            <Box p={[cx, cy, -4]} s={[len + 0.1, 0.16, 8.5]} r={[0, 0, ang]} m={roof} />
            {snow && <Box p={[cx + nx * 0.1, cy + ny * 0.1, -4]} s={[len + 0.1, 0.05, 8.5]} r={[0, 0, ang]} m={snowM} cast={false} />}
            <Box p={[sd * (x0 + x1) / 2 + nx * 0.02, (y0 + y1) / 2 + ny * 0.02, 0.28]} s={[len + 0.08, 0.2, 0.06]} r={[0, 0, ang]} m={trim} cast={false} />
          </group>
        );
      }))}
      {/* Gesims über dem Erdgeschoss */}
      <Box p={[0, 3.0, 0.08]} s={[7.6, 0.14, 0.18]} m={trim} cast={false} />
      {/* Fenster */}
      {WIN.map(([x, y, w, h, kind], i) => {
        const lit = winLit(t, i, n, model);
        const glass = day ? glassDay : lit >= 0.95 ? glassOn : lit > 0.3 ? glassDim : glassOff;
        if (kind !== 'rect') {
          const sd = kind === 'eyeL' ? -1 : 1, cx = x - sd * 0.5, cy = y - 0.5;
          return (
            <group key={'w' + i}>
              <mesh geometry={eyes[sd < 0 ? 0 : 1]} position={[cx, cy, 0.03]} scale={[1.1, 1.1, 1]} material={trim} />
              <mesh geometry={eyes[sd < 0 ? 0 : 1]} position={[cx + sd * 0.0, cy, 0.04]} scale={[0.95, 0.95, 1]} material={glass} />
              {lit > 0.3 && !day && <Glow p={[cx + sd * 0.45, cy + 0.42, 0.3]} s={model ? 2.2 : 2.6} col={WARM} o={0.45 * lit} />}
            </group>
          );
        }
        return (
          <group key={'w' + i}>
            <Box p={[x, y, 0.04]} s={[w + 0.2, h + 0.2, 0.08]} m={trim} cast={false} />
            <Plane p={[x, y, 0.09]} s={[w, h]} m={glass} />
            <Box p={[x, y, 0.1]} s={[0.05, h, 0.03]} m={trim} cast={false} /><Box p={[x, y, 0.1]} s={[w, 0.05, 0.03]} m={trim} cast={false} />
            {[-1, 1].map((sd) => <Box key={sd} p={[x + sd * (w / 2 + 0.28), y, 0.06]} s={[0.34, h + 0.1, 0.04]} m={doorM} cast={false} />)}
            {lit > 0.3 && !day && <Glow p={[x, y, 0.4]} s={2.4} col={WARM} o={0.35 * lit} />}
          </group>
        );
      })}
      {/* Haustür, mit Scharnier links; offen = warmes Licht im Flur */}
      <Box p={[0, 1.15, 0.03]} s={[1.3, 2.5, 0.06]} m={trim} cast={false} />
      {doorOpen > 0 && <Plane p={[0, 1.1, 0.065]} s={[1.0, 2.2]} m={glassOn} />}
      <group position={[-0.5, 1.1, 0.08]} rotation={[0, -1.5 * doorOpen, 0]}>
        <Box p={[0.5, 0, 0]} s={[1.0, 2.2, 0.06]} m={doorM} />
      </group>
      {doorOpen > 0 && <Glow p={[0, 1.2, 0.8]} s={3.2} col={WARM} o={0.5} />}
      {/* Stufen */}
      <Box p={[0, 0.1, 0.5]} s={[1.6, 0.2, 0.7]} m={tm('steps', null, { color: '#5A5650', rough: 0.9 })} />
      {/* Bootshaus-artiger Anbau rechts (wie am echten Grundstück: das Haus liegt am Kanal) – nur als dunkle Masse */}
    </group>
  );
};

// ---------------------------------------------------------------- Bäume, Schnee
const Tree: React.FC<{ p: V3; h: number; bare?: boolean; seed: number; snow?: boolean; day?: boolean }> = ({ p, h, bare, seed, snow, day }) => {
  const bark = tm('bark', null, { color: '#1E1814', rough: 0.95 });
  const leaf = tm('leaf' + (day ? 'd' : 'n'), null, { color: day ? '#3E6A2A' : '#142018', rough: 0.9 });
  const snowM = tm('snowleaf', null, { color: '#C8D0E0', rough: 0.9 });
  if (bare) return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} material={bark} castShadow><cylinderGeometry args={[0.08, 0.18, h, 7]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => { const a = rnd(seed + i) * 6.28, y = h * (0.45 + rnd(seed + i + 9) * 0.5), l = h * 0.35;
        return <mesh key={i} position={[Math.cos(a) * l * 0.4, y + l * 0.3, Math.sin(a) * l * 0.4]} rotation={[Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8]} material={bark} castShadow><cylinderGeometry args={[0.02, 0.05, l, 5]} /></mesh>; })}
    </group>
  );
  return (
    <group position={p}>
      <mesh position={[0, h * 0.15, 0]} material={bark}><cylinderGeometry args={[0.1, 0.14, h * 0.3, 7]} /></mesh>
      {[0.35, 0.6, 0.82].map((k, i) => <mesh key={i} position={[0, h * k, 0]} material={snow && i === 2 ? snowM : leaf} castShadow><coneGeometry args={[h * (0.32 - i * 0.08), h * 0.42, 9]} /></mesh>)}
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

// ---------------------------------------------------------------- draußen
const Aussen: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const tod = todOf(n), day = tod === 'tag', snow = snowy(n);
  const lawn = tm('lawnm' + snow + day, grassTex(snow, day), { rough: 0.95, bump: 1, rep: [12, 12] });
  const road = tm('road', asphaltTex(), { rough: 0.8, rep: [10, 1] });
  const walk = tm('walk', null, { color: snow ? '#B8C0D0' : '#6A6862', rough: 0.9 });
  const post = tm('post', null, { color: '#1E1E22', rough: 0.5, metal: 0.6 });
  const lampOn = basic('lampon', '#FFD8A0');
  const moon = basic('moon', '#E8EEFF');
  const van = tm('van', null, { color: '#E8E2D4', rough: 0.5 });
  const vanStripe = tm('vanstr', null, { color: '#B8322C', rough: 0.5 });
  const car = tm('car', null, { color: '#5A3A2A', rough: 0.35, metal: 0.4 });
  const wood = tm('woodfake', null, { color: '#8A6A44', rough: 0.7 });
  const tail = basic('tail', '#FF2A1A');
  const black = tm('tyre', null, { color: '#111114', rough: 0.8 });
  const signA = tm('signA', signTexAB('ZU VERKAUFEN', '#1E3A6A'), { rough: 0.8, noBump: true });
  const signB = tm('signB', signTexAB('VERKAUFT', '#B8322C'), { rough: 0.8, noBump: true });
  const flip = n === 3 ? smooth(clamp((t - (T.billig - 0.1)) / 0.3)) : 0;
  const doorOpen = n === 8 ? 1 : 0;
  // der Wagen fährt in 8 die Straße hinunter, weg vom Haus
  const cx = n === 8 ? lerp(-2.2, 7.5, Math.pow(clamp((t - cutOf(8)) / (cutOf(9) - cutOf(8))), 1.6)) : 0;
  const water = basic('spray', '#DDEEFF');
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[90, 90]} r={[-Math.PI / 2, 0, 0]} m={lawn} />
      <Plane p={[0, 0.01, 8.5]} s={[90, 6]} r={[-Math.PI / 2, 0, 0]} m={road} />
      <Plane p={[0, 0.015, 5.0]} s={[90, 1.4]} r={[-Math.PI / 2, 0, 0]} m={walk} />
      <Plane p={[0, 0.012, 0]} s={[1.4, 9.8]} r={[-Math.PI / 2, 0, 0]} m={walk} />
      <House t={t} n={n} doorOpen={doorOpen} snow={snow} />
      {/* Nachbarschaft: dunkle Häusermassen und Bäume */}
      {[-14, 14].map((x) => <Box key={'nh' + x} p={[x, 3, -7]} s={[7, 6, 8]} m={tm('nh', null, { color: day ? '#8A8278' : '#1A1A22', rough: 0.9 })} />)}
      <Tree p={[-5.6, 0, -2.5]} h={7.5} bare={!day} seed={3} snow={snow} day={day} />
      <Tree p={[5.8, 0, -1.5]} h={6.5} bare={!day} seed={11} snow={snow} day={day} />
      {[-9, -7.5, 8, 10].map((x, i) => <Tree key={'bt' + i} p={[x, 0, -12 - i]} h={8 + i} seed={i * 7} snow={snow} day={day} />)}
      {/* Straßenlaterne */}
      <group position={[-4.5, 0, 5.6]}>
        <Box p={[0, 2.2, 0]} s={[0.1, 4.4, 0.1]} m={post} /><Box p={[0.35, 4.35, 0]} s={[0.8, 0.08, 0.1]} m={post} />
        {!day && <><Box p={[0.65, 4.25, 0]} s={[0.3, 0.06, 0.2]} m={lampOn} cast={false} /><Glow p={[0.65, 4.2, 0]} s={2.2} col="#FFD8A0" o={0.5} /></>}
      </group>
      {!day && <Glow p={[-30, 34, -60]} s={9} col="#C8D4FF" o={0.75} />}
      {!day && <mesh position={[-30, 34, -60.5]} material={moon}><circleGeometry args={[1.6, 32]} /></mesh>}
      {/* 3: Umzugswagen und das Schild */}
      {n === 3 && <group>
        <group position={[-5.2, 0, 8.3]}>
          <Box p={[0, 1.5, 0]} s={[4.2, 2.6, 2.2]} m={van} /><Box p={[0, 1.2, 1.111]} s={[4.2, 0.3, 0.01]} m={vanStripe} cast={false} />
          <Box p={[-2.6, 1.1, 0]} s={[1.2, 1.8, 2.1]} m={van} />
          {[-1.8, 1.3].map((x) => [-1, 1].map((z) => <mesh key={x + '' + z} position={[x, 0.38, z * 1.0]} rotation={[Math.PI / 2, 0, 0]} material={black}><cylinderGeometry args={[0.38, 0.38, 0.3, 16]} /></mesh>))}
        </group>
        {[[-2.6, 0.4, 6.6], [-3.3, 0.3, 7.1]].map(([x, y, z], i) => <Box key={'bx' + i} p={[x, y, z]} s={[0.7, 0.6 - i * 0.1, 0.6]} m={wood} />)}
        <group position={[1.9, 0, 3.9]}>
          <Box p={[0, 0.7, 0]} s={[0.07, 1.4, 0.07]} m={post} />
          <group position={[0, 1.15, 0]} rotation={[0, Math.PI * flip, 0]}>
            <Plane p={[0, 0, 0.04]} s={[0.9, 0.56]} m={signA} />
            <Plane p={[0, 0, -0.04]} s={[0.9, 0.56]} r={[0, Math.PI, 0]} m={signB} />
          </group>
        </group>
      </group>}
      {/* 8: der Wagen fährt weg, Rücklichter */}
      {n === 8 && <group position={[cx, 0, 8.0]}>
        <Box p={[0, 0.65, 0]} s={[4.6, 0.7, 1.8]} m={car} /><Box p={[-0.3, 1.2, 0]} s={[2.8, 0.55, 1.7]} m={car} />
        <Box p={[-0.3, 0.72, 0.91]} s={[3.6, 0.22, 0.01]} m={wood} cast={false} />
        {[-1.4, 1.4].map((x) => [-1, 1].map((z) => <mesh key={x + '' + z} position={[x, 0.32, z * 0.86]} rotation={[Math.PI / 2, 0, 0]} material={black}><cylinderGeometry args={[0.32, 0.32, 0.22, 16]} /></mesh>))}
        {[-0.7, 0.7].map((z) => <group key={'tl' + z}><Box p={[-2.31, 0.75, z]} s={[0.02, 0.14, 0.3]} m={tail} cast={false} /><Glow p={[-2.4, 0.75, z]} s={1.1} col="#FF2A1A" o={0.8} /></group>)}
      </group>}
      {/* 10: Sommer – Blumen, Rasensprenger */}
      {day && <group>
        {Array.from({ length: 40 }, (_, i) => <mesh key={'fl' + i} position={[-3.4 + (i % 20) * 0.36 + (i > 19 && Math.abs(-3.4 + (i % 20) * 0.36) < 0.8 ? 9 : 0), 0.18, HZ + 0.45 + Math.floor(i / 20) * 0.25]} material={tm('flw' + (i % 3), null, { color: ['#E84A6A', '#F4C83A', '#F4F0E8'][i % 3], rough: 0.7 })}><sphereGeometry args={[0.09, 8, 6]} /></mesh>)}
        {Array.from({ length: 36 }, (_, i) => { const ph = ((t * 0.9 + i / 36) % 1), a = -0.9 + (i % 12) / 11 * 1.8 + Math.sin(t * 0.8) * 0.4;
          const d = ph * 2.6; return <mesh key={'sp' + i} position={[-2.2 + Math.cos(a) * d, 0.1 + 2.2 * ph * (1 - ph) * 2, -0.5 + Math.sin(a) * d]} material={water} scale={0.035}><sphereGeometry args={[1, 6, 4]} /></mesh>; })}
      </group>}
      {snow && n !== 15 && <Snowfall t={t} c={[0, 4, 2]} r={[9, 5, 7]} n={160} s={0.06} />}
      {n === 15 && <Kerzen t={t} />}
    </group>
  );
};

// ---------------------------------------------------------------- die sechs Kerzen (15)
const flick = (t: number, i: number) => 0.85 + 0.1 * Math.sin(t * 13 + i * 2.1) + 0.05 * Math.sin(t * 31 + i);
const Kerzen: React.FC<{ t: number }> = ({ t }) => {
  const wax = tm('wax', null, { color: '#EDE6D6', rough: 0.6, emissive: '#5A3A10', emi: 0.15 });
  const flame = basic('flame', '#FFD27A');
  const core = basic('flamecore', '#FFF6E0');
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const x = -0.75 + i * 0.3, z = 1.5 + (i % 2) * 0.12, h = 0.16 + rnd(i + 30) * 0.1, f = flick(t, i);
        return (
          <group key={'k' + i} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]} material={wax} castShadow><cylinderGeometry args={[0.035, 0.038, h, 16]} /></mesh>
            <mesh position={[0, h + 0.035, 0]} scale={[0.6 * f, f, 0.6 * f]} material={flame}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
            <mesh position={[0, h + 0.03, 0]} scale={[0.4, 0.7, 0.4]} material={core}><sphereGeometry args={[0.016, 8, 6]} /></mesh>
            <Glow p={[0, h + 0.04, 0.02]} s={0.3 * f} col="#FFB050" o={0.7} />
          </group>
        );
      })}
      <Snowfall t={t} c={[0, 1.5, 1.5]} r={[2.5, 1.5, 1.5]} n={70} s={0.025} />
    </group>
  );
};

// ---------------------------------------------------------------- das Zimmer
const Zimmer: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const wall = tm('wallpm', wallpaperTex(), { rough: 0.95, bump: 0.5, rep: [3, 1.5] });
  const floor = tm('floorm', floorTex(), { rough: 0.6, rep: [3, 3] });
  const trim = tm('trimi', null, { color: '#D8D0C0', rough: 0.6 });
  const outside = useMemo(() => new THREE.MeshBasicMaterial({ map: outsideTex(), toneMapped: false, color: '#9AA4C0' }), []);
  const doorM = tm('idoor', null, { color: '#8A6444', rough: 0.5 });
  const black = basic('void', '#000000');
  const fly = tm('fly', null, { color: '#060606', rough: 0.4 });
  const red = basic('redeye', '#FF2A20');
  const lampShade = tm('lshade', null, { color: '#E8C890', rough: 0.8, emissive: '#FFB060', emi: 0.6 });
  const metal = tm('lmetal', null, { color: '#3A3430', rough: 0.4, metal: 0.7 });
  const cal = tm('calm' + (n === 7 ? Math.round(28 * clamp((t - (T.tage - 0.3)) / 1.0)) : n > 7 ? 28 : 0), calTex(n === 7 ? Math.round(28 * clamp((t - (T.tage - 0.3)) / 1.0)) : n > 7 ? 28 : 0), { rough: 0.9, noBump: true });
  // Fliegen: in 4 wird es auf dem Glas immer voller; sie krabbeln
  const flies = n === 4 ? Math.round(lerp(6, 90, smooth(clamp((t - cutOf(4)) / (T.winter + 0.4 - cutOf(4)))))) : n === 6 ? 20 : 0;
  const door = n === 5 ? lerp(0.06, 0.28, smooth(clamp((t - cutOf(5) - 0.1) / 0.9))) : 0.05;
  const eyes = n === 6 ? smooth(clamp((t - (T.augen - 0.05)) / 0.25)) * (Math.sin((t - T.augen) * 2.2) > -0.95 ? 1 : 0.1) : 0;
  const [wx, wy, wz] = RWIN;
  return (
    <group>
      <Plane p={R(0, 0, 0)} s={[4, 6]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      {/* Rückwand mit Fensteröffnung (4 Teile) */}
      <Box p={R(-1.3, 1.5, -2.08)} s={[1.4, 3, 0.12]} m={wall} /><Box p={R(1.3, 1.5, -2.08)} s={[1.4, 3, 0.12]} m={wall} />
      <Box p={R(0, 0.4, -2.08)} s={[1.2, 0.8, 0.12]} m={wall} /><Box p={R(0, 2.65, -2.08)} s={[1.2, 0.7, 0.12]} m={wall} />
      <Box p={R(-2.05, 1.5, 0)} s={[0.1, 3, 6]} m={wall} />
      <Box p={R(2.05, 1.5, 0.9)} s={[0.1, 3, 3.0]} m={wall} /><Box p={R(2.05, 1.5, -1.7)} s={[0.1, 3, 0.7]} m={wall} /><Box p={R(2.05, 2.6, -0.6)} s={[0.1, 0.8, 1.6]} m={wall} />
      <Box p={R(0, 3.0, 0)} s={[4.2, 0.1, 6]} m={tm('ceil', null, { color: '#2A2420', rough: 0.9 })} />
      {/* Fenster: Rahmen, Sprossen, draußen Nacht und Schnee */}
      <Plane p={R(0, 1.55, -2.6)} s={[3.2, 2.6]} m={outside} />
      <Snowfall t={t} c={R(0, 1.6, -2.35)} r={[0.8, 0.9, 0.1]} n={60} s={0.022} />
      {[[0, 0.82, 1.3, 0.08], [0, 2.28, 1.3, 0.08], [-0.62, 1.55, 0.08, 1.5], [0.62, 1.55, 0.08, 1.5], [0, 1.55, 0.04, 1.5], [0, 1.55, 1.3, 0.04]].map(([x, y, w, h], i) => <Box key={'fr' + i} p={R(x, y, -2.0)} s={[w, h, 0.06]} m={trim} />)}
      <Box p={R(0, 0.8, -1.92)} s={[1.4, 0.05, 0.22]} m={trim} />
      {/* rote Augen draußen in 6 */}
      {eyes > 0 && [-0.07, 0.07].map((dx) => <group key={'re' + dx}><mesh position={R(-0.18 + dx, 1.32, -2.55)} material={red} scale={eyes}><circleGeometry args={[0.018, 16]} /></mesh><Glow p={R(-0.18 + dx, 1.32, -2.5)} s={0.18 * eyes} col="#FF2010" o={0.9} /></group>)}
      {/* Fliegen auf dem Glas */}
      {Array.from({ length: flies }, (_, i) => { const x = (rnd(i) - 0.5) * 1.15 + 0.02 * Math.sin(t * (2 + rnd(i + 5) * 3) + i), y = 0.95 + rnd(i + 1) * 1.25 + 0.02 * Math.cos(t * (1.5 + rnd(i + 6) * 3) + i);
        return <mesh key={'fly' + i} position={[wx + x, y, wz + 0.035]} rotation={[0, 0, t * 2 + i]} material={fly} scale={[0.024, 0.014, 0.008]}><sphereGeometry args={[1, 6, 4]} /></mesh>; })}
      {/* Tür rechts: Spalt ins Schwarze */}
      <Plane p={[RDOOR[0] + 0.04, RDOOR[1], RDOOR[2]]} s={[0.9, 2.1]} r={[0, -Math.PI / 2, 0]} m={black} />
      <group position={[RDOOR[0] - 0.02, RDOOR[1], RDOOR[2] + 0.45]} rotation={[0, -door * 1.0, 0]}>
        <Box p={[-0.0, 0, -0.45]} s={[0.05, 2.1, 0.9]} m={doorM} />
        <mesh position={[-0.05, -0.05, -0.8]} material={metal}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
      </group>
      {/* Kalender links */}
      <Plane p={[CAL[0] + 0.06, CAL[1], CAL[2]]} s={[0.5, 0.625]} r={[0, Math.PI / 2, 0]} m={cal} />
      {/* Stehlampe vorn links */}
      <group position={R(-1.5, 0, 0.6)}>
        <Box p={[0, 0.75, 0]} s={[0.04, 1.5, 0.04]} m={metal} />
        <mesh position={[0, 1.6, 0]} material={lampShade}><cylinderGeometry args={[0.16, 0.24, 0.3, 20, 1, true]} /></mesh>
        <Glow p={[0, 1.55, 0]} s={0.9} col="#FFB060" o={0.5} />
      </group>
      <Motes t={t} c={R(0, 1.4, -0.8)} r={[1.5, 0.9, 1.0]} n={20} col="#FFC890" o={0.25} s={0.008} />
    </group>
  );
};

// ---------------------------------------------------------------- der Tisch (9)
const Tisch: React.FC<{ t: number }> = ({ t }) => {
  const wood = tm('tabwood', floorTex(), { rough: 0.5, rep: [1, 1] });
  const book = tm('bookm', bookTex(), { rough: 0.7, noBump: true });
  const pages = tm('pages', null, { color: '#E8E0CC', rough: 0.9 });
  const tin = tm('tin', null, { color: '#8A8E96', rough: 0.3, metal: 0.85 });
  const fall = (a: number, d = 0.28) => { const u = clamp((t - a) / d); return 1 - u * u; };
  const bY = TABLE_Y + 0.02 + fall(T.buch - 0.2) * 0.6;
  const items = Array.from({ length: 11 }, (_, i) => i === 0 ? T.film - 0.15 : T.viele - 0.1 + (i - 1) * 0.11);
  return (
    <group>
      <Box p={TB(0, TABLE_Y - 0.03, 0)} s={[2.0, 0.06, 1.2]} m={wood} />
      <Plane p={TB(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('tfl', null, { color: '#120E0C', rough: 0.9 })} />
      {t >= T.buch - 0.2 && <group position={TB(-0.02, bY, 0.02)} rotation={[0, 0.08, 0]}>
        <Box p={[0, 0, 0]} s={[0.24, 0.04, 0.34]} m={pages} />
        <Plane p={[0, 0.0205, 0]} s={[0.24, 0.34]} r={[-Math.PI / 2, 0, 0]} m={book} />
      </group>}
      {/* Filmdosen: erst eine, dann der Stapel */}
      {items.map((a, i) => t < a ? null : (
        <group key={'can' + i} position={TB(0.24 + (rnd(i) - 0.5) * 0.03, TABLE_Y + 0.065 + i * 0.03 + fall(a, 0.18) * 0.5, -0.02 + (rnd(i + 3) - 0.5) * 0.03)} rotation={[0, rnd(i + 5) * 0.6, 0]}>
          <mesh material={tin} castShadow><cylinderGeometry args={[0.11, 0.11, 0.026, 32]} /></mesh>
          <mesh position={[0, 0.0135, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tm('canl' + i, canLabel(i), { rough: 0.7, noBump: true })}><planeGeometry args={[0.17, 0.042]} /></mesh>
        </group>
      ))}
      <Motes t={t} c={TB(0, 1.1, 0)} r={[0.6, 0.3, 0.4]} n={14} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};

// ---------------------------------------------------------------- die Kanzlei (11–14)
const Flasche: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => {
  const glass = tm('wineglass', null, { color: '#1E3A24', rough: 0.15, metal: 0.2, env: 2 });
  const label = tm('winelabelm', labelTex(), { rough: 0.8, noBump: true });
  return (
    <group position={p} rotation={r ?? [0, 0, 0]} scale={s}>
      <mesh position={[0, 0.11, 0]} material={glass} castShadow><cylinderGeometry args={[0.038, 0.038, 0.22, 20]} /></mesh>
      <mesh position={[0, 0.245, 0]} material={glass}><cylinderGeometry args={[0.014, 0.036, 0.06, 16]} /></mesh>
      <mesh position={[0, 0.3, 0]} material={glass}><cylinderGeometry args={[0.013, 0.014, 0.07, 12]} /></mesh>
      <mesh position={[0, 0.1, 0]} material={label}><cylinderGeometry args={[0.0385, 0.0385, 0.08, 20, 1, true]} /></mesh>
    </group>
  );
};
const BOTTLES: [number, number][] = [[-0.25, -0.12], [-0.42, -0.3], [-0.1, -0.45], [0.42, -0.1], [0.55, -0.42], [-0.55, 0.0], [0.3, 0.12], [-0.35, 0.18], [0.65, 0.05], [-0.7, -0.35], [0.05, 0.22], [0.48, -0.62], [-0.2, -0.65], [0.75, -0.25]];
const Kanzlei: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const panel = tm('panel', null, { color: '#3A2418', rough: 0.6 });
  const shelf = tm('shelfm', shelfTex(), { rough: 0.8, bump: 1 });
  const desk = tm('deskw', null, { color: '#4A2C1A', rough: 0.45 });
  const blotter = tm('blot', null, { color: '#1E3A2A', rough: 0.9 });
  const brass = tm('brassL', null, { color: '#B8903A', rough: 0.35, metal: 0.9 });
  const shade = tm('shade', null, { color: '#1E5A3A', rough: 0.25, metal: 0.1, emissive: '#3AA060', emi: 0.3 });
  const base = tm('mbase', null, { color: '#1E2A1A', rough: 0.9 });
  const dioramaM = useMemo(() => new THREE.MeshBasicMaterial({ map: dioramaTex(), toneMapped: false, color: '#B8C0D8' }), []);
  // in 13 kippt eine Flasche auf „Wein“ und rollt
  const tip = n === 13 ? smooth(clamp((t - (T.wein - 0.15)) / 0.3)) : n > 13 ? 1 : 0;
  const roll = n >= 13 ? Math.max(0, t - T.wein) : 0;
  const showBottles = n >= 12;
  const extra = n >= 13;   // in 13 und 14 stehen noch mehr Flaschen
  return (
    <group>
      <Plane p={O(0, 0, 0)} s={[8, 8]} r={[-Math.PI / 2, 0, 0]} m={tm('kfl', null, { color: '#2A1A12', rough: 0.7 })} />
      <Box p={O(0, 1.6, -1.6)} s={[6, 3.2, 0.1]} m={panel} />
      <Plane p={O(0, 1.65, -1.54)} s={[3.0, 2.2]} m={shelf} />
      <Box p={O(0, DESK_Y - 0.03, -0.25)} s={[1.9, 0.06, 1.0]} m={desk} />
      <Box p={O(0, (DESK_Y - 0.06) / 2, -0.3)} s={[1.7, DESK_Y - 0.06, 0.8]} m={desk} />
      <Plane p={O(-0.35, DESK_Y + 0.002, 0.0)} s={[0.6, 0.4]} r={[-Math.PI / 2, 0, 0]} m={blotter} />
      <group position={O(-0.75, DESK_Y, -0.55)}>
        <mesh position={[0, 0.02, 0]} material={brass} castShadow><cylinderGeometry args={[0.08, 0.09, 0.04, 24]} /></mesh>
        <Box p={[0, 0.2, 0]} s={[0.02, 0.36, 0.02]} m={brass} />
        <mesh position={[0.06, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={shade}><cylinderGeometry args={[0.07, 0.07, 0.3, 24, 1, false, 0, Math.PI]} /></mesh>
        <Glow p={[0.06, 0.36, 0]} s={0.6} col="#FFD8A0" o={0.6} />
      </group>
      {/* das Hausmodell auf einer Grundplatte */}
      <Box p={[MODEL[0], DESK_Y + 0.006, MODEL[2] - 4 * MODEL_S]} s={[0.36, 0.012, 0.36]} m={base} />
      <group position={[MODEL[0], DESK_Y + 0.012, MODEL[2] - HZ * MODEL_S]} scale={MODEL_S}>
        <House t={t} n={n} model />
        {Array.from({ length: 4 }, (_, i) => <Tree key={'mt' + i} p={[i < 2 ? -6 - i * 1.5 : 6 + (i - 2) * 1.5, 0, -9 - (i % 2) * 3]} h={6 + i % 3} bare seed={i} />)}
      </group>
      {/* Diorama: gemalter Nachthimmel hinter dem Modell, Watteschnee */}
      <Plane p={[MODEL[0], DESK_Y + 0.2, MODEL[2] - 0.42]} s={[0.62, 0.4]} m={dioramaM} />
      <Plane p={[MODEL[0], DESK_Y + 0.0135, MODEL[2] - 0.1]} s={[0.36, 0.36]} r={[-Math.PI / 2, 0, 0]} m={tm('mlawn', grassTex(true, false), { rough: 0.95, bump: 0.5 })} />
      {/* Flaschen */}
      {showBottles && BOTTLES.slice(0, extra ? BOTTLES.length : 5).map(([x, z], i) => {
        if (i === 0 && tip > 0) return <Flasche key={'b' + i} p={O(x + 0.03 * tip - roll * 0.12, DESK_Y + 0.038 * tip, -0.25 + z + roll * 0.05)} r={[0, 0.3, Math.PI / 2 * tip]} />;
        return <Flasche key={'b' + i} p={O(x, DESK_Y, -0.25 + z)} r={[0, rnd(i) * 3, 0]} />;
      })}
      {n === 12 && <Flasche p={O(-0.45, DESK_Y, -0.5)} />}
      <Motes t={t} c={O(0, 1.2, -0.4)} r={[1.0, 0.5, 0.6]} n={20} col="#FFD8A0" o={0.25} s={0.006} />
    </group>
  );
};

// ---------------------------------------------------------------- Lichter: höchstens 3 Punktlichter pro Einstellung
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (n === 15) return [{ pos: [0, 0.45, 1.7], col: '#FFB050', i: 0.8 * flick(t, 2) }];
  if (tod === 'nacht' || tod === 'daemmer') {
    const out: { pos: V3; col: string; i: number }[] = [{ pos: [-3.85, 4.1, 5.6], col: '#FFD8A0', i: 10 }];
    const any = WIN.some((_, i) => winLit(t, i, n, false) > 0.5);
    if (any) out.push({ pos: [0, 4.5, HZ + 2.2], col: WARM, i: n === 2 ? 14 * (WIN.filter((_, i) => winLit(t, i, n, false) > 0.5).length / 6) : 9 });
    if (n === 8) out.push({ pos: [0, 1.4, HZ + 1.2], col: WARM, i: 5 });
    return out;
  }
  if (tod === 'innen') return [{ pos: n === 5 ? R(0.6, 1.6, 0.4) : R(-1.5, 1.55, 0.6), col: '#FFB060', i: n === 5 ? 1.8 : 2.4 }, { pos: R(0, 1.6, -2.3), col: '#7A90D0', i: n === 6 ? 0.9 : 1.2 }];
  if (tod === 'tisch') return [{ pos: TB(0.3, 1.5, -0.2), col: '#FFD0A0', i: 2.6 }];
  if (tod === 'kanzlei') return [{ pos: O(-0.69, DESK_Y + 0.33, -0.55), col: '#FFD0A0', i: n === 14 ? 2.2 : 2.6 }, ];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void DOOR; void O;
  return (
    <group>
      {(tod === 'nacht' || tod === 'daemmer' || tod === 'tag' || tod === 'kerzen') && <Aussen t={t} n={n} />}
      {tod === 'innen' && <Zimmer t={t} n={n} />}
      {tod === 'tisch' && <Tisch t={t} />}
      {tod === 'kanzlei' && <Kanzlei t={t} n={n} />}
    </group>
  );
};
