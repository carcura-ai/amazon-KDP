// Die Welt: Archiv (Rahmen), Berliner Straße 1906 mit Trödler, Laternen und Litfaßsäule, der Platz vor dem Rathaus Köpenick
// (Backsteingotik mit Turm) und der Kassenraum. Alles ist eine Funktion von t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, palette, sunDir, shotNo, todOf, T, cutOf, clamp, smooth, rnd, STREET_W, TROEDEL_Z, LITFASS, LANTERNS, RATHAUS_Z, TURM_X, TURM_H, ARCHIV, DESK_Y, AKTE, LAMPE, KASSE, TRESOR, ZAHLTISCH } from './cues';
import { Actor } from './cast';
import { skyMaterial } from './nature';
import { ct, glowTex } from './tex2';
import { tm, gm } from './tex3';
import { SunGlow, Motes, Beam } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const FRAK = 'Georgia, "Times New Roman", serif';
// ---------------------------------------------------------------- Texturen
const cobbleTex = () => ct('cobble', 1024, 1024, (g, r) => {
  g.fillStyle = '#3A3634'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 32) for (let x = (y / 32) % 2 ? -16 : 0; x < 1024; x += 32) {
    const v = 70 + r() * 40; g.fillStyle = `rgb(${v + 6},${v},${v - 4})`; g.beginPath(); g.ellipse(x + 16, y + 16, 14, 13, r(), 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,220,0.12)'; g.beginPath(); g.ellipse(x + 12, y + 11, 7, 4, 0, 0, 7); g.fill();
  }
}, { repeat: [1, 1] });
const flagTex = () => ct('flag', 512, 512, (g, r) => {
  g.fillStyle = '#7C766E'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) { const v = 120 + r() * 30; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x + 3, y + 3, 122, 122); }
}, { repeat: [1, 1] });
const PLASTER = ['#C9B48E', '#B8A88E', '#C7A47E', '#A8A296', '#BFA684', '#B09A82'];
const facadeTex = (k: number, shop: boolean) => ct('fac' + k + shop, 512, 1024, (g, r) => {
  g.fillStyle = PLASTER[k % PLASTER.length]; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = r() * 1024, rr = 30 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(60,40,30,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 230; y < 1024; y += 200) g.fillRect(0, y, 512, 10);   // Gesimse
  g.fillStyle = 'rgba(255,250,235,0.25)'; for (let y = 226; y < 1024; y += 200) g.fillRect(0, y, 512, 4);
  for (let fl = 0; fl < 4; fl++) for (let c = 0; c < 3; c++) {     // Fenster mit Stuckgiebel
    const x = 60 + c * 150, y = 60 + fl * 200;
    g.fillStyle = 'rgba(255,250,235,0.35)'; g.fillRect(x - 10, y - 22, 112, 14);
    g.fillStyle = '#2A2630'; g.fillRect(x, y, 92, 140);
    g.strokeStyle = '#E8E0D0'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 46, y); g.lineTo(x + 46, y + 140); g.moveTo(x, y + 50); g.lineTo(x + 92, y + 50); g.stroke();
  }
  g.fillStyle = shop ? '#2A2028' : '#5A4A40'; g.fillRect(0, 860, 512, 164);   // Sockel
}, { repeat: [1, 1] });
const brickTex = () => ct('brick', 1024, 1024, (g, r) => {
  g.fillStyle = '#C9B9A0'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 1024; x += 32) { const v = r(); g.fillStyle = `rgb(${150 + v * 40},${58 + v * 20},${44 + v * 14})`; g.fillRect(x + 1, y + 1, 30, 14); }
}, { repeat: [1, 1] });
// die Rathausfassade: rote Backsteingotik, Spitzbogenfenster, weiße Putzblenden, Portal in der Mitte
const rathausTex = () => ct('rathaus', 2048, 1024, (g, r) => {
  g.fillStyle = '#A8483A'; g.fillRect(0, 0, 2048, 1024);
  for (let y = 0; y < 1024; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < 2048; x += 16) { const v = r(); g.fillStyle = `rgba(${120 + v * 70},${40 + v * 26},${30 + v * 20},0.6)`; g.fillRect(x, y, 15, 7); }
  for (let y of [330, 640]) { g.fillStyle = '#7A2E26'; g.fillRect(0, y, 2048, 22); g.fillStyle = 'rgba(255,240,220,0.3)'; g.fillRect(0, y, 2048, 4); }   // Friese
  const arch = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * 0.5); g.quadraticCurveTo(x, y, x + w / 2, y - w * 0.25); g.quadraticCurveTo(x + w, y, x + w, y + w * 0.5); g.lineTo(x + w, y + h); g.fill(); };
  for (let fl = 0; fl < 3; fl++) for (let c = 0; c < 14; c++) {
    const x = 60 + c * 140, y = 90 + fl * 310;
    if (fl === 2 && c >= 6 && c <= 7) continue;
    arch(x - 10, y - 10, 100, 230, '#E8DCC8');
    arch(x, y, 80, 210, '#2C2834');
    g.strokeStyle = '#D8CCB8'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 40, y); g.lineTo(x + 40, y + 210); g.moveTo(x, y + 90); g.lineTo(x + 80, y + 90); g.stroke();
  }
  arch(920, 640, 208, 384, '#E8DCC8'); arch(940, 668, 168, 356, '#1E1A22');   // Portal
  g.fillStyle = '#3A2A20'; g.fillRect(950, 770, 148, 254);
  g.fillStyle = '#E8DCC8'; g.font = `700 46px ${FRAK}`; g.textAlign = 'center'; g.fillText('RATHAUS', 1024, 612);
});
const windowGlowTex = () => ct('winglow', 512, 1024, (g, r) => {
  g.clearRect(0, 0, 512, 1024);
  for (let fl = 0; fl < 4; fl++) for (let c = 0; c < 3; c++) {
    if (r() > 0.45) continue; const x = 60 + c * 150, y = 60 + fl * 200;
    const gr = g.createLinearGradient(0, y, 0, y + 140); gr.addColorStop(0, '#FFB868'); gr.addColorStop(1, '#E07A30');
    g.fillStyle = gr; g.fillRect(x + 3, y + 3, 86, 134); g.fillStyle = 'rgba(40,20,10,0.6)'; g.fillRect(x + 43, y, 6, 140); g.fillRect(x, y + 47, 92, 6);
  }
});
// das Schaufenster des Trödlers: warmes Licht, eine Hauptmannsuniform auf der Puppe, Mützen, Stiefel, Säbel
const troedelTex = () => ct('troedel', 1024, 768, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, '#E8A860'); gr.addColorStop(1, '#8A4A24'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 768);
  g.fillStyle = '#5A3420'; g.fillRect(0, 640, 1024, 128);
  // Puppe mit Uniform (Preußischblau, roter Kragen, Messingknöpfe, Silberschärpe)
  const cx = 520; g.fillStyle = '#3A2A20'; g.fillRect(cx - 8, 540, 16, 110); g.fillRect(cx - 60, 640, 120, 14);
  g.fillStyle = '#22304E'; g.beginPath(); g.moveTo(cx - 110, 250); g.lineTo(cx + 110, 250); g.lineTo(cx + 96, 560); g.lineTo(cx - 96, 560); g.closePath(); g.fill();
  g.fillRect(cx - 160, 260, 56, 230); g.fillRect(cx + 104, 260, 56, 230);
  g.fillStyle = '#B8262E'; g.fillRect(cx - 52, 226, 104, 34); g.fillRect(cx - 160, 470, 56, 22); g.fillRect(cx + 104, 470, 56, 22);
  g.fillStyle = '#E8D9A0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx, 290 + i * 44, 9, 0, 7); g.fill(); }
  g.fillStyle = '#D8D8DC'; g.beginPath(); g.moveTo(cx - 100, 270); g.lineTo(cx - 80, 250); g.lineTo(cx + 110, 520); g.lineTo(cx + 90, 540); g.fill();
  g.fillStyle = '#C8C8CC'; g.fillRect(cx - 120, 246, 50, 16); g.fillRect(cx + 70, 246, 50, 16);   // Epauletten
  g.fillStyle = '#22304E'; g.fillRect(cx - 56, 150, 112, 56); g.fillStyle = '#B8262E'; g.fillRect(cx - 58, 186, 116, 20);   // Mütze
  g.fillStyle = '#111'; g.beginPath(); g.ellipse(cx, 210, 62, 12, 0, 0, Math.PI); g.fill();
  g.fillStyle = '#C8A040'; g.beginPath(); g.arc(cx, 172, 9, 0, 7); g.fill();
  // Stiefel, Säbel, Hüte daneben
  g.fillStyle = '#141216'; g.fillRect(200, 520, 54, 120); g.fillRect(262, 520, 54, 120); g.fillRect(190, 620, 74, 22); g.fillRect(252, 620, 74, 22);
  g.strokeStyle = '#C8C8CC'; g.lineWidth = 10; g.beginPath(); g.moveTo(780, 200); g.quadraticCurveTo(800, 420, 770, 640); g.stroke(); g.fillStyle = '#C8A040'; g.fillRect(760, 180, 40, 30);
  g.fillStyle = '#3A3634'; g.beginPath(); g.ellipse(860, 520, 70, 22, 0, 0, 7); g.fill(); g.beginPath(); g.arc(860, 500, 46, Math.PI, 0); g.fill();
  // Preisschild
  g.save(); g.translate(660, 470); g.rotate(-0.12); g.fillStyle = '#F1EBDC'; g.fillRect(-60, -30, 120, 60); g.fillStyle = '#2A1E14'; g.font = `700 30px ${FONT}`; g.textAlign = 'center'; g.fillText('billig', 0, 12); g.restore();
  // Spiegelung im Glas
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(220, 0); g.lineTo(0, 400); g.fill();
  g.strokeStyle = '#2A1E14'; g.lineWidth = 18; g.strokeRect(0, 0, 1024, 768); g.beginPath(); g.moveTo(512, 0); g.lineTo(512, 120); g.stroke();
});
const signTex = (key: string, txt: string, w = 1024, h = 192, bg = '#1E2A22', col = '#E8D9A0', size = 96) => ct('sign_' + key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = col; g.font = `700 ${size}px ${FRAK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
});
// die Litfaßsäule: Plakate und die Schlagzeilen des Spotts
const litfassTex = () => ct('litfass', 2048, 1024, (g, r) => {
  g.fillStyle = '#D8CCB0'; g.fillRect(0, 0, 2048, 1024);
  const poster = (x: number, y: number, w: number, h: number, bg: string, lines: [string, number, string][]) => {
    g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, y + h - 8, w, 8);
    let yy = y + 30; for (const [t, s, c] of lines) { g.fillStyle = c; g.font = `800 ${s}px ${FRAK}`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(t, x + w / 2, yy); yy += s * 1.25; }
  };
  poster(40, 60, 640, 880, '#F1E6C8', [['DER', 70, '#2A1E14'], ['HAUPTMANN', 104, '#9A1E22'], ['VON', 70, '#2A1E14'], ['KÖPENICK', 120, '#9A1E22'], ['Ein Schuster narrt', 56, '#2A1E14'], ['die Armee', 56, '#2A1E14']]);
  poster(720, 60, 600, 420, '#22304E', [['GANZ BERLIN', 80, '#F1E6C8'], ['LACHT', 120, '#E8C060']]);
  poster(720, 520, 600, 420, '#E8D9A0', [['Extrablatt', 70, '#2A1E14'], ['Rathaus besetzt', 64, '#9A1E22'], ['Kasse weg', 64, '#9A1E22']]);
  poster(1360, 60, 640, 880, '#B8322C', [['Europa', 100, '#F1E6C8'], ['spottet', 100, '#F1E6C8'], ['über', 70, '#F1E6C8'], ['Preußen', 110, '#E8C060']]);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(60,40,20,${r() * 0.08})`; g.fillRect(r() * 2048, r() * 1024, 2 + r() * 30, 2 + r() * 6); }
});
const paperTex = (key: string, draw: (g: CanvasRenderingContext2D) => void) => ct('paper_' + key, 768, 1024, (g, r) => {
  g.fillStyle = '#EDE3CC'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 60; i++) { const x = r() * 768, y = r() * 1024, rr = 20 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,110,60,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.fillStyle = '#2A1E14'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; draw(g);
});
// das Blatt in der Akte: Steckbrief-Zeichnung der Uniform
const akteBlatt = () => paperTex('akte', (g) => {
  g.font = `700 54px ${FRAK}`; g.fillText('Akte 01', 60, 110); g.font = `400 34px ${FRAK}`; g.fillText('Köpenick, 16. Oktober 1906', 60, 165);
  g.fillRect(60, 190, 648, 4);
  g.strokeStyle = '#2A1E14'; g.lineWidth = 6; const cx = 384;
  g.strokeRect(cx - 60, 290, 120, 50); g.beginPath(); g.ellipse(cx, 345, 80, 14, 0, 0, Math.PI); g.stroke();   // Mütze
  g.beginPath(); g.moveTo(cx - 130, 400); g.lineTo(cx + 130, 400); g.lineTo(cx + 115, 780); g.lineTo(cx - 115, 780); g.closePath(); g.stroke();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx, 440 + i * 56, 8, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(cx - 130, 410); g.lineTo(cx - 190, 700); g.moveTo(cx + 130, 410); g.lineTo(cx + 190, 700); g.stroke();
  g.fillStyle = '#9A1E22'; g.fillRect(cx - 58, 372, 116, 28);
  g.fillStyle = '#2A1E14'; g.font = `italic 400 30px ${FRAK}`; g.fillText('Uniform: echt', 80, 880); g.fillText('Hauptmann: ?', 80, 930);
  g.save(); g.translate(560, 900); g.rotate(-0.2); g.strokeStyle = 'rgba(154,30,34,0.85)'; g.lineWidth = 7; g.strokeRect(-110, -46, 220, 92); g.fillStyle = 'rgba(154,30,34,0.85)'; g.font = `800 44px ${FONT}`; g.textAlign = 'center'; g.fillText('GEHEIM', 0, 16); g.restore();
});
const deckelTex = () => ct('deckel', 768, 1024, (g, r) => {
  g.fillStyle = '#B89A6A'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.12})`; g.fillRect(r() * 768, r() * 1024, 2, 2); }
  g.fillStyle = '#F1EBDC'; g.fillRect(180, 300, 408, 250); g.strokeStyle = '#2A1E14'; g.lineWidth = 4; g.strokeRect(180, 300, 408, 250);
  g.fillStyle = '#2A1E14'; g.font = `700 64px ${FRAK}`; g.textAlign = 'center'; g.fillText('AKTE 01', 384, 400); g.font = `400 40px ${FRAK}`; g.fillText('Der Hauptmann', 384, 460); g.fillText('von Köpenick', 384, 510);
  g.fillStyle = '#B8322C'; g.fillRect(0, 700, 768, 26);   // rotes Band = Markenfarbe des Archivars
});
const quittungTex = () => paperTex('quittung', (g) => {
  g.font = `700 70px ${FRAK}`; g.textAlign = 'center'; g.fillText('Quittung', 384, 150); g.textAlign = 'left';
  g.font = `400 40px ${FRAK}`; g.fillText('Aus der Stadtkasse', 80, 280); g.fillText('Köpenick erhalten:', 80, 340);
  g.font = `700 56px ${FRAK}`; g.fillText('4002 Mark 37 Pf.', 80, 450);
  g.font = `400 36px ${FRAK}`; g.fillText('Köpenick, 16.10.1906', 80, 560);
  g.strokeStyle = '#1A1430'; g.lineWidth = 5; g.beginPath(); g.moveTo(80, 760); for (let x = 0; x < 420; x += 10) g.lineTo(80 + x, 740 + Math.sin(x * 0.12) * 30 * Math.cos(x * 0.03)); g.stroke();
  g.fillRect(80, 800, 520, 3);
});
const shelfTex = () => ct('shelf', 1024, 512, (g, r) => {
  g.fillStyle = '#2A1E16'; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 4; row++) { let x = 10; while (x < 1000) { const w = 50 + r() * 40, h = 90 + r() * 18, v = r(); g.fillStyle = `rgb(${120 + v * 60},${90 + v * 40},${60 + v * 30})`; g.fillRect(x, row * 128 + 128 - 10 - h, w - 6, h);
    g.fillStyle = '#F1EBDC'; g.fillRect(x + 10, row * 128 + 128 - 10 - h + 20, w - 26, 22); x += w; }
    g.fillStyle = '#4A3424'; g.fillRect(0, row * 128 + 118, 1024, 10); }
}, { repeat: [1, 1] });
const banknoteTex = () => ct('note', 256, 128, (g) => {
  g.fillStyle = '#C8C0A0'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#5A6A4A'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = '#3A4A2A'; g.font = `700 44px ${FRAK}`; g.textAlign = 'center'; g.fillText('100', 128, 60); g.font = `400 22px ${FRAK}`; g.fillText('MARK', 128, 96);
});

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
const basic = (key: string, tex: THREE.Texture, o: { transparent?: boolean; color?: string } = {}) => useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, color: o.color ?? '#ffffff', toneMapped: false }), [key]);

const Lantern: React.FC<{ p: V3; on: number }> = ({ p, on }) => {
  const iron = tm('iron2', null, { color: '#1E2420', rough: 0.5, metal: 0.6 });
  const pane = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFD08A', toneMapped: false }), []);
  return (
    <group position={p}>
      <Box p={[0, 1.6, 0]} s={[0.12, 3.2, 0.12]} m={iron} />
      <Box p={[0, 0.15, 0]} s={[0.3, 0.3, 0.3]} m={iron} />
      <Box p={[0, 3.45, 0]} s={[0.36, 0.44, 0.36]} m={pane} cast={false} />
      <mesh position={[0, 3.78, 0]} material={iron} castShadow><coneGeometry args={[0.32, 0.26, 4]} /></mesh>
      <Glow p={[0, 3.45, 0]} s={2.2} col="#FFB060" o={0.55 * on} />
    </group>
  );
};

const Street: React.FC<{ win: number }> = ({ win }) => {
  const cob = tm('cobble', cobbleTex(), { rep: [40, 80], rough: 0.75, bump: 1.4 });
  const flag = tm('flag', flagTex(), { rep: [2, 40], rough: 0.85 });
  const curb = tm('curb', null, { color: '#8A8478', rough: 0.9 });
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ map: windowGlowTex(), transparent: true, toneMapped: false, depthWrite: false }), []);
  glow.opacity = clamp(win / 2);
  const houses: { z: number; w: number; h: number; side: 1 | -1; k: number }[] = [];
  for (const side of [1, -1] as const) { let z = 26; let k = side > 0 ? 0 : 3; while (z > -44) { const w = 8 + rnd(z * side) * 4; houses.push({ z: z - w / 2, w, h: 15 + rnd(z * 3 + side) * 4, side, k: k++ }); z -= w; } }
  return (
    <group>
      <Plane p={[0, 0, -40]} s={[140, 200]} r={[-Math.PI / 2, 0, 0]} m={cob} />
      {[1, -1].map((sd) => <group key={sd}>
        <Box p={[sd * 6, 0.07, -9]} s={[3, 0.14, 70]} m={flag} cast={false} />
        <Box p={[sd * 4.5, 0.08, -9]} s={[0.2, 0.16, 70]} m={curb} cast={false} />
      </group>)}
      {houses.map((h, i) => {
        const mat = tm('fac' + h.k + (h.side > 0 && Math.abs(h.z - TROEDEL_Z) < h.w / 2), facadeTex(h.k, h.side > 0 && Math.abs(h.z - TROEDEL_Z) < h.w / 2), { rep: [1, 1], rough: 0.9, bump: 0.6 });
        const x = h.side * (STREET_W + 3);
        return <group key={i}>
          <Box p={[x, h.h / 2, h.z]} s={[6, h.h, h.w - 0.05]} m={tm('wall' + h.k, null, { color: PLASTER[h.k % PLASTER.length], rough: 0.95 })} />
          <Plane p={[h.side * (STREET_W + 0.01) * 1, h.h / 2, h.z]} s={[h.w - 0.05, h.h]} r={[0, -h.side * Math.PI / 2, 0]} m={mat} />
          <Plane p={[h.side * (STREET_W - 0.01), h.h / 2, h.z]} s={[h.w - 0.05, h.h]} r={[0, -h.side * Math.PI / 2, 0]} m={glow} ro={1} />
          <Box p={[x, h.h + 0.4, h.z]} s={[6.4, 0.8, h.w]} m={tm('roofline', null, { color: '#5A4A44', rough: 0.9 })} />
        </group>;
      })}
    </group>
  );
};

const Troedel: React.FC = () => {
  const win = basic('troedel', troedelTex());
  const sign = tm('troedsign', signTex('troedel', 'Trödler · Altkleider'), { rough: 0.6 });
  const wood = tm('shopwood', null, { color: '#3A2A1E', rough: 0.7 });
  const x = STREET_W - 0.03;
  return (
    <group>
      <Plane p={[x, 1.55, TROEDEL_Z]} s={[3.4, 2.4]} r={[0, -Math.PI / 2, 0]} m={win} />
      <Box p={[x + 0.02, 0.2, TROEDEL_Z]} s={[0.12, 0.4, 3.8]} m={wood} />
      <Box p={[x - 0.06, 3.15, TROEDEL_Z]} s={[0.1, 0.6, 4.2]} m={sign} r={[0, 0, 0]} />
      <Glow p={[x - 0.4, 1.6, TROEDEL_Z]} s={4.5} col="#FFA050" o={0.25} />
    </group>
  );
};
// das Schild liegt auf einer Box: die Textur sitzt auf ±x-Seiten; die Box ist gedreht, damit sie zur Straße zeigt

const Litfass: React.FC = () => {
  const mat = tm('litfass', litfassTex(), { rough: 0.85, bump: 0.4 });
  const cap = tm('litcap', null, { color: '#24382C', rough: 0.5, metal: 0.4 });
  return (
    <group position={LITFASS}>
      <mesh position={[0, 1.7, 0]} material={mat} castShadow receiveShadow rotation={[0, 2.2, 0]}><cylinderGeometry args={[0.62, 0.62, 3.0, 40, 1, true]} /></mesh>
      <mesh position={[0, 0.12, 0]} material={cap} castShadow><cylinderGeometry args={[0.7, 0.72, 0.24, 40]} /></mesh>
      <mesh position={[0, 3.3, 0]} material={cap} castShadow><cylinderGeometry args={[0.72, 0.66, 0.22, 40]} /></mesh>
      <mesh position={[0, 3.55, 0]} material={cap} castShadow><sphereGeometry args={[0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

const Rathaus: React.FC = () => {
  const fac = tm('rathausF', rathausTex(), { rough: 0.85, bump: 1.0 });
  const brick = tm('brick', brickTex(), { rep: [6, 10], rough: 0.9, bump: 1.2 });
  const roof = tm('roof', null, { color: '#4A4A52', rough: 0.6, metal: 0.2 });
  const stone = tm('trim', null, { color: '#D8CCB8', rough: 0.9 });
  const clock = basic('clock', ct('clock', 256, 256, (g) => { g.fillStyle = '#F1EBDC'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#1E1A22'; g.lineWidth = 8; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#1E1A22'; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); }
    g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 40, 128 + 30); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); }));
  const z = RATHAUS_Z, W = 30, H = 16;
  return (
    <group>
      <Box p={[0, H / 2, z - 6]} s={[W, H, 12]} m={brick} />
      <Plane p={[0, H / 2, z + 0.02]} s={[W, H]} m={fac} />
      {/* Treppengiebel über der Mitte und den Seiten */}
      {[-10, 0, 10].map((gx) => [0, 1, 2, 3].map((st) => <Box key={gx + '_' + st} p={[gx, H + 0.9 + st * 1.6, z - 0.3]} s={[6 - st * 1.5, 1.6, 0.8]} m={brick} />))}
      {[-10, 0, 10].map((gx) => <Box key={'t' + gx} p={[gx, H + 7.4, z - 0.3]} s={[0.5, 1.4, 0.5]} m={stone} />)}
      <mesh position={[0, H + 3, z - 6]} rotation={[0, Math.PI / 4, 0]} material={roof} castShadow><coneGeometry args={[21.5, 6, 4]} /></mesh>
      {/* der Turm */}
      <Box p={[TURM_X, 16, z + 0.6]} s={[5, 32, 5]} m={brick} />
      <Box p={[TURM_X, 32.2, z + 0.6]} s={[5.6, 0.5, 5.6]} m={stone} />
      <Plane p={[TURM_X, 27, z + 3.12]} s={[2.4, 2.4]} m={clock} />
      <mesh position={[TURM_X, 32.4 + (TURM_H - 32.4) / 2, z + 0.6]} rotation={[0, Math.PI / 4, 0]} material={roof} castShadow><coneGeometry args={[3.7, TURM_H - 32.4, 4]} /></mesh>
      {/* Stufen vor dem Portal */}
      {[0, 1, 2].map((s) => <Box key={'st' + s} p={[0, 0.08 + s * 0.16, z + 1.6 - s * 0.4]} s={[6 - s * 0.6, 0.16, 1.2]} m={stone} cast={false} />)}
      {/* Nachbarhäuser am Platz */}
      {[-1, 1].map((sd) => <Box key={'nb' + sd} p={[sd * 24, 7, z + 4]} s={[16, 14, 10]} m={tm('nb' + sd, facadeTex(sd > 0 ? 1 : 4, false), { rough: 0.9 })} />)}
    </group>
  );
};

// ---------------------------------------------------------------- das Archiv
const akteOpen = (t: number) => {
  const n = shotNo(t);
  if (n === 1) return smooth(clamp((t - 0.35) / 0.55));
  if (n === 19) return 1 - smooth(clamp((t - T.echt) / 0.4));
  return 1;
};
const Archiv: React.FC<{ t: number }> = ({ t }) => {
  const wood = tm('desk', null, { color: '#4A3020', rough: 0.55 });
  const floor = tm('afloor', null, { color: '#3A2A20', rough: 0.8 });
  const wall = tm('awall', null, { color: '#3C3440', rough: 0.95 });
  const shelf = tm('shelf', shelfTex(), { rough: 0.85 });
  const blatt = tm('akteBlatt', akteBlatt(), { rough: 0.9, bump: 0.3 });
  const deckel = tm('deckel', deckelTex(), { rough: 0.9, bump: 0.5 });
  const brass = tm('brassL', null, { color: '#B8903A', rough: 0.35, metal: 0.9 });
  const shade = tm('shade', null, { color: '#1E5A3A', rough: 0.25, metal: 0.1, emissive: '#3AA060', emi: 0.25 });
  const [ax, , az] = ARCHIV; const u = akteOpen(t);
  return (
    <group>
      <Plane p={[ax, 0, az]} s={[12, 12]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={[ax, 2, az - 2.2]} s={[10, 4, 0.2]} m={wall} />
      <Plane p={[ax, 1.6, az - 2.08]} s={[6, 3.2]} m={shelf} />
      <Box p={[ax - 3.2, 2, az]} s={[0.2, 4, 8]} m={wall} /><Box p={[ax + 3.2, 2, az]} s={[0.2, 4, 8]} m={wall} />
      <Box p={[ax, DESK_Y - 0.03, az]} s={[1.6, 0.06, 0.85]} m={wood} />
      <Box p={[ax, (DESK_Y - 0.06) / 2, az + 0.05]} s={[1.4, DESK_Y - 0.06, 0.7]} m={wood} />
      {/* die Akte: Rückseite mit Blatt, Deckel klappt über die linke Kante */}
      <group position={AKTE}>
        <Box p={[0, 0, 0]} s={[0.44, 0.012, 0.31]} m={deckel} cast={false} />
        <Plane p={[0, 0.008, 0]} s={[0.21, 0.29]} r={[-Math.PI / 2, 0, 0]} m={blatt} />
        <group position={[-0.22 + 0.22, 0.01, 0]}>
          <group position={[-0.0, 0, 0]} rotation={[0, 0, Math.PI * u]}>
            <Plane p={[0.11 - 0.0, 0.004, 0]} s={[0.22, 0.30]} r={[-Math.PI / 2, 0, 0]} m={deckel} />
          </group>
        </group>
      </group>
      {/* grüne Bankerlampe: das eine sichtbare warme Licht */}
      <group position={[LAMPE[0], DESK_Y, LAMPE[2]]}>
        <mesh position={[0, 0.02, 0]} material={brass} castShadow><cylinderGeometry args={[0.08, 0.09, 0.04, 24]} /></mesh>
        <Box p={[0, 0.2, 0]} s={[0.02, 0.36, 0.02]} m={brass} />
        <mesh position={[-0.06, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={shade} castShadow><cylinderGeometry args={[0.07, 0.07, 0.3, 24, 1, false, 0, Math.PI]} /></mesh>
        <Glow p={[-0.06, 0.36, 0]} s={0.6} col="#FFD8A0" o={0.6} />
      </group>
      <Motes t={t} c={[ax, 1.3, az]} r={[1.2, 0.6, 0.8]} n={40} col="#FFD8A0" o={0.5} s={0.01} />
    </group>
  );
};
// die Akte liegt mit dem Rücken links: der Deckel dreht um die linke Kante (x = -0.22) von flach-rechts (zu) nach flach-links (offen)

// ---------------------------------------------------------------- der Kassenraum
const Kasse: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const [kx, , kz] = KASSE;
  const floor = tm('kfloor', null, { color: '#5A3A26', rough: 0.6 });
  const wall = tm('kwall', null, { color: '#5A6A5A', rough: 0.95 });
  const wains = tm('kwains', null, { color: '#3A2A1E', rough: 0.6 });
  const steel = tm('safe', null, { color: '#24342C', rough: 0.35, metal: 0.7 });
  const gold = tm('safegold', null, { color: '#C8A040', rough: 0.3, metal: 0.9 });
  const inside = tm('safein', null, { color: '#14181A', rough: 0.8 });
  const note = tm('note', banknoteTex(), { rough: 0.9 });
  const quitt = tm('quitt', quittungTex(), { rough: 0.9, bump: 0.2 });
  const sky = useMemo(() => new THREE.MeshBasicMaterial({ color: '#F2B884', toneMapped: false }), []);
  const doorA = n >= 14 ? -1.9 : 0;   // Scharnier links: die Tür schwingt nach vorn-links auf, Voigt steht rechts
  return (
    <group>
      <Plane p={[kx, 0, kz]} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={[kx, 2, kz - 2.9]} s={[8, 4, 0.2]} m={wall} />
      <Box p={[kx, 0.55, kz - 2.78]} s={[8, 1.1, 0.06]} m={wains} />
      <Box p={[kx - 3, 2, kz]} s={[0.2, 4, 8]} m={wall} /><Box p={[kx + 3, 2, kz]} s={[0.2, 4, 8]} m={wall} />
      {/* Fenster links: tiefe Abendsonne fällt herein */}
      <Plane p={[kx - 2.88, 1.9, kz - 0.6]} s={[1.3, 1.9]} r={[0, Math.PI / 2, 0]} m={sky} />
      <Beam from={[kx - 2.8, 2.6, kz - 0.6]} to={[kx - 0.4, 0, kz - 0.9]} w={1.2} col="#FFC890" o={0.12} />
      {/* der Tresor */}
      <group position={TRESOR}>
        {/* hohler Tresor: fünf Wände, innen dunkel, damit das Geld auf den Böden sichtbar ist */}
        <Box p={[0, 0.8, -0.36]} s={[1.0, 1.6, 0.08]} m={steel} />
        <Box p={[-0.46, 0.8, 0]} s={[0.08, 1.6, 0.8]} m={steel} /><Box p={[0.46, 0.8, 0]} s={[0.08, 1.6, 0.8]} m={steel} />
        <Box p={[0, 0.04, 0]} s={[1.0, 0.08, 0.8]} m={steel} /><Box p={[0, 1.56, 0]} s={[1.0, 0.08, 0.8]} m={steel} />
        <Box p={[0, 0.8, -0.31]} s={[0.84, 1.44, 0.01]} m={inside} cast={false} />
        {[0.45, 0.85, 1.25].map((y) => <Box key={y} p={[0, y, 0.2]} s={[0.8, 0.02, 0.4]} m={steel} cast={false} />)}
        {n >= 14 && <Glow p={[0, 0.9, 0.2]} s={1.2} col="#FFD890" o={0.3} />}
        {n >= 14 && [0.5, 0.9, 1.3].map((y) => [-0.24, 0, 0.24].map((x) => <Box key={x + '_' + y} p={[x, y + 0.04, 0.25]} s={[0.2, 0.06, 0.1]} m={note} cast={false} />))}
        <group position={[-0.5, 0.8, 0.41]} rotation={[0, doorA, 0]}>
          <Box p={[0.5, 0, 0.05]} s={[1.0, 1.58, 0.1]} m={steel} />
          <mesh position={[0.5, 0.1, n >= 14 ? -0.01 : 0.11]} rotation={[Math.PI / 2, 0, 0]} material={gold}><cylinderGeometry args={[0.12, 0.12, 0.04, 24]} /></mesh>
          <Box p={[0.5, 0.55, n >= 14 ? -0.01 : 0.105]} s={[0.6, 0.12, 0.01]} m={gold} cast={false} />
        </group>
      </group>
      {/* Zahltisch mit Quittung */}
      <Box p={[ZAHLTISCH[0], 0.48, ZAHLTISCH[2] - 0.6]} s={[1.4, 0.96, 0.6]} m={wains} />
      {n === 15 && <Plane p={[ZAHLTISCH[0] - 0.05, 0.965, ZAHLTISCH[2] - 0.5]} s={[0.21, 0.29]} r={[-Math.PI / 2, 0, 0.15]} m={quitt} />}
      <Motes t={t} c={[kx - 1.2, 1.4, kz - 0.8]} r={[1.4, 0.8, 0.8]} n={30} col="#FFD0A0" o={0.45} s={0.01} />
    </group>
  );
};

// ---------------------------------------------------------------- Himmel
const Sky: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const pal = palette(t), sd = sunDir(t);
  const key = pal.zen + pal.hor + sd.map((v) => v.toFixed(2)).join();
  const mat = useMemo(() => skyMaterial({ zen: pal.zen, hor: pal.hor, sun: sd, sunCol: pal.sun, cover: pal.cover, belly: pal.belly, base: 1.1, thick: 1.0, scale: 0.9, off: [3.1, 1.7] }), [key]);
  (mat.uniforms.uOff.value as THREE.Vector2).set(3.1 + t * 0.004, 1.7);
  return <mesh position={cam} material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[2500, 32, 16]} /></mesh>;
};

// ---------------------------------------------------------------- Lichter: höchstens 3 Punktlichter pro Einstellung
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'archiv') return [{ pos: [LAMPE[0] - 0.06, LAMPE[1] - 0.08, LAMPE[2]], col: '#FFC888', i: n === 1 ? 1.1 : 3.2 }];
  if (tod === 'kasse') return [{ pos: [KASSE[0], 3.2, KASSE[2] - 0.5], col: '#FFD8A0', i: 2.2 }];
  if (n === 16) return [{ pos: [6, 3.4, -30], col: '#FFB868', i: 9 }];
  if (n === 5 || n === 6 || n === 7) return [{ pos: [STREET_W - 1.2, 1.7, TROEDEL_Z], col: '#FFA860', i: 5 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t, cam }) => {
  const n = shotNo(t), tod = todOf(n), pal = palette(t);
  const inside = tod === 'archiv' || tod === 'kasse';
  return (
    <group>
      {!inside && <Sky t={t} cam={cam} />}
      {!inside && tod === 'dusk' && <SunGlow cam={cam} dir={sunDir(t)} col={pal.sun} s={60} o={0.6} />}
      {!inside && <Street win={pal.win} />}
      {!inside && <Troedel />}
      {!inside && <Litfass />}
      {!inside && <Rathaus />}
      {!inside && LANTERNS.map((p, i) => <Lantern key={i} p={p} on={tod === 'nacht' ? 1 : 0.7} />)}
      {tod === 'archiv' && <Archiv t={t} />}
      {tod === 'kasse' && <Kasse t={t} />}
    </group>
  );
};
