// Die Welt von Akte 02: Ermittlerbüro bei Nacht mit der Pinnwand (Karte D/A/F, rote Fäden, die Silhouette), das DNA-Labor
// und das Fließband der Verpackung. Alles ist eine Funktion von t.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { NEWS, V3, shotNo, todOf, T, cutOf, clamp, smooth, lerp, rnd, BOARD_Z, BOARD_Y, BOARD_W, BOARD_H, bw, MAP, geo, CARD, POSTER, PISTOL, PINS, HEILBRONN,
  DESK, DESK_Y, LAMPE, AKTE, LAB, BENCH_Y, L, SCREEN, SWAB, FAB, F } from './cues';
import { Actor } from './cast';
import { ct, glowTex } from './tex2';
import { tm } from './tex3';
import { Motes, Beam } from './lookworld';

const FONT = '"Open Sans", Arial, sans-serif';
const TYPE = '"Courier New", Courier, monospace';
const RED = '#C0181E';
// ---------------------------------------------------------------- Texturen
const corkTex = () => ct('cork', 1024, 640, (g, r) => {
  g.fillStyle = '#9A6E42'; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = `rgba(${v > 0.5 ? '60,36,18' : '200,160,110'},${0.15 + r() * 0.25})`; g.fillRect(r() * 1024, r() * 640, 1 + r() * 3, 1 + r() * 3); }
});
// die Phantom-Silhouette: Frau im Mantel mit hochgeschlagenem Kragen, langes Haar, ein weißes Fragezeichen statt Gesicht
const drawPhantom = (g: CanvasRenderingContext2D, cx: number, top: number, s: number, col = '#0A0A0E', q = '#F1EBDC') => {
  g.fillStyle = col;
  g.beginPath(); g.moveTo(cx - 175 * s, top + 560 * s); g.quadraticCurveTo(cx - 160 * s, top + 300 * s, cx - 70 * s, top + 270 * s);
  g.lineTo(cx - 40 * s, top + 220 * s); g.lineTo(cx + 40 * s, top + 220 * s); g.lineTo(cx + 70 * s, top + 270 * s);
  g.quadraticCurveTo(cx + 160 * s, top + 300 * s, cx + 175 * s, top + 560 * s); g.closePath(); g.fill();   // Mantel
  g.beginPath(); g.moveTo(cx - 70 * s, top + 270 * s); g.lineTo(cx - 95 * s, top + 190 * s); g.lineTo(cx - 30 * s, top + 240 * s); g.fill();   // Kragen links
  g.beginPath(); g.moveTo(cx + 70 * s, top + 270 * s); g.lineTo(cx + 95 * s, top + 190 * s); g.lineTo(cx + 30 * s, top + 240 * s); g.fill();
  g.beginPath(); g.ellipse(cx, top + 120 * s, 92 * s, 118 * s, 0, 0, 7); g.fill();   // Haar
  g.beginPath(); g.moveTo(cx - 90 * s, top + 120 * s); g.quadraticCurveTo(cx - 110 * s, top + 240 * s, cx - 70 * s, top + 280 * s); g.lineTo(cx + 70 * s, top + 280 * s); g.quadraticCurveTo(cx + 110 * s, top + 240 * s, cx + 90 * s, top + 120 * s); g.fill();
  g.fillStyle = q; g.font = `900 ${150 * s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, top + 140 * s);
};
const paper = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base = '#EDE3CC') => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,110,60,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
};
const cardTex = () => ct('phantomcard', 512, 680, (g, r) => { paper(g, r, 512, 680); drawPhantom(g, 256, 70, 1); g.fillStyle = '#2A1E14'; g.font = `700 40px ${TYPE}`; g.textAlign = 'center'; g.fillText('UNBEKANNT', 256, 650); });
const posterTex = () => ct('poster', 512, 680, (g, r) => {
  paper(g, r, 512, 680, '#F2EEE2');
  g.fillStyle = '#1A1A1E'; g.font = `900 76px ${FONT}`; g.textAlign = 'center'; g.fillText('GESUCHT', 256, 90);
  drawPhantom(g, 256, 120, 0.72);
  g.font = `700 30px ${FONT}`; g.fillText('Weiblich · Identität unbekannt', 256, 560); g.font = `400 26px ${FONT}`; g.fillText('Hinweise an jede Polizeidienststelle', 256, 605);
});
const stampTex = () => ct('stamp', 512, 220, (g) => {
  g.clearRect(0, 0, 512, 220); g.strokeStyle = 'rgba(192,24,30,0.92)'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 192);
  g.fillStyle = 'rgba(192,24,30,0.92)'; g.textAlign = 'center'; g.font = `900 54px ${FONT}`; g.fillText('BELOHNUNG', 256, 92); g.font = `900 70px ${FONT}`; g.fillText('300.000 €', 256, 176);
});
// Karte Deutschland / Österreich / Frankreich, stark vereinfacht (Länge/Breite von Hand)
const DE: [number, number][] = [[6.0, 51.8], [7.0, 53.6], [8.6, 53.9], [9.9, 54.8], [11.0, 54.0], [13.0, 54.4], [14.2, 53.9], [14.6, 52.6], [14.8, 51.0], [12.1, 50.3], [13.8, 48.8], [13.0, 47.5], [10.2, 47.3], [7.6, 47.6], [8.2, 49.0], [6.4, 49.4], [6.1, 50.8]];
const AT: [number, number][] = [[9.6, 47.5], [10.2, 47.3], [13.0, 47.5], [13.4, 48.6], [15.0, 49.0], [16.9, 48.6], [17.1, 48.0], [16.5, 47.0], [16.1, 46.7], [14.5, 46.4], [12.4, 46.7], [10.5, 46.9], [9.6, 47.1]];
const FR: [number, number][] = [[2.5, 51.1], [4.2, 49.9], [6.4, 49.4], [8.2, 49.0], [7.6, 47.6], [6.9, 47.4], [6.0, 46.3], [7.0, 45.9], [6.6, 45.1], [7.0, 44.2], [7.5, 43.8], [6.0, 43.1], [4.0, 43.5], [3.0, 42.5], [-1.8, 43.4], [-1.2, 46.2], [-2.5, 47.3], [-4.7, 48.0], [-1.6, 48.7], [-1.4, 49.7], [0.2, 49.7], [1.5, 50.9]];
const MW = 1024, MH = Math.round(1024 * MAP.h / MAP.w);
const mapTex = () => ct('map', MW, MH, (g, r) => {
  paper(g, r, MW, MH, '#E4DCC4');
  const px = (lon: number, lat: number): [number, number] => [((lon + 5) / 22.5) * MW, MH - ((lat - 42) / 13.5) * MH];
  const land = (pts: [number, number][], fill: string, name: string, at: [number, number]) => {
    g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = px(lo, la); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = '#5A4A36'; g.lineWidth = 3; g.setLineDash([10, 6]); g.stroke(); g.setLineDash([]);
    const [x, y] = px(at[0], at[1]); g.fillStyle = 'rgba(60,44,30,0.55)'; g.font = `700 30px ${TYPE}`; g.textAlign = 'center'; g.fillText(name, x, y);
  };
  land(FR, '#D8CDB0', 'FRANKREICH', [2.0, 46.8]); land(DE, '#CEC2A2', 'DEUTSCHLAND', [10.5, 52.0]); land(AT, '#D4C8AA', 'ÖSTERREICH', [14.2, 47.25]);
  g.strokeStyle = 'rgba(90,74,54,0.15)'; g.lineWidth = 1; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(i * MW / 9, 0); g.lineTo(i * MW / 9, MH); g.stroke(); g.beginPath(); g.moveTo(0, i * MH / 9); g.lineTo(MW, i * MH / 9); g.stroke(); }
});
const noteTex = (key: string, lines: string[], bg = '#F4E88A') => ct('note_' + key, 256, 200, (g, r) => {
  paper(g, r, 256, 200, bg); g.fillStyle = '#2A1E14'; g.font = `700 34px ${TYPE}`; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, 128, 70 + i * 48));
});
const pistolTex = () => ct('pistolphoto', 320, 250, (g, r) => {
  g.fillStyle = '#F4F2EC'; g.fillRect(0, 0, 320, 250); g.fillStyle = '#5A6068'; g.fillRect(14, 14, 292, 176);
  const gr = g.createLinearGradient(0, 14, 0, 190); gr.addColorStop(0, '#7A8088'); gr.addColorStop(1, '#3A3E46'); g.fillStyle = gr; g.fillRect(14, 14, 292, 176);
  // Spielzeugpistole: schwarzer Körper, orange Mündung
  g.fillStyle = '#18181C'; g.fillRect(70, 70, 170, 40); g.beginPath(); g.moveTo(110, 110); g.lineTo(150, 110); g.lineTo(140, 170); g.lineTo(100, 170); g.fill();
  g.fillStyle = '#FF7A1A'; g.fillRect(230, 70, 26, 40); g.strokeStyle = '#18181C'; g.lineWidth = 6; g.beginPath(); g.arc(150, 120, 14, 0, Math.PI); g.stroke();
  g.fillStyle = '#2A1E14'; g.font = `700 26px ${TYPE}`; g.textAlign = 'center'; g.fillText('Arbois · 2004', 160, 228);
  void r;
});
const newsTex = () => ct('news', 768, 1024, (g, r) => {
  paper(g, r, 768, 1024, '#E8E4DA');
  g.fillStyle = '#1A1A1E'; g.font = `900 64px Georgia, serif`; g.textAlign = 'center'; g.fillText('Abendblatt', 384, 90); g.fillRect(40, 110, 688, 4);
  g.font = `900 120px ${FONT}`; g.fillText('DAS', 384, 260); g.fillText('PHANTOM', 384, 390);
  g.font = `700 38px ${FONT}`; g.fillText('Frau ohne Gesicht hinterlässt', 384, 470); g.fillText('ihre DNA an Dutzenden Tatorten', 384, 516);
  drawPhantom(g, 200, 560, 0.62, '#2A2A30', '#E8E4DA');
  g.fillStyle = 'rgba(30,30,34,0.5)'; for (let y = 580; y < 980; y += 22) g.fillRect(400, y, 320 - (y % 3) * 20, 10);
});
const screenTex = (state: 'unknown' | 'compare' | 'match') => ct('screen_' + state, 768, 512, (g, r) => {
  g.fillStyle = '#071322'; g.fillRect(0, 0, 768, 512);
  g.fillStyle = '#7FD4FF'; g.font = `700 30px ${TYPE}`; g.textAlign = 'left'; g.fillText(state === 'unknown' ? 'DNA-PROFIL · SPUR 1993' : 'ABGLEICH · MÄRZ 2009', 30, 50);
  const row = (y: number, h: number, seed: number, col: string) => { g.strokeStyle = 'rgba(127,212,255,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, y); g.lineTo(738, y); g.stroke();
    g.fillStyle = col; for (let i = 0; i < 16; i++) { const x = 44 + i * 43, hh = 20 + rnd(seed + i) * h; g.fillRect(x, y - hh, 14, hh); } };
  if (state === 'unknown') {
    row(330, 220, 7, '#FF4A55');
    g.fillStyle = '#FF4A55'; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.fillText('WEIBLICH · UNBEKANNT', 384, 420);
    g.fillStyle = 'rgba(127,212,255,0.7)'; g.font = `400 24px ${TYPE}`; g.fillText('keine Übereinstimmung in der Datenbank', 384, 470);
  } else {
    row(210, 120, 7, '#FF4A55'); row(370, 120, 7, state === 'match' ? '#FFE24A' : '#7FD4FF');
    g.fillStyle = '#FF4A55'; g.font = `700 24px ${TYPE}`; g.textAlign = 'left'; g.fillText('PHANTOM', 30, 240);
    g.fillStyle = state === 'match' ? '#FFE24A' : '#7FD4FF'; g.fillText('FINGERABDRUCK · MANN', 30, 400);
    if (state === 'match') { g.fillStyle = '#FFE24A'; g.font = `900 60px ${FONT}`; g.textAlign = 'center'; g.fillText('TREFFER', 384, 480); }
  }
  void r;
});
const swabPackTex = () => ct('swabpack', 512, 256, (g, r) => {
  paper(g, r, 512, 256, '#F4F6F8'); g.fillStyle = '#2A6AB8'; g.fillRect(0, 0, 512, 56);
  g.fillStyle = '#FFFFFF'; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText('STERIL', 256, 42);
  g.fillStyle = '#2A3A50'; g.font = `700 30px ${FONT}`; g.fillText('Abstrichtupfer · 1 Stück', 256, 130); g.font = `400 24px ${FONT}`; g.fillText('Spurensicherung', 256, 180);
});
const akteDeckel = () => ct('deckel2', 768, 1024, (g, r) => {
  g.fillStyle = '#B89A6A'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.12})`; g.fillRect(r() * 768, r() * 1024, 2, 2); }
  g.fillStyle = '#F1EBDC'; g.fillRect(150, 280, 468, 280); g.strokeStyle = '#2A1E14'; g.lineWidth = 4; g.strokeRect(150, 280, 468, 280);
  g.fillStyle = '#2A1E14'; g.font = `700 64px Georgia, serif`; g.textAlign = 'center'; g.fillText('AKTE 02', 384, 380); g.font = `400 40px Georgia, serif`; g.fillText('Das Phantom', 384, 445); g.fillText('von Heilbronn', 384, 500);
  g.fillStyle = '#B8322C'; g.fillRect(0, 700, 768, 26);
  g.save(); g.translate(560, 860); g.rotate(-0.2); g.strokeStyle = 'rgba(30,110,50,0.9)'; g.lineWidth = 8; g.strokeRect(-130, -48, 260, 96); g.fillStyle = 'rgba(30,110,50,0.9)'; g.font = `800 48px ${FONT}`; g.fillText('GELÖST', 0, 17); g.restore();
});
const akteBlatt = () => ct('blatt2', 768, 1024, (g, r) => {
  paper(g, r, 768, 1024); g.fillStyle = '#2A1E14'; g.font = `700 54px Georgia, serif`; g.textAlign = 'left'; g.fillText('Akte 02', 60, 110);
  g.font = `400 32px ${TYPE}`; g.fillText('Spur: DNA, weiblich', 60, 170); g.fillText('Tatorte: über 40', 60, 215); g.fillText('1993 – 2009', 60, 260); g.fillRect(60, 285, 648, 4);
  drawPhantom(g, 384, 330, 0.75);
  g.font = `italic 400 34px Georgia, serif`; g.fillText('Täterin: existiert nicht', 80, 900);
});
const nightTex = () => ct('night2', 256, 512, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#060A1E'); sky.addColorStop(1, '#1E2A54'); g.fillStyle = sky; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#0C1228'; for (let x = 0; x < 256; x += 32) { const h = 120 + r() * 180; g.fillRect(x, 512 - h, 30, h); for (let y = 512 - h + 10; y < 500; y += 18) for (let k = 0; k < 2; k++) if (r() > 0.7) { g.fillStyle = '#FFC870'; g.fillRect(x + 5 + k * 12, y, 6, 8); g.fillStyle = '#0C1228'; } }
  g.strokeStyle = '#1A1E2A'; g.lineWidth = 10; g.strokeRect(0, 0, 256, 512); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.moveTo(0, 256); g.lineTo(256, 256); g.stroke();
});
const beltTex = () => ct('belt', 256, 64, (g) => { g.fillStyle = '#26282C'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#34363C'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 6, 64); }, { repeat: [1, 1] });
const signTex = () => ct('fabsign', 1024, 200, (g) => { g.fillStyle = '#E8ECF0'; g.fillRect(0, 0, 1024, 200); g.fillStyle = '#2A6AB8'; g.fillRect(0, 0, 1024, 40); g.fillStyle = '#1A2A40'; g.font = `900 80px ${FONT}`; g.textAlign = 'center'; g.fillText('VERPACKUNG · STERIL', 512, 140); });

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
const basicM = (key: string, tex: THREE.Texture, transparent = false) => useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent, toneMapped: false }), [key]);
// ein Faden von a nach b (Welt), als dünner Zylinder
const Thread: React.FC<{ a: V3; b: V3; m: THREE.Material; r?: number }> = ({ a, b, m, r = 0.0024 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), len = va.distanceTo(vb);
  if (len < 0.002) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, len, 6]} /></mesh>;
};
// das Wattestäbchen: Stiel und eine Watte-Spitze; Länge 15 cm, Spitze am Ursprung, Stiel entlang +x
const Swab: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => {
  const stick = tm('swabstick', null, { color: '#F4F2EA', rough: 0.5 });
  const cotton = tm('cotton', ct('cottontex', 128, 128, (g, rr) => { g.fillStyle = '#FAFAF6'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 600; i++) { g.strokeStyle = `rgba(200,200,190,${rr() * 0.6})`; g.beginPath(); const x = rr() * 128, y = rr() * 128; g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 20, y + (rr() - 0.5) * 20); g.stroke(); } }), { rough: 1, bump: 3 });
  return (
    <group position={p} rotation={r ?? [0, 0, 0]} scale={s}>
      <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={stick} castShadow><cylinderGeometry args={[0.0014, 0.0014, 0.15, 8]} /></mesh>
      <mesh position={[0.004, 0, 0]} scale={[0.011, 0.0045, 0.0045]} material={cotton} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- die Fäden: Zustand je Zeit
// p = wie weit der Faden von der Karte zur Nadel gewachsen ist (0…1); pinIn = Nadel steckt (0…1)
const threadGrow = (t: number, i: number): number => {
  const n = shotNo(t);
  if (n <= 2 || (n >= 8 && n <= 15)) return 1;
  if (n === 3) return 0;
  const grow = (a: number, d = 0.35) => smooth(clamp((t - a) / d));
  if (i === 0) return 1;
  if (i === 1) return grow(T.einbr - 0.1);
  if (i === 2) return grow(T.morden - 0.1);
  if (i === 3) return grow(T.frankreich - 0.1, 0.45);
  if (n < 7) return 0;
  const k = i - 4, N = PINS.length - 4;                        // die Flut: 2 Sekunden, schnell dann langsam
  const a = T.y2007 + 0.15 + 1.85 * Math.pow(k / N, 0.7);
  return grow(a, 0.22);
};
const pinIn = (t: number, i: number) => {
  const n = shotNo(t);
  if (n === 3 && i === 0) return smooth(clamp((t - (T.y1993 + 0.45)) / 0.18));
  if (n === 3) return 0;
  return threadGrow(t, i) > 0.85 || i === 0 ? 1 : 0;
};
// Fäden fallen ab (Einstellung 15): das freie Ende pendelt nach unten, gedämpft
const fallAng = (t: number, i: number) => { const t0 = T.nie + 0.15 + rnd(i + 50) * 0.5; const u = Math.max(0, t - t0); return u <= 0 ? 0 : 1 - Math.exp(-3.2 * u) * Math.cos(7 * u); };

const Board: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const cork = tm('cork', corkTex(), { rough: 0.95, bump: 2.5 });
  const frame = tm('bframe', null, { color: '#3A2A1E', rough: 0.6 });
  const map = tm('mapm', mapTex(), { rough: 0.9, bump: 0.3 });
  const card = tm('cardm', cardTex(), { rough: 0.9, bump: 0.2 });
  const poster = tm('posterm', posterTex(), { rough: 0.9, bump: 0.2 });
  const stamp = useMemo(() => new THREE.MeshStandardMaterial({ map: stampTex(), transparent: true, roughness: 0.9, depthWrite: false }), []);
  const photo = tm('pistolm', pistolTex(), { rough: 0.6 });
  const thread = tm('thread', null, { color: RED, rough: 0.6, emissive: '#600008', emi: 0.6 });
  const pinRed = tm('pinred', null, { color: '#D8202A', rough: 0.25, metal: 0.1 });
  const pinHi = tm('pinhi', null, { color: '#FF3A40', rough: 0.2, emissive: '#FF2030', emi: 1.4 });
  const note1 = tm('n1', noteTex('1993', ['1993', 'Idar-', 'Oberstein']), { rough: 0.9 });
  const note2 = tm('n2', noteTex('hn', ['2007', 'Heilbronn']), { rough: 0.9 });
  const note3 = tm('n3', noteTex('dna', ['DNA', 'weiblich'], '#BDE0F4'), { rough: 0.9 });
  const lamp = tm('blamp', null, { color: '#1E2420', rough: 0.4, metal: 0.7 });
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFE2B0', toneMapped: false }), []);
  // die Karte zerfällt: 5 × 6 Schnipsel fallen, drehen sich, verblassen
  const crumble = n === 15 ? clamp((t - T.nie) / 1.2) : 0;
  const frags = useMemo(() => {
    const out: { g: THREE.PlaneGeometry; x: number; y: number; k: number }[] = []; const cols = 5, rows = 6, W = 0.5, H = 0.66;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const geo = new THREE.PlaneGeometry(W / cols, H / rows); const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let v = 0; v < uv.count; v++) uv.setXY(v, (i + uv.getX(v)) / cols, (j + uv.getY(v)) / rows);
      out.push({ g: geo, x: -W / 2 + (i + 0.5) * W / cols, y: -H / 2 + (j + 0.5) * H / rows, k: i * rows + j });
    }
    return out;
  }, []);
  const cardMat = useMemo(() => new THREE.MeshStandardMaterial({ map: cardTex(), roughness: 0.9, transparent: true, side: THREE.DoubleSide }), []);
  cardMat.opacity = 1 - smooth(clamp((crumble - 0.5) / 0.5));
  const [cu, cv] = CARD;
  const stampU = n >= 9 ? smooth(clamp((t - T.belohnung) / 0.12)) : 0;
  const stampS = n === 9 ? lerp(1.8, 1, stampU) : 1;
  const hb = n === 7 ? 0.5 + 0.5 * Math.sin((t - T.heilbronn) * 9) : 0;
  return (
    <group>
      <Plane p={[0, BOARD_Y, BOARD_Z]} s={[BOARD_W, BOARD_H]} m={cork} />
      {[[0, BOARD_H / 2 + 0.03, BOARD_W + 0.12, 0.06], [0, -BOARD_H / 2 - 0.03, BOARD_W + 0.12, 0.06]].map(([x, y, w, h], i) => <Box key={'fh' + i} p={[x, BOARD_Y + y, BOARD_Z + 0.02]} s={[w, h, 0.05]} m={frame} />)}
      {[-1, 1].map((sd) => <Box key={'fv' + sd} p={[sd * (BOARD_W / 2 + 0.03), BOARD_Y, BOARD_Z + 0.02]} s={[0.06, BOARD_H + 0.12, 0.05]} m={frame} />)}
      <Plane p={bw(MAP.u0 + MAP.w / 2, MAP.v0 + MAP.h / 2, 0.004)} s={[MAP.w, MAP.h]} m={map} />
      {/* Bilderleuchte über der Wand: das warme Licht auf der Pinnwand */}
      <Box p={[-0.3, BOARD_Y + BOARD_H / 2 + 0.2, BOARD_Z + 0.25]} s={[1.2, 0.06, 0.1]} m={lamp} />
      <Box p={[-0.3, BOARD_Y + BOARD_H / 2 + 0.17, BOARD_Z + 0.27]} s={[1.1, 0.012, 0.05]} m={bulb} cast={false} />
      {/* Notizzettel */}
      <Plane p={bw(PINS[0][0] + 0.18, PINS[0][1] + 0.2, 0.008)} s={[0.2, 0.156]} r={[0, 0, 0.08]} m={note1} />
      <Plane p={bw(PINS[HEILBRONN][0] + 0.28, PINS[HEILBRONN][1] - 0.18, 0.008)} s={[0.2, 0.156]} r={[0, 0, -0.06]} m={note2} />
      <Plane p={bw(cu, cv - 0.48, 0.006)} s={[0.18, 0.14]} r={[0, 0, 0.1]} m={note3} />
      {/* das Fahndungsplakat und der Stempel */}
      <Plane p={bw(POSTER[0], POSTER[1], 0.006)} s={[0.42, 0.56]} r={[0, 0, -0.03]} m={poster} />
      {stampU > 0 && <mesh position={bw(POSTER[0], POSTER[1] - 0.12, 0.012)} rotation={[0, 0, -0.18]} scale={stampS} material={stamp}><planeGeometry args={[0.36, 0.155]} /></mesh>}
      {/* das Beweisfoto mit der Spielzeugpistole, an der Nadel von Arbois */}
      <Plane p={bw(PISTOL[0], PISTOL[1], 0.007)} s={[0.24, 0.19]} r={[0, 0, 0.05]} m={photo} />
      {/* die Phantom-Karte, mit Nadel */}
      {crumble <= 0 ? <Plane p={bw(cu, cv, 0.008)} s={[0.5, 0.66]} m={card} />
        : frags.map((f) => { const d = Math.max(0, crumble * 1.2 - rnd(f.k) * 0.3); const fall = d * d * 1.6;
          return <mesh key={f.k} geometry={f.g} material={cardMat} position={bw(cu + f.x + (rnd(f.k + 9) - 0.5) * d * 0.3, cv + f.y - fall, 0.008 + d * 0.25 * rnd(f.k + 3))} rotation={[d * 3 * (rnd(f.k + 4) - 0.5), d * 2 * (rnd(f.k + 5) - 0.5), d * 4 * (rnd(f.k + 6) - 0.5)]} />; })}
      {crumble > 0 && Array.from({ length: 18 }, (_, i) => { const d = Math.max(0, crumble * 1.3 - rnd(i + 70) * 0.4); const y = cv + (rnd(i + 71) - 0.5) * 0.5 - d * d * 2.2;
        return <Swab key={'fs' + i} p={bw(cu + (rnd(i + 72) - 0.5) * 0.45, Math.max(y, 0.02 - BOARD_Y), 0.02 + d * 0.4 * rnd(i + 73))} r={[d * 4 * rnd(i + 74), d * 3, rnd(i + 75) * 6]} s={1.4} />; })}
      {crumble <= 0 && <mesh position={bw(cu + 0.2, cv + 0.25, 0.024)} material={pinRed}><sphereGeometry args={[0.014, 16, 10]} /></mesh>}
      {/* Nadeln und Fäden */}
      {PINS.map(([u, v], i) => {
        const g = threadGrow(t, i), pi = pinIn(t, i);
        if (pi <= 0 && g <= 0) return null;
        const pin = bw(u, v, 0.02 + (1 - pi) * 0.25);
        const from = bw(cu + 0.2, cv + 0.25, 0.024);
        let end: V3 = [lerp(from[0], pin[0], g), lerp(from[1], pin[1], g), from[2]];
        let start: V3 = from;
        if (n === 15) {   // das freie Ende an der Karte fällt, der Faden hängt an der Nadel
          const a = fallAng(t, i), dx = from[0] - pin[0], dy = from[1] - pin[1], len = Math.min(Math.hypot(dx, dy), lerp(Math.hypot(dx, dy), 0.7, a));
          const ang0 = Math.atan2(dy, dx), ang = lerp(ang0, -Math.PI / 2 + (ang0 > Math.PI / 2 ? 2 * Math.PI : 0), clamp(a, 0, 1.2));
          start = pin; end = [pin[0] + Math.cos(ang) * len, pin[1] + Math.sin(ang) * len, pin[2] + 0.01];
        }
        const hot = i === HEILBRONN && n === 7 && t > T.heilbronn;
        return (
          <group key={'pin' + i}>
            {g > 0 && <Thread a={start} b={end} m={thread} />}
            <mesh position={pin} material={hot ? pinHi : pinRed} castShadow><sphereGeometry args={[i < 5 ? 0.016 : 0.012, 14, 10]} /></mesh>
            {hot && <Glow p={pin} s={0.25 + 0.1 * hb} col="#FF3040" o={0.7} />}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- das Büro
const akteOpen = (t: number) => (shotNo(t) === 16 ? 1 - smooth(clamp((t - T.suchten) / 0.45)) : 1);
const Buero: React.FC<{ t: number; hell: boolean }> = ({ t, hell }) => {
  const n = shotNo(t);
  const floor = tm('bfloor', null, { color: '#2E2A2A', rough: 0.7 });
  const wall = tm('bwall', null, { color: '#3A3E4A', rough: 0.95 });
  const wood = tm('desk2', null, { color: '#4A3020', rough: 0.5 });
  const brass = tm('brassL', null, { color: '#B8903A', rough: 0.35, metal: 0.9 });
  const shade = tm('shade', null, { color: '#1E5A3A', rough: 0.25, metal: 0.1, emissive: '#3AA060', emi: 0.25 });
  const deckel = tm('deckel2m', akteDeckel(), { rough: 0.9, bump: 0.4 });
  const blatt = tm('blatt2m', akteBlatt(), { rough: 0.9, bump: 0.2 });
  const news = tm('newsm', newsTex(), { rough: 0.95, bump: 0.2 });
  const mug = tm('mug', null, { color: '#E8E4DC', rough: 0.3 });
  const night = basicM('night2', nightTex());
  const ceil = useMemo(() => new THREE.MeshBasicMaterial({ color: '#F4F8FF', toneMapped: false }), []);
  const frameM = tm('pframe', null, { color: '#1A1A1E', rough: 0.4 });
  const emptyM = tm('pempty', ct('emptyphoto', 128, 160, (g) => { g.fillStyle = '#D8D8D4'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#8A8A86'; g.font = `900 90px ${FONT}`; g.textAlign = 'center'; g.fillText('?', 64, 115); }), { rough: 0.6 });
  const [dx, , dz] = DESK; const u = akteOpen(t);
  // die Zeitung fällt in Einstellung 8 auf den Tisch
  const nd = n === 8 ? clamp((t - (T.phantom - 0.3)) / 0.3) : 1;
  const newsY = DESK_Y + 0.006 + (1 - nd * nd) * 0.5;
  // das letzte Stäbchen fällt auf die geschlossene Akte
  const sd = n === 16 ? clamp((t - (T.staebchen2 - 0.35)) / 0.35) : 0;
  return (
    <group>
      <Plane p={[0, 0, 0]} s={[9, 12]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={[0, 2.2, BOARD_Z - 0.12]} s={[9, 4.4, 0.2]} m={wall} />
      <Box p={[-3.6, 2.2, 0]} s={[0.2, 4.4, 12]} m={wall} /><Box p={[3.6, 2.2, 0]} s={[0.2, 4.4, 12]} m={wall} />
      {/* Fenster links: Stadt bei Nacht, Mondlicht fällt herein */}
      <Plane p={[-3.48, 2.0, -0.6]} s={[1.4, 2.2]} r={[0, Math.PI / 2, 0]} m={night} />
      {!hell && <Beam from={[-3.4, 2.8, -0.6]} to={[-1.2, 0, -0.9]} w={1.3} col="#8AA6FF" o={0.07} />}
      {hell && [-1.5, 1.5].map((x) => <Box key={'cl' + x} p={[x, 4.3, -0.8]} s={[1.6, 0.04, 0.5]} m={ceil} cast={false} />)}
      <Board t={t} />
      {/* Schreibtisch mit Lampe, Akte, Becher */}
      <Box p={[dx, DESK_Y - 0.03, dz]} s={[1.5, 0.06, 0.8]} m={wood} />
      <Box p={[dx, (DESK_Y - 0.06) / 2, dz + 0.02]} s={[1.3, DESK_Y - 0.06, 0.66]} m={wood} />
      <group position={[LAMPE[0], DESK_Y, LAMPE[2]]}>
        <mesh position={[0, 0.02, 0]} material={brass} castShadow><cylinderGeometry args={[0.08, 0.09, 0.04, 24]} /></mesh>
        <Box p={[0, 0.2, 0]} s={[0.02, 0.36, 0.02]} m={brass} />
        <mesh position={[-0.06, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={shade} castShadow><cylinderGeometry args={[0.07, 0.07, 0.3, 24, 1, false, 0, Math.PI]} /></mesh>
        {!hell && <Glow p={[-0.06, 0.36, 0]} s={0.6} col="#FFD8A0" o={0.6} />}
      </group>
      <mesh position={[dx + 0.5, DESK_Y + 0.05, dz + 0.22]} material={mug} castShadow><cylinderGeometry args={[0.04, 0.035, 0.1, 20]} /></mesh>
      <group position={AKTE}>
        <Box p={[0, 0, 0]} s={[0.44, 0.012, 0.31]} m={deckel} cast={false} />
        <Plane p={[0, 0.008, 0]} s={[0.21, 0.29]} r={[-Math.PI / 2, 0, 0]} m={blatt} />
        <group position={[-0.11, 0.01, 0]} rotation={[0, 0, Math.PI * u]}>
          <Plane p={[0.11, 0.004, 0]} s={[0.22, 0.30]} r={[-Math.PI / 2, 0, 0]} m={deckel} />
        </group>
      </group>
      {n >= 8 && n <= 10 && <Plane p={[NEWS[0], newsY, NEWS[2]]} s={[0.36, 0.48]} r={[-Math.PI / 2, 0, 0.12 + (1 - nd) * 0.4]} m={news} />}
      {n === 10 && <group position={[dx + 0.32, DESK_Y + 0.09, dz - 0.15]} rotation={[-0.15, -0.3, 0]}>
        <Box p={[0, 0, 0]} s={[0.15, 0.19, 0.015]} m={frameM} /><Plane p={[0, 0, 0.0085]} s={[0.12, 0.16]} m={emptyM} />
      </group>}
      {n === 16 && sd > 0 && <Swab p={[AKTE[0] - 0.08, DESK_Y + 0.03 + (1 - sd * sd) * 0.35, AKTE[2] + 0.02]} r={[0, 0.5, 0]} s={1.2} />}
      <Motes t={t} c={[0, 2.0, -1.0]} r={[2.2, 1.0, 1.4]} n={36} col={hell ? '#FFFFFF' : '#FFD8A0'} o={hell ? 0.2 : 0.4} s={0.012} />
    </group>
  );
};

// ---------------------------------------------------------------- das Labor
const Labor: React.FC<{ t: number; hell: boolean }> = ({ t, hell }) => {
  const n = shotNo(t);
  const floor = tm('lfloor', null, { color: '#C8CED4', rough: 0.4 });
  const wall = tm('lwall', null, { color: hell ? '#E8EEF4' : '#9AA8B4', rough: 0.9 });
  const bench = tm('bench', null, { color: '#E8ECEE', rough: 0.35 });
  const top = tm('benchtop' + hell, null, { color: hell ? '#5A6470' : '#2A3038', rough: 0.3 });
  const dark = tm('mon', null, { color: '#18191C', rough: 0.4, metal: 0.3 });
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#CFE8F4', roughness: 0.1, transparent: true, opacity: 0.45 }), []);
  const liquid = tm('liq', null, { color: '#E84A6A', rough: 0.2, emissive: '#801028', emi: 0.4 });
  const pack = tm('packm', swabPackTex(), { rough: 0.6 });
  const ceil = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), []);
  const state: 'unknown' | 'compare' | 'match' = n <= 4 ? 'unknown' : t >= T.mannes ? 'match' : 'compare';
  const scr = useMemo(() => ({ unknown: new THREE.MeshBasicMaterial({ map: screenTex('unknown'), toneMapped: false }), compare: new THREE.MeshBasicMaterial({ map: screenTex('compare'), toneMapped: false }), match: new THREE.MeshBasicMaterial({ map: screenTex('match'), toneMapped: false }) }), []);
  return (
    <group>
      <Plane p={L(0, 0, 0)} s={[10, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={L(0, 2, -1.5)} s={[8, 4, 0.2]} m={wall} />
      <Box p={L(-3, 2, 0)} s={[0.2, 4, 8]} m={wall} /><Box p={L(3, 2, 0)} s={[0.2, 4, 8]} m={wall} />
      {hell && [-1, 1].map((x) => <Box key={'lc' + x} p={L(x, 3.4, -0.4)} s={[1.4, 0.04, 0.4]} m={ceil} cast={false} />)}
      {/* Arbeitsplatte */}
      <Box p={L(0, (BENCH_Y - 0.04) / 2, -0.95)} s={[3, BENCH_Y - 0.04, 0.8]} m={bench} />
      <Box p={L(0, BENCH_Y - 0.02, -0.92)} s={[3.04, 0.04, 0.86]} m={top} />
      {/* Bildschirm */}
      <Box p={L(SCREEN[0] - LAB[0], BENCH_Y + 0.12, -1.12)} s={[0.06, 0.24, 0.06]} m={dark} />
      <Box p={[SCREEN[0], SCREEN[1], SCREEN[2] - 0.03]} s={[0.66, 0.44, 0.04]} m={dark} />
      <Plane p={[SCREEN[0], SCREEN[1], SCREEN[2] - 0.008]} s={[0.6, 0.4]} m={scr[state]} />
      <Glow p={[SCREEN[0], SCREEN[1], SCREEN[2] + 0.05]} s={1.1} col={state === 'match' ? '#FFE24A' : '#7FD4FF'} o={hell ? 0.05 : 0.18} />
      {/* Röhrchen im Ständer */}
      <Box p={L(-0.7, BENCH_Y + 0.04, -0.95)} s={[0.34, 0.08, 0.12]} m={dark} />
      {Array.from({ length: 6 }, (_, i) => <group key={'tb' + i} position={L(-0.84 + i * 0.056, BENCH_Y + 0.1, -0.95)}>
        <mesh material={glass}><cylinderGeometry args={[0.012, 0.012, 0.13, 12]} /></mesh>
        <mesh position={[0, -0.035, 0]} material={liquid}><cylinderGeometry args={[0.010, 0.010, 0.05, 12]} /></mesh>
      </group>)}
      {/* die offene Packung mit dem einen Stäbchen */}
      <Plane p={L(0.1, BENCH_Y + 0.002, -0.55)} s={[0.18, 0.09]} r={[-Math.PI / 2, 0, -0.1]} m={pack} />
      <Swab p={SWAB} r={[0, 0.25, 0]} />
      <Swab p={L(0.05, BENCH_Y + 0.006, -0.68)} r={[0, -0.2, 0]} />
      <Motes t={t} c={L(0, 1.3, -0.4)} r={[1.2, 0.6, 0.6]} n={24} col={hell ? '#FFFFFF' : '#9AD8FF'} o={0.25} s={0.008} />
    </group>
  );
};

// ---------------------------------------------------------------- die Fabrik
const Fabrik: React.FC<{ t: number }> = ({ t }) => {
  const floor = tm('ffloor', null, { color: '#B8BEC4', rough: 0.5 });
  const wall = tm('fwall', null, { color: '#DCE2E8', rough: 0.9 });
  const steel = tm('fsteel', null, { color: '#9AA4AE', rough: 0.3, metal: 0.8 });
  const belt = tm('beltm', beltTex(), { rough: 0.7, rep: [12, 1] });
  const pack = tm('packm', swabPackTex(), { rough: 0.6 });
  const sign = basicM('fabsign', signTex());
  const ceil = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), []);
  const mach = tm('fmach', null, { color: '#E8ECF0', rough: 0.4 });
  const off = (t * 0.35) % 0.32;
  (belt.map as THREE.Texture).offset.x = -t * 0.35 / 0.5;
  return (
    <group>
      <Plane p={F(0, 0, 0)} s={[14, 10]} r={[-Math.PI / 2, 0, 0]} m={floor} />
      <Box p={F(0, 2.5, -2.4)} s={[14, 5, 0.2]} m={wall} />
      <Plane p={F(0, 2.6, -2.28)} s={[3.6, 0.7]} m={sign} />
      {[-3, 0, 3].map((x) => <Box key={'fc' + x} p={F(x, 3.8, 0)} s={[1.8, 0.05, 0.5]} m={ceil} cast={false} />)}
      {/* Förderband */}
      <Box p={F(0, 0.42, 0)} s={[8, 0.84, 0.55]} m={steel} />
      <Plane p={F(0, 0.845, 0)} s={[8, 0.45]} r={[-Math.PI / 2, 0, 0]} m={belt} />
      {/* Maschine, aus der die Packungen kommen */}
      <Box p={F(-3.2, 1.0, 0)} s={[1.4, 2.0, 1.2]} m={mach} />
      <Box p={F(-2.5, 1.0, 0)} s={[0.04, 0.3, 0.5]} m={steel} />
      {Array.from({ length: 22 }, (_, i) => { const x = -2.4 + i * 0.32 + off; return x > 3.8 ? null :
        <group key={'pk' + i} position={F(x, 0.86, (rnd(i) - 0.5) * 0.08)} rotation={[0, (rnd(i + 3) - 0.5) * 0.15, 0]}>
          <Box p={[0, 0.012, 0]} s={[0.18, 0.024, 0.09]} m={tm('packside', null, { color: '#F4F6F8', rough: 0.6 })} />
          <Plane p={[0, 0.025, 0]} s={[0.18, 0.09]} r={[-Math.PI / 2, 0, 0]} m={pack} />
        </group>; })}
    </group>
  );
};

// ---------------------------------------------------------------- Lichter: höchstens 3 Punktlichter pro Einstellung
export const fxLights = (t: number): { pos: V3; col: string; i: number }[] => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'buero') return [{ pos: [-0.3, BOARD_Y + BOARD_H / 2 + 0.05, BOARD_Z + 0.6], col: '#FFC888', i: n <= 2 || n === 7 ? 3.2 : 2.6 }, { pos: [LAMPE[0] - 0.06, LAMPE[1] - 0.08, LAMPE[2]], col: '#FFC888', i: 2.4 }];
  if (tod === 'buerohell') return [{ pos: [0, 4.0, -0.6], col: '#FFFFFF', i: 6 }];
  if (tod === 'labor') return [{ pos: [SCREEN[0], SCREEN[1], SCREEN[2] + 0.4], col: t >= T.mannes ? '#FFE8A0' : '#9AD8FF', i: 1.6 }, { pos: L(0, 3.2, 0.5), col: '#B8D0FF', i: 1.4 }];
  if (tod === 'hell' && n === 13) return [{ pos: L(0, 3.2, -0.3), col: '#FFFFFF', i: 7 }];
  if (tod === 'hell') return [{ pos: F(0, 3.4, 0.4), col: '#FFFFFF', i: 7 }];
  return [];
};

export const World: React.FC<{ t: number; cam: V3; actors: Actor[] }> = ({ t }) => {
  const n = shotNo(t), tod = todOf(n);
  void cutOf; void FAB;
  return (
    <group>
      {(tod === 'buero' || tod === 'buerohell') && <Buero t={t} hell={tod === 'buerohell'} />}
      {(tod === 'labor' || (tod === 'hell' && n === 13)) && <Labor t={t} hell={tod === 'hell'} />}
      {tod === 'hell' && n === 14 && <Fabrik t={t} />}
    </group>
  );
};
