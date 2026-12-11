// sets/places.js — Strasse bei Nacht (Auto unter Laterne) und Carcura-Halle (LED-Balken).
import { E, V, mood, layer, linGrad, glow, alpha, shade, rr, seg } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const ground = () => E.H * V(0.8, 0.68);

export function street(g, t, cam) {
  const M = mood('night'), GY = ground(), CX = E.W / 2;
  layer(g, cam, 0.15, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, M.sky); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H); FX.stars(g, t, { count: 60 }); FX.moon(g, CX + 280, GY - 1050, 46); });
  layer(g, cam, 0.4, (g) => { for (let i = 0; i < 5; i++) FX.facade(g, { x: -700 + i * 520, y: GY - 120, w: 460, h: 520 + (i % 2) * 160, color: shade(M.wall, -0.1), win: M.practical, cols: 3, rows: 4, lit: 0.45, seed: 3 + i }); });
  layer(g, cam, 0.8, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 700, [shade(M.road, 0.1), M.dark]); g.fillRect(-E.W, GY - 60, E.W * 3, E.H * 2);
    FX.lampPost(g, CX - 330, GY, 620, { light: M.practical, a: 0.2 });
    FX.pool(g, CX - 200, GY + 10, 520, 90, M.practical, 0.28);
  });
  return { GY, CX, M };
}

export function hall(g, t, cam) {
  const M = mood('interiorWarm'), GY = ground(), CX = E.W / 2, accent = '#e8f320';
  layer(g, cam, 0.4, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [M.dark, shade(M.wall, -0.2)]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    for (let i = -3; i <= 3; i++) { const x = CX + i * 300; seg(g, [[x, -E.H], [x, GY - 80]], 14, shade(M.wall, -0.35)); }
    // LED-Lichtbalken an der Decke (Signatur der Halle)
    for (let i = 0; i < 4; i++) { const y = GY - V(900, 1150) + i * 70, w = 900 - i * 120; rr(g, CX - w / 2, y, w, 14, 7); g.fillStyle = '#fbfff0'; g.fill(); glow(g, CX, y + 7, w * 0.55, '#fbfff0', 0.35); }
    FX.godRays(g, CX, GY - V(900, 1150), { count: 7, len: 1300, color: '#fbfff0', a: 0.06 });
  });
  layer(g, cam, 0.8, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 60, 0, GY + 700, ['#2a2e2c', '#0c0f0e']); g.fillRect(-E.W, GY - 60, E.W * 3, E.H * 2);
    FX.floorLines(g, GY - 60, GY + 700, 'rgba(0,0,0,.25)', 0.07);
    FX.pool(g, CX, GY + 20, 600, 110, '#fbfff0', 0.2);
    seg(g, [[-E.W, GY - 58], [E.W * 2, GY - 58]], 3, alpha(accent, 0.25));
  });
  return { GY, CX, M };
}
