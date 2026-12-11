// sets/car.js — Seitenansicht Auto (flache Formen) + Griffmulden-Makro mit Kratzern.
import { E, V, rr, seg, circle, linGrad, radGrad, glow, alpha, shade, rng, ease, prog } from '/engine/core.js';

// Seitenansicht, x = Mitte, y = Boden, s = Skala (Länge ~ 900*s)
export function carSide(g, x, y, s, M, o = {}) {
  const L = 900 * s, H = 250 * s, x0 = x - L / 2;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, L * 0.52, 22 * s, 0, 0, 7); g.fill();
  g.fillStyle = linGrad(g, 0, y - H - 120 * s, 0, y, [shade(M.dark, 0.25), shade(M.dark, -0.4)]);
  g.beginPath();
  g.moveTo(x0 + 30 * s, y - 40 * s);
  g.quadraticCurveTo(x0, y - 110 * s, x0 + 60 * s, y - 150 * s);
  g.lineTo(x0 + 250 * s, y - 175 * s);
  g.quadraticCurveTo(x0 + 380 * s, y - H - 110 * s, x0 + 520 * s, y - H - 105 * s);
  g.quadraticCurveTo(x0 + 720 * s, y - H - 95 * s, x0 + 820 * s, y - 170 * s);
  g.quadraticCurveTo(x0 + L + 10 * s, y - 150 * s, x0 + L - 10 * s, y - 50 * s);
  g.lineTo(x0 + 30 * s, y - 40 * s); g.closePath(); g.fill();
  // Fenster
  g.fillStyle = alpha(M.sky[1] || M.wall, 0.55);
  g.beginPath(); g.moveTo(x0 + 300 * s, y - 185 * s); g.quadraticCurveTo(x0 + 400 * s, y - H - 85 * s, x0 + 520 * s, y - H - 85 * s);
  g.quadraticCurveTo(x0 + 690 * s, y - H - 78 * s, x0 + 770 * s, y - 185 * s); g.closePath(); g.fill();
  seg(g, [[x0 + 540 * s, y - H - 85 * s], [x0 + 540 * s, y - 185 * s]], 10 * s, shade(M.dark, -0.4));
  // Lichtkante (Reflex)
  g.strokeStyle = alpha(o.rim || M.rim, 0.75); g.lineWidth = 4 * s; g.beginPath();
  g.moveTo(x0 + 80 * s, y - 152 * s); g.lineTo(x0 + 250 * s, y - 177 * s); g.quadraticCurveTo(x0 + 380 * s, y - H - 112 * s, x0 + 520 * s, y - H - 107 * s); g.stroke();
  seg(g, [[x0 + 90 * s, y - 120 * s], [x0 + 820 * s, y - 128 * s]], 3 * s, alpha(o.rim || M.rim, 0.3));
  // Griffe
  for (const hx of [x0 + 440 * s, x0 + 640 * s]) { rr(g, hx, y - 150 * s, 70 * s, 12 * s, 6 * s); g.fillStyle = alpha('#d8e0dc', 0.6); g.fill(); }
  // Räder
  for (const wx of [x0 + 190 * s, x0 + 720 * s]) {
    circle(g, wx, y - 48 * s, 70 * s, '#060807'); circle(g, wx, y - 48 * s, 42 * s, shade(M.wall, -0.2));
    circle(g, wx, y - 48 * s, 12 * s, shade(M.wall, 0.3));
  }
  g.restore();
  return { handle: [x0 + 475 * s, y - 144 * s] };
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
