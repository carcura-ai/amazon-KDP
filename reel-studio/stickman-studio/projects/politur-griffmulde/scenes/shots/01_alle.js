// shots/01_alle.js — Politur-Werbung Griffmulde (9:16).
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, clamp, lerp, shake, wordTime, text, rr, seg, circle, glow, alpha, shade, linGrad, S, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { street, hall } from '../sets/places.js';
import { carSide, carTopY, panelMacro } from '../sets/car.js';
import { KUNDE, PROFI } from '../cast.js';

const LIME = '#e8f320';
async function load(n) { const i = new Image(); i.src = `/project/input/img/${n}`; await i.decode(); return i; }
const IMG = { vorher: await load('vorher.jpg'), nachher: await load('nachher.jpg'), logo: await load('logo.png') };
const pop = (t, a) => ease.outBack(clamp((t - a) / 0.35));
const label = (g, str, x, y, k, color = LIME, size = 64) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); text(g, str, 0, 0, { size, color, glow: 24, glowColor: alpha(color, 0.6), spacing: 3 }); g.restore(); };

// s01 — "Schau mal auf deine Griffmulde." Kunde geht zum Auto, beugt sich zum Griff
registerShot('s01', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.12 * ease.inOut(t / info.dur), x: 60 - 80 * ease.inOut(t / info.dur), y: -60 };
  const { GY, CX, M } = street(g, t, cam);
  layer(g, cam, 1, (g) => {
    const car = carSide(g, CX + 140, GY, 0.95, M);
    const walk = clamp(t / 1.1), x = lerp(CX - 520, car.handle[0] - 150, ease.out(walk));
    const pose = walk < 1 ? walkPose(t * 6.283 * 0.9) : breathe(posesAt(t, [[1.1, 'stand'], [1.35, 'reach']]), t);
    drawFigure(g, { x, y: GY, s: 1.25, facing: 1, outfit: KUNDE, pose, expr: t > 1.2 ? 'thinking' : 'neutral', look: [1, 0.3], rim: { color: M.rim, dir: [-1, -0.4], w: 4.5 } });
    if (t > 1.3) FX.rings(g, car.handle[0], car.handle[1], t, { count: 2, r0: 20, r1: 110, color: LIME, a: 0.6 });
  });
  FX.dust(g, t, { count: 30, color: '#d8ffe0', a: 0.25 });
}});

// s02 — "Fingernägel, Ringe, Schlüssel." Makro, Kratzer kommen mit jedem Wort dazu
registerShot('s02', { draw(g, t, info) {
  const M = mood('night'), gt = info.globalT;
  const w1 = wordTime('Fingernägel'), w2 = wordTime('Ringe'), w3 = wordTime('Schlüssel');
  const sc = gt < w2 ? 0.3 * prog(gt, w1, w1 + 0.6) : gt < w3 ? 0.3 + 0.25 * prog(gt, w2, w2 + 0.3) : 0.55 + 0.25 * prog(gt, w3, w3 + 0.5);
  const [sx, sy] = shake(gt, [w1, w2, w3].some((w) => gt > w && gt < w + 0.15) ? 8 : 0, 30);
  g.save(); g.translate(sx, sy);
  panelMacro(g, t, M, { scratches: sc, z: 1 + 0.05 * t });
  g.restore();
  const ys = [E.H * 0.24, E.H * 0.31, E.H * 0.38];
  label(g, 'FINGERNÄGEL', E.W / 2, ys[0], pop(gt, w1), LIME, 70);
  label(g, 'RINGE', E.W / 2, ys[1], pop(gt, w2), LIME, 70);
  label(g, 'SCHLÜSSEL', E.W / 2, ys[2], pop(gt, w3), LIME, 70);
}});

// s03 — "Jeden Tag ein paar Kratzer mehr." Tageszähler läuft, Kratzer werden dichter
registerShot('s03', { draw(g, t, info) {
  const M = mood('night'), k = t / info.dur;
  panelMacro(g, t, M, { scratches: 0.8 + 0.2 * k, z: 1.08 + 0.12 * ease.inOut(k) });
  veil(g, '#000', 0.15);
  const day = Math.max(1, Math.floor(1 + 364 * ease.in(k)));
  text(g, 'TAG', E.W / 2, E.H * 0.24, { size: 44, color: S().ui.cream || '#f2ffe8', font: FONTS.ui, weight: 900, spacing: 6 });
  text(g, String(day), E.W / 2, E.H * 0.31, { size: 150, color: LIME, font: FONTS.ui, weight: 900, glow: 30, glowColor: alpha(LIME, 0.6) });
}});

// s04 — "Polieren trägt eine hauchdünne Schicht Klarlack ab" Blueprint-Querschnitt
registerShot('s04', { draw(g, t, info) {
  UI.blueprint(g, { grid: 60, a: 0.08 });
  const ui = S().ui, bp = ui.blueprint, gt = info.globalT;
  const x0 = 90, x1 = E.W - 90, top = E.H * 0.36;
  const layers = [['KLARLACK', 180, alpha(bp, 0.18)], ['BASISLACK', 130, alpha(LIME, 0.22)], ['GRUNDIERUNG', 110, alpha(bp, 0.1)], ['BLECH', 110, alpha('#9aa', 0.15)]];
  const cam = 1 + 0.04 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(cam, cam); g.translate(-E.W / 2, -E.H / 2);
  const cut = 32 * ease.inOut(prog(gt, wordTime('ab'), wordTime('ab') + 0.6)); // abgetragene Dicke
  let y = top;
  layers.forEach(([n, h, c], i) => {
    const yy = i === 0 ? y + cut : y, hh = i === 0 ? h - cut : h;
    g.fillStyle = c; g.fillRect(x0, yy, x1 - x0, hh); g.strokeStyle = alpha(bp, 0.8); g.lineWidth = 2; g.strokeRect(x0, yy, x1 - x0, hh);
    text(g, n, x0 + 24, yy + hh / 2, { size: 42, color: i === 1 ? LIME : bp, font: FONTS.ui, weight: 900, align: 'left', spacing: 2, alpha: clamp(prog(t, 0.2 + i * 0.15, 0.5 + i * 0.15)) });
    y += h;
  });
  // Kratzer als Kerben im Klarlack
  const notch = 30 * (1 - ease.inOut(prog(gt, wordTime('ab'), wordTime('ab') + 0.6)));
  g.fillStyle = ui.bpBg;
  for (let i = 0; i < 6; i++) { const nx = x0 + 120 + i * 140; g.beginPath(); g.moveTo(nx - 18, top + cut - 1); g.lineTo(nx, top + cut + notch); g.lineTo(nx + 18, top + cut - 1); g.closePath(); g.fill(); }
  // Polierpad fährt über die Oberfläche
  const px = lerp(x0 - 40, x1 + 40, ease.inOut(prog(gt, wordTime('Polieren'), wordTime('ab') + 0.5)));
  rr(g, px - 110, top - 120 + cut, 220, 110, 30); g.fillStyle = alpha(LIME, 0.85); g.fill();
  rr(g, px - 40, top - 230 + cut, 80, 120, 16); g.fillStyle = shade('#1c2a24', 0.2); g.fill();
  FX.rings(g, px, top + cut, t, { count: 2, r0: 30, r1: 160, color: LIME, a: 0.4 });
  g.restore();
  UI.callout(g, t, { at: [E.W * 0.7, top + 8], to: [E.W * 0.62, top - 300], str: 'HAUCHDÜNN', color: LIME, size: 44, start: wordTime('hauchdünne') - info.shot.start });
}});

// s05 — "bis feine Kratzer verschwinden." Pad wischt, dahinter glänzt der Lack
registerShot('s05', { draw(g, t, info) {
  const M = mood('night'), k = ease.inOut(prog(t, 0.1, info.dur - 0.3));
  const p = panelMacro(g, t, M, { scratches: 0.85, clean: k, z: 1.1 - 0.06 * t });
  const px = p.cleanX;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, px - 240, 0, px, 0, [alpha('#ffffff', 0), alpha('#ffffff', 0.18)]); g.fillRect(px - 240, 0, 240, E.H); g.restore();
  circle(g, px + 40, E.H * 0.47, 190, alpha(LIME, 0.9)); circle(g, px + 40, E.H * 0.47, 120, shade(LIME, -0.35)); circle(g, px + 40, E.H * 0.47, 30, '#111');
  FX.rings(g, px + 40, E.H * 0.47, t, { count: 3, r0: 190, r1: 330, color: LIME, a: 0.35, speed: 2.2 });
  if (k > 0.95) FX.sparkle(g, E.W * 0.38, E.H * 0.42, 60, '#ffffff', clamp((t - info.dur + 0.5) / 0.3));
}});

// s06 — "Dieses Model Y stand vier Tage bei uns in der Halle." Halle, Profi poliert, Badge 4 TAGE
registerShot('s06', { draw(g, t, info) {
  const cam = { z: 1.2 - 0.1 * ease.inOut(t / info.dur), x: -40 + 60 * ease.inOut(t / info.dur), y: -80 };
  const { GY, CX, M } = hall(g, t, cam);
  layer(g, cam, 1, (g) => {
    carSide(g, CX + 40, GY, 0.95, M, { rim: '#fbfff0' });
    const sway = Math.sin(t * 5) * 20;
    drawFigure(g, { x: CX - 330 + sway * 0.2, y: GY, s: 1.25, facing: 1, outfit: PROFI, pose: breathe({ ...POSES.reach }, t), expr: 'determined', rim: { color: '#fbfff0', dir: [0, -1], w: 4.5 } });
    circle(g, CX - 205 + sway, GY - 175, 26, LIME);
  });
  FX.dust(g, t, { count: 40, color: '#fbfff0', a: 0.3 });
  const gt = info.globalT, wb = wordTime('besser');
  label(g, 'MODEL Y', E.W / 2, E.H * 0.36, pop(gt, wordTime('Model')), '#f2ffe8', 64);
  const k = pop(gt, wb);
  if (k > 0) { g.save(); g.translate(E.W / 2, E.H * 0.44); g.scale(k, k);
    rr(g, -290, -75, 580, 150, 75); g.fillStyle = 'rgba(6,17,12,.85)'; g.fill(); g.strokeStyle = LIME; g.lineWidth = 4; g.stroke();
    text(g, 'VIEL BESSER', 0, 4, { size: 76, color: LIME, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(LIME, 0.5) }); g.restore();
    const sx = lerp(E.W * 0.2, E.W * 0.95, ease.inOut(prog(gt, wb, wb + 0.8)));
    FX.sparkle(g, sx, E.H * 0.6, 70, '#ffffff', 0.9); FX.lensStreak(g, sx, E.H * 0.6, 600, '#fbfff0', 0.3); }
}});

// Foto-Rahmen für Vorher/Nachher (bewusste Ausnahme: echtes Beweisfoto)
function photo(g, img, t, str, color) {
  g.fillStyle = '#050908'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const w = E.W * 1.75, h = w * img.height / img.width, z = 1.0 + 0.06 * t;
  g.save(); g.beginPath(); g.rect(0, E.H * 0.27, E.W, E.H * 0.56); g.clip(); g.translate(E.W / 2, E.H * 0.55); g.scale(z, z);
  g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
    const k = ease.outBack(clamp(t / 0.3));
  g.save(); g.translate(E.W / 2, E.H * 0.2); g.scale(k, k);
  rr(g, -210, -60, 420, 120, 60); g.fillStyle = color; g.fill(); g.strokeStyle = LIME; g.lineWidth = 4; g.stroke();
  text(g, str, 0, 4, { size: 66, color: color === LIME ? '#09090a' : '#f2ffe8', font: FONTS.ui, weight: 900 }); g.restore();
}
registerShot('s07', { draw(g, t) { photo(g, IMG.vorher, t, 'VORHER', '#09090a'); } });
registerShot('s08', { draw(g, t) { photo(g, IMG.nachher, t, 'NACHHER', LIME); if (t < 0.25) veil(g, '#ffffff', 0.5 * (1 - t / 0.25)); } });

// s09 — "Carcura in Walterschen." Logo baut sich in der Halle auf
registerShot('s09', { draw(g, t, info) {
  blurLayer(g, 12, (g) => hall(g, t, { z: 1.3, y: -60 })); veil(g, '#050908', 0.5);
  const k = ease.out(clamp(t / 0.6)), w = E.W * 0.78, h = w * IMG.logo.height / IMG.logo.width;
  g.save(); g.globalAlpha = k; g.translate(E.W / 2, E.H * 0.38); g.scale(0.9 + 0.1 * k + 0.02 * t, 0.9 + 0.1 * k + 0.02 * t);
  g.drawImage(IMG.logo, -w / 2, -h / 2, w, h); g.restore();
  const kw = pop(info.globalT, wordTime('Walterschen'));
  label(g, 'WALTERSCHEN', E.W / 2, E.H * 0.38 + h / 2 + 90, kw, LIME, 60);
  FX.lensStreak(g, E.W / 2, E.H * 0.38, E.W * 1.4, LIME, 0.2 * k);
}});

// s10 — "Schick uns ein Foto," Kunde fotografiert seine Griffmulde
registerShot('s10', { draw(g, t, info) {
  const M = mood('night');
  blurLayer(g, 14, (g) => street(g, t, { z: 1.6, x: 100, y: -200 })); veil(g, '#050908', 0.35);
  const r = 300 * (1 + 0.04 * t);
  bigFace(g, E.W * 0.42, E.H * 0.62, r, { outfit: KUNDE, expr: info.globalT > wordTime('glänzt') ? 'smile' : 'thinking', look: [0.8, -0.2], rimColor: M.rim, rimSide: 1 });
  // Handy
  const px = E.W * 0.74, py = E.H * 0.42;
  rr(g, px - 120, py - 220, 240, 440, 34); g.fillStyle = '#0a0c0b'; g.fill(); g.strokeStyle = alpha(M.rim, 0.8); g.lineWidth = 4; g.stroke();
  g.save(); rr(g, px - 104, py - 200, 208, 400, 22); g.clip(); g.drawImage(IMG.vorher, px - 250, py - 200, 500, 400 * 1.0); g.restore();
  const gl = wordTime('glänzt');
  if (info.globalT > gl) FX.sparkle(g, px - 40, py - 80, 90 * ease.outBack(clamp((info.globalT - gl) / 0.3)), '#ffffff', 0.95);
  label(g, 'POLITUR?', E.W / 2, E.H * 0.2, pop(info.globalT, wordTime('Politur')), LIME, 84);
}});

// s11 — "Tipp unten auf Angebot anfordern und sichere dir deinen Termin. Carcura in Walterschen." Endkarte passend zum Anzeigen-Button
// Feed zeigt 9:16 als 4:5 (y 0.15–0.85 sichtbar), Stories verdecken unten ~20 % mit dem Button -> alles zwischen 0.16 und 0.76.
registerShot('s11', { draw(g, t, info) {
  const gt = info.globalT;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#06110c', '#050908']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  FX.dust(g, t, { count: 40, color: LIME, a: 0.2 });
  const w = E.W * 0.44, h = w * IMG.logo.height / IMG.logo.width;
  g.save(); g.globalAlpha = ease.out(clamp(t / 0.4)); g.drawImage(IMG.logo, E.W / 2 - w / 2, E.H * 0.17, w, h); g.restore();
  // Formular-Karte: drei Felder haken sich nacheinander ab (wie das Sofort-Formular der Anzeige)
  const fk = pop(t, 0.1);
  if (fk > 0) { g.save(); g.translate(E.W / 2, E.H * 0.44); g.scale(fk, fk);
    rr(g, -400, -175, 800, 350, 30); g.fillStyle = 'rgba(14,34,26,.95)'; g.fill(); g.strokeStyle = alpha(LIME, 0.5); g.lineWidth = 3; g.stroke();
    [['Fahrzeug', 'Model Y'], ['Leistung', 'Politur + Keramik'], ['Telefon', '••• ••• ••']].forEach(([l, v], i) => {
      const yy = -110 + i * 110, on = t > 0.3 + i * 0.5;
      text(g, l, -360, yy, { size: 34, color: '#8fb8a0', font: FONTS.ui, weight: 900, align: 'left' });
      text(g, on ? v : '', -110, yy, { size: 40, color: '#f2ffe8', font: FONTS.ui, weight: 900, align: 'left' });
      circle(g, 330, yy, 26, on ? LIME : alpha('#ffffff', 0.12));
      if (on) { g.strokeStyle = '#09090a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(318, yy); g.lineTo(328, yy + 10); g.lineTo(344, yy - 10); g.stroke(); }
    }); g.restore(); }
  // CTA = gleicher Wortlaut wie der Anzeigen-Button
  const c = pop(gt, wordTime('Angebot'));
  if (c > 0) { g.save(); g.translate(E.W / 2, E.H * 0.63); g.scale(c, c);
    rr(g, -420, -72, 840, 144, 72); g.fillStyle = LIME; g.fill();
    text(g, 'ANGEBOT ANFORDERN', 0, 4, { size: 60, color: '#09090a', font: FONTS.ui, weight: 900, spacing: 1 }); g.restore(); }
  const k = clamp((gt - wordTime('Tipp')) / 0.4);
  if (k > 0) { const bob = Math.sin(t * 6) * 12;
    text(g, 'Button unten antippen', E.W / 2, E.H * 0.705, { size: 44, color: '#f2ffe8', font: FONTS.ui, weight: 900, alpha: k });
    g.save(); g.globalAlpha = k; g.strokeStyle = LIME; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
    g.moveTo(E.W / 2 - 30, E.H * 0.735 + bob); g.lineTo(E.W / 2, E.H * 0.758 + bob); g.lineTo(E.W / 2 + 30, E.H * 0.735 + bob); g.stroke(); g.restore(); }
  label(g, 'WALTERSCHEN', E.W / 2, E.H * 0.17 + h + 40, pop(gt, wordTime('Walterschen')), LIME, 44);
}});

// Keramik-Bühne: Auto in der dunklen Halle, eigene Kamera
function keramikBuehne(g, t, cam, coat) {
  const { GY, CX, M } = hall(g, t, cam);
  let c; layer(g, cam, 1, (g) => { carSide(g, CX, GY, 0.82, M, { rim: '#fbfff0', coat }); });
  return { GY, CX, M };
}

// s12 — "Oder willst du den Lack direkt bis zu fünf Jahre schützen?"
registerShot('s12', { draw(g, t, info) {
  const k = t / info.dur, cam = { z: 1.0 + 0.08 * ease.inOut(k), x: 30 - 60 * ease.inOut(k), y: 60 };
  keramikBuehne(g, t, cam, 0);
  FX.dust(g, t, { count: 40, color: '#fbfff0', a: 0.3 });
  const gt = info.globalT, kb = pop(gt, wordTime('fünf'));
  label(g, 'KERAMIK?', E.W / 2, E.H * 0.24, pop(gt, wordTime('Oder')), '#f2ffe8', 70);
  if (kb > 0) { g.save(); g.translate(E.W / 2, E.H * 0.34); g.scale(kb, kb);
    rr(g, -330, -85, 660, 170, 85); g.fillStyle = 'rgba(6,17,12,.85)'; g.fill(); g.strokeStyle = LIME; g.lineWidth = 4; g.stroke();
    text(g, 'BIS ZU 5 JAHRE', 0, 4, { size: 76, color: LIME, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(LIME, 0.5) }); g.restore();
    text(g, 'Schutz laut Hersteller, je nach Pflege', E.W / 2, E.H * 0.34 + 120, { size: 34, color: '#f2ffe8', font: FONTS.ui, weight: 900, alpha: clamp((gt - wordTime('fünf') - 0.3) / 0.4) }); }
}});

// s14 — "Dann tragen wir gern noch eine Keramikversiegelung auf." Film zieht über das Auto
registerShot('s14', { draw(g, t, info) {
  const gt = info.globalT, w0 = wordTime('Keramikversiegelung') - 0.4, coat = ease.inOut(prog(gt, w0, w0 + 1.8));
  const k = t / info.dur, cam = { z: 1.1 - 0.04 * ease.inOut(k), x: -30 + 50 * k, y: 60 };
  keramikBuehne(g, t, cam, coat);
  label(g, 'KERAMIKVERSIEGELUNG', E.W / 2, E.H * 0.3, pop(gt, wordTime('Keramikversiegelung')), LIME, 66);
  if (coat >= 1) FX.sparkle(g, E.W * 0.62, E.H * 0.56, 70, '#ffffff', clamp((gt - w0 - 1.8) / 0.3));
}});

// s13 — "Wasser und Dreck finden darauf kaum Halt." Regen + Schmutz prallen ab und laufen weg
registerShot('s13', { draw(g, t, info) {
  const k = t / info.dur, cam = { z: 1.6 + 0.08 * ease.inOut(k), x: -40, y: 220 };
  const { GY, CX } = keramikBuehne(g, t, cam, 1);
  FX.rain(g, t, { a: 0.25 });
  const gt = info.globalT, dirtOn = gt > wordTime('Dreck') - 0.1;
  layer(g, cam, 1, (g) => {
    for (let i = 0; i < 46; i++) {
      const dirt = i % 3 === 0; if (dirt && !dirtOn) continue;
      const per = 1.1 + (i % 5) * 0.12, ph = ((t + i * 0.37) % per) / per;
      const sx = CX - 400 + ((i * 197) % 800);
      const top = carTopY(sx, CX, GY, 0.82); if (top === null) continue;
      const hitP = 0.55;
      if (ph < hitP) { const yy = lerp(top - 900, top, ph / hitP);
        if (dirt) circle(g, sx, yy, 9, '#7a5530'); else seg(g, [[sx, yy - 34], [sx, yy]], 6, alpha('#dff0ff', 0.95)); }
      else { const q = (ph - hitP) / (1 - hitP), dir = i % 2 ? 1 : -1, bx = sx + dir * q * 140;
        const by = (carTopY(bx, CX, GY, 0.82) ?? top) - 6 - Math.sin(Math.min(1, q * 3) * Math.PI) * 40 + q * q * 60;
        if (dirt) circle(g, bx, by, 8 * (1 - q * 0.5), alpha('#7a5530', 1 - q));
        else { circle(g, bx, by, 10 * (1 - q * 0.4), alpha('#e6f4ff', 0.95 * (1 - q))); circle(g, bx - 2, by - 2, 2.5, alpha('#ffffff', 1 - q)); }
        if (q < 0.15) FX.rings(g, sx, top, q * 4, { count: 1, r0: 4, r1: 30, color: '#e6f4ff', a: 0.5 }); }
    }
  });
  label(g, 'WASSER', E.W * 0.3, E.H * 0.22, pop(gt, wordTime('Wasser')), '#cfe8ff', 60);
  label(g, 'DRECK', E.W * 0.7, E.H * 0.22, pop(gt, wordTime('Dreck')), '#e0b07a', 60);
  label(g, 'KAUM HALT', E.W / 2, E.H * 0.3, pop(gt, wordTime('kaum')), LIME, 76);
}});
