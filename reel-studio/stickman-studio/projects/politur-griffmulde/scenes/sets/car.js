// sets/car.js — Seitenansicht Auto (flache Formen) + Griffmulden-Makro mit Kratzern.
import { E, V, rr, seg, circle, linGrad, radGrad, glow, alpha, shade, rng, ease, prog, lerp } from '/engine/core.js';

// Seitenansicht Tesla Model Y, nachgezeichnet nach Seitenprofil (Referenz 1000 px breit, Auto 137–862, Boden y 385).
// x = Mitte, y = Boden, s = Skala (Länge ~ 900*s)
const BODY = [[150,345],[140,312],[137,268],[146,250],[175,240],[240,224],[300,210],[350,198],[400,175],[450,150],[500,137],[555,131],[620,132],[690,141],[740,158],[790,172],[838,178],[853,183],[850,196],[856,215],[862,262],[860,300],[852,330],[835,345],[790,348],[784,318],[770,292],[745,272],[722,266],[698,272],[676,290],[662,318],[658,348],[318,348],[314,318],[300,290],[278,272],[252,266],[226,272],[205,290],[192,318],[188,345]];
const GLAS = [[392,204],[440,166],[490,145],[548,137],[620,138],[688,148],[735,170],[745,186],[700,190],[560,196]];
const TOP = BODY.slice(0, 15);
// y der Karosserie-Oberkante an Bildschirm-x (oder null außerhalb)
export function carTopY(sx, x, y, s) {
  const f = (900 / 725) * s, px = (sx - x) / f + 500;
  for (let i = 0; i < TOP.length - 1; i++) { const [a1, b1] = TOP[i], [a2, b2] = TOP[i + 1]; if (px >= Math.min(a1, a2) && px <= Math.max(a1, a2)) return y + (b1 + (b2 - b1) * (px - a1) / ((a2 - a1) || 1) - 385) * f; }
  return null;
}
export function carSide(g, x, y, s, M, o = {}) {
  const f = (900 / 725) * s, P = (px, py) => [x + (px - 500) * f, y + (py - 385) * f];
  const path = (pts) => { g.beginPath(); pts.forEach(([px, py], i) => { const [X, Y] = P(px, py); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  const rim = o.rim || M.rim;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x, y, 380 * f, 16 * f, 0, 0, 7); g.fill();
  // Karosserie
  path(BODY); g.fillStyle = linGrad(g, 0, y - 260 * f, 0, y, [shade(M.dark, 0.3), shade(M.dark, -0.15), shade(M.dark, -0.45)]); g.fill();
  // Glasfläche
  path(GLAS); g.fillStyle = linGrad(g, 0, y - 250 * f, 0, y - 190 * f, [alpha(o.glass || M.sky[1] || M.wall, 0.75), alpha(shade(M.dark, -0.3), 0.95)]); g.fill();
  // B- und C-Säule
  const pil = (pts, w) => seg(g, pts.map(([a, b]) => P(a, b)), w * f, shade(M.dark, -0.5));
  pil([[552, 137], [548, 196]], 9); pil([[690, 149], [700, 189]], 7);
  // Spiegel
  path([[365, 196], [372, 188], [400, 186], [408, 200], [398, 214], [372, 212]]); g.fillStyle = shade(M.dark, -0.4); g.fill();
  // Türfugen + bündige Griffe
  g.strokeStyle = alpha('#000', 0.6); g.lineWidth = 2.5 * f;
  for (const ln of [[[336, 214], [330, 300], [340, 342]], [[548, 200], [545, 342]], [[704, 196], [710, 260], [690, 300]]]) { g.beginPath(); ln.forEach(([a, b], i) => { const [X, Y] = P(a, b); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
  for (const [hx, hy] of [[470, 228], [640, 217]]) seg(g, [P(hx, hy), P(hx + 38, hy - 2)], 4 * f, alpha('#c9d2ce', 0.55));
  // Lichtkanten (Dachlinie, Schulter) — Rim-Licht
  g.strokeStyle = alpha(rim, 0.8); g.lineWidth = 3.5 * f; g.lineCap = 'round';
  g.beginPath(); [[300, 210], [350, 198], [400, 175], [450, 150], [500, 137], [555, 131], [620, 132], [690, 141], [740, 158], [790, 172], [838, 178]].forEach(([a, b], i) => { const [X, Y] = P(a, b); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke();
  g.strokeStyle = alpha(rim, 0.3); g.lineWidth = 2 * f; g.beginPath(); [[180, 245], [330, 228], [560, 214], [720, 204], [850, 200]].forEach(([a, b], i) => { const [X, Y] = P(a, b); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke();
  // Lichter
  seg(g, [P(147, 252), P(185, 250)], 4 * f, alpha('#eef6ff', 0.85)); seg(g, [P(815, 206), P(848, 210)], 5 * f, alpha('#ff3b3b', 0.8));
  // Keramik-Film: glänzende Schicht zieht von links nach rechts über die Karosserie (o.coat 0..1)
  if (o.coat > 0) {
    const [xa] = P(137, 0), [xb] = P(862, 0), cx = lerp(xa - 40, xb + 40, o.coat);
    g.save(); path(BODY); g.clip(); g.beginPath(); g.rect(xa - 100, y - 400 * f, cx - xa + 100, 500 * f); g.clip();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = linGrad(g, 0, y - 260 * f, 0, y, [alpha('#ffffff', 0.22), alpha('#c6ff3d', 0.06), alpha('#ffffff', 0.12)]); g.fillRect(xa - 100, y - 400 * f, xb - xa + 200, 500 * f);
    for (let k = 0; k < 4; k++) { const sx = cx - 60 * f - k * 140 * f; g.fillStyle = alpha('#ffffff', 0.08); g.beginPath(); g.moveTo(sx, y - 300 * f); g.lineTo(sx + 40 * f, y - 300 * f); g.lineTo(sx - 60 * f, y); g.lineTo(sx - 100 * f, y); g.fill(); }
    g.restore();
    if (o.coat < 1) { g.save(); path(BODY); g.clip(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = linGrad(g, cx - 30 * f, 0, cx + 6 * f, 0, [alpha('#e8f320', 0), alpha('#e8f320', 1)]); g.fillStyle = linGrad(g, cx - 70 * f, 0, cx + 6 * f, 0, [alpha('#e8f320', 0), alpha('#e8f320', 1)]); g.fillRect(cx - 70 * f, y - 400 * f, 76 * f, 500 * f); g.restore();
      glow(g, cx, y - 150 * f, 220 * f, '#e8f320', 0.4); }
  }
  // Räder (Aero-Felgen)
  for (const wx of [252, 722]) {
    const [cx, cy] = P(wx, 320);
    circle(g, cx, cy, 64 * f, '#050606'); circle(g, cx, cy, 46 * f, shade(M.dark, -0.2));
    g.strokeStyle = alpha(rim, 0.25); g.lineWidth = 3 * f;
    for (let k = 0; k < 5; k++) { const an = k * 1.2566 + 0.3; g.beginPath(); g.arc(cx, cy, 30 * f, an, an + 0.7); g.stroke(); }
    circle(g, cx, cy, 8 * f, shade(M.wall, 0.2));
  }
  g.restore();
  return { handle: P(489, 227) };
}

// Makro: glänzender Lack mit Griffmulde, Reflexstreifen; scratches = 0..1 Menge, clean = 0..1 polierter Anteil (von links)
export function panelMacro(g, t, M, o = {}) {
  const { scratches = 0, clean = 0, cx = E.W / 2, cy = E.H * 0.47, z = 1 } = o;
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
  g.fillStyle = linGrad(g, 0, -E.H, 0, E.H * 2, ['#0b1512', '#050908', '#0d1a15']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  // Reflexband
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, cx - 380, 0, cx + 120, 0, [alpha(M.key, 0), alpha(M.key, 0.04), alpha('#ffffff', 0.08), alpha(M.key, 0.03), alpha(M.key, 0)]);
  g.beginPath(); g.moveTo(cx - 520, -200); g.lineTo(cx - 200, -200); g.lineTo(cx + 260, E.H + 200); g.lineTo(cx - 60, E.H + 200); g.closePath(); g.fill(); g.restore();
  // Griffmulde (Schale) + Griff
  const hx = cx, hy = cy, hw = V(520, 640), hh = V(150, 180);
  g.fillStyle = radGrad(g, hx, hy + 20, 10, hw * 0.6, ['#020403', '#08110d', alpha('#08110d', 0)]);
  g.beginPath(); g.ellipse(hx, hy + 20, hw * 0.62, hh * 1.2, -0.18, 0, 7); g.fill();
  g.save(); g.translate(hx, hy); g.rotate(-0.18);
  rr(g, -hw / 2, -hh / 4, hw, hh / 2, hh / 4); g.fillStyle = linGrad(g, 0, -hh / 4, 0, hh / 4, ['#e9f0ec', '#8a9690', '#2a322e']); g.fill();
  seg(g, [[-hw / 2 + 30, -hh / 4 + 6], [hw / 2 - 30, -hh / 4 + 6]], 4, alpha('#ffffff', 0.8));
  g.restore();
  // Kratzer (deterministisch)
  const r = rng(7), n = Math.floor(90 * scratches);
  const cleanX = cx - E.W * 0.7 + clean * E.W * 1.6;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const a = r() * 6.283, d = 60 + r() * V(360, 430), x = hx + Math.cos(a) * d * 1.25, y = hy + 30 + Math.sin(a) * d * 0.55;
    const len = 25 + r() * 70, ang = r() * 6.283, bend = (r() - 0.5) * 30, w = 1 + r() * 1.6, al = 0.35 + r() * 0.45;
    if (i >= n || x < cleanX) continue;
    g.strokeStyle = alpha('#eaf5ee', al); g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(ang) * len / 2 + bend, y + Math.sin(ang) * len / 2 - bend, x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke();
  }
  g.restore();
  g.restore();
  return { hx, hy, hw, hh, cleanX };
}
