// Carcura Logo-Entwurf 2026 (Konzept). Seitenvertrag motion-design: renderAt(t), TOTAL, ready, EVENTS.
// window.CFG = { w, h, mode: 'hero' | 'alpha' | 'flat', ink: '#fff' }
const CFG = window.CFG, W = CFG.w, H = CFG.h, q = new URLSearchParams(location.search), SCALE = parseFloat(q.get('scale') || '1');
const cv = document.getElementById('c'); cv.width = W * SCALE; cv.height = H * SCALE; const ctx = cv.getContext('2d');
const YEL = '#E8F320', BG = '#09090A', GREY = '#A9ADB5';
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, b) => clamp01((t - a) / (b - a));
const outExpo = k => (k = clamp01(k)) >= 1 ? 1 : 1 - Math.pow(2, -10 * k), outQuint = k => 1 - Math.pow(1 - clamp01(k), 5);
const outCubic = k => 1 - Math.pow(1 - clamp01(k), 3), inOutCubic = k => { k = clamp01(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const sine = k => .5 - .5 * Math.cos(Math.PI * clamp01(k));
function rng(s) { return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); }

const T = { dot: 0.05, draw: 0.2, drawEnd: 1.55, shoulder: 0.85, shoulderEnd: 1.6, fly: 1.5, flyEnd: 1.9, word: 1.35, wordEnd: 2.35,
  tag: 2.15, sheen: 2.85, END: 4.4 };
window.EVENTS = [{ name: 'dot', t: T.dot }, { name: 'draw', t: T.draw }, { name: 'star', t: T.flyEnd }, { name: 'word', t: T.word }, { name: 'sheen', t: T.sheen }];

// ---------- Geometrie im Logo-Raum (1000 breit) ----------
const ROOF = [[30, 268], [45, 210], [90, 178], [190, 160], [300, 138], [420, 108], [520, 110], [610, 112], [670, 138], [735, 168], [840, 176], [930, 200], [975, 268]];
const SHOULDER = [[360, 172], [520, 178], [640, 177], [735, 168]];
const STAR = [812, 96], STAR_R = 30;
function flatten(P, n = 60) { const out = []; for (let i = 0; i + 3 < P.length; i += 3) { const [a, b, c, d] = [P[i], P[i + 1], P[i + 2], P[i + 3]];
  for (let k = (i ? 1 : 0); k <= n; k++) { const u = k / n, v = 1 - u; out.push([v*v*v*a[0] + 3*v*v*u*b[0] + 3*v*u*u*c[0] + u*u*u*d[0], v*v*v*a[1] + 3*v*v*u*b[1] + 3*v*u*u*c[1] + u*u*u*d[1]]); } }
  const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1])); return { p: out, len, L: len[len.length - 1] }; }
const RF = flatten(ROOF), SF = flatten(SHOULDER);
function at(F, d) { let i = 1; while (i < F.len.length - 1 && F.len[i] < d) i++; const k = (d - F.len[i - 1]) / Math.max(1e-6, F.len[i] - F.len[i - 1]);
  return [lerp(F.p[i - 1][0], F.p[i][0], clamp01(k)), lerp(F.p[i - 1][1], F.p[i][1], clamp01(k))]; }
function partial(c, F, k) { if (k <= 0) return; const d = F.L * k; c.beginPath(); c.moveTo(F.p[0][0], F.p[0][1]);
  for (let i = 1; i < F.p.length && F.len[i] <= d; i++) c.lineTo(F.p[i][0], F.p[i][1]); const e = at(F, d); c.lineTo(e[0], e[1]); }

// Layout: Logo-Block mittig
const LW = Math.min(W * (W > H ? 0.56 : 0.84), H * 1.2), S = LW / 1000;
let FS = 238; const CAP_TOP = 212; let TAG_Y = 520;
function fitText() { const c = document.createElement('canvas').getContext('2d'); c.font = `600 100px Clash`; c.letterSpacing = '4.5px'; const w = c.measureText('CARCURA').width; FS = 100 * 830 / w; TAG_Y = CAP_TOP + FS * 0.72 + 95; }            // im Logo-Raum
const BLOCK_H = 560, OX = W / 2 - LW / 2, OY = H / 2 - (BLOCK_H * S) / 2 - (CFG.mode === 'hero' && W > H ? 40 : 0);

const off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; const o = off.getContext('2d');
const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; const tc = tmp.getContext('2d');
const pr = rng(5), PARTS = Array.from({ length: 40 }, () => ({ x: pr() * W, y: pr() * H, r: 1.5 + pr() * 4, v: 6 + pr() * 18, a: .05 + pr() * .14, ph: pr() * 6.28, yel: pr() < .3 }));

function star(c, x, y, r, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); const b = a + Math.PI / 4; c.quadraticCurveTo(Math.cos(b) * r * .12, Math.sin(b) * r * .12, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
  c.closePath(); c.fill(); c.restore(); }

function wordmark(c, t, flat) {
  const k = flat ? 1 : outQuint(prog(t, T.word, T.wordEnd)); if (k <= 0) return;
  c.save(); c.font = `600 ${FS}px Clash`; c.letterSpacing = (FS * 0.045) + 'px'; c.textBaseline = 'alphabetic'; c.textAlign = 'center';
  const base = CAP_TOP + FS * 0.72;
  // Lichtband-Maske: Schrift wird von links nach rechts freigelegt
  const wipe = flat ? 2000 : lerp(-200, 1250, inOutCubic(prog(t, T.word, T.wordEnd - 0.15)));
  c.beginPath(); c.rect(-300, -300, wipe + 300, 1600); c.clip();
  const g = c.createLinearGradient(0, CAP_TOP, 0, base);
  if (flat) { g.addColorStop(0, CFG.ink); g.addColorStop(1, CFG.ink); }
  else { g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#ECEDEF'); g.addColorStop(.53, '#AEB2BA'); g.addColorStop(.75, '#D8DADF'); g.addColorStop(1, '#F7F7F8'); }
  c.fillStyle = g; c.globalAlpha = flat ? 1 : k; const dy = flat ? 0 : (1 - k) * 14;
  if (!flat) c.filter = `blur(${((1 - k) * 8).toFixed(1)}px)`;
  c.fillText('CARCURA', 500 + FS * 0.0225, base + dy); c.filter = 'none';
  // Chrom-Glanz
  if (!flat) { const ks = prog(t, T.sheen, T.sheen + .9); if (ks > 0 && ks < 1) { c.globalCompositeOperation = 'source-atop';
    const x = lerp(-150, 1150, inOutCubic(ks)), sg = c.createLinearGradient(x - 90, 0, x + 90, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(0, CAP_TOP - 20, 1000, FS); } }
  c.restore();
  // Tagline
  const kt = flat ? 1 : outQuint(prog(t, T.tag, T.tag + .8)); if (kt <= 0) return;
  c.save(); c.font = `500 ${34}px Satoshi`; c.letterSpacing = (34 * .42) + 'px'; c.textAlign = 'center'; c.globalAlpha = kt;
  c.fillStyle = flat ? CFG.ink : GREY; if (!flat) c.filter = `blur(${((1 - kt) * 6).toFixed(1)}px)`;
  const ty = TAG_Y + (flat ? 0 : (1 - kt) * 10); c.fillText('FAHRZEUGAUFBEREITUNG', 500 + 34 * .21, ty); c.filter = 'none';
  const tw = c.measureText('FAHRZEUGAUFBEREITUNG').width, lx = (1 - kt) * 40;   // feine Linien links/rechts
  c.fillStyle = flat ? CFG.ink : YEL; c.globalAlpha = kt * (flat ? 1 : .9);
  c.fillRect(500 - tw / 2 - 70 + lx, ty - 12, 46, 3); c.fillRect(500 + tw / 2 + 24 - lx + 34 * .21 * 2, ty - 12, 46, 3); c.restore();
}

function car(c, t, flat) {
  const kR = flat ? 1 : outCubic(prog(t, T.draw, T.drawEnd)), kS = flat ? 1 : outCubic(prog(t, T.shoulder, T.shoulderEnd));
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9;
  const g = c.createLinearGradient(0, 100, 1000, 270);
  if (flat) { g.addColorStop(0, CFG.ink); g.addColorStop(1, CFG.ink); } else { g.addColorStop(0, '#C9CCD2'); g.addColorStop(.45, '#FFFFFF'); g.addColorStop(1, '#D9DBE0'); }
  c.strokeStyle = g; if (!flat) { c.shadowColor = 'rgba(255,255,255,.35)'; c.shadowBlur = 18; }
  partial(c, RF, kR); c.stroke(); c.lineWidth = 7; partial(c, SF, kS); c.stroke(); c.restore();
  if (flat) { c.fillStyle = CFG.star || YEL; star(c, STAR[0], STAR[1], STAR_R); return; }
  // Lichtkopf laeuft die Linie entlang, fliegt dann zum Stern und wird zum Stern
  const kDot = outQuint(prog(t, T.dot, T.dot + .3)), kF = inOutCubic(prog(t, T.fly, T.flyEnd));
  let hx, hy; if (t < T.fly) [hx, hy] = at(RF, RF.L * kR);
  else { const [ex, ey] = RF.p[RF.p.length - 1]; const mx = (ex + STAR[0]) / 2 + 90, my = (ey + STAR[1]) / 2;
    const u = kF, v = 1 - u; hx = v*v*ex + 2*v*u*mx + u*u*STAR[0]; hy = v*v*ey + 2*v*u*my + u*u*STAR[1]; }
  const land = prog(t, T.flyEnd - .02, T.flyEnd + .5), pop = land > 0 ? (1 + .35 * Math.sin(Math.PI * clamp01(land * 1.4)) * (1 - land)) : 1;
  const r = lerp(10 * kDot, STAR_R * pop, outCubic(kF)), rot = lerp(-1.2, 0, outCubic(land));
  const tw = 1 + .08 * Math.sin(t * 5.3);                                       // ruhiges Funkeln
  c.save(); c.shadowColor = 'rgba(232,243,32,.9)'; c.shadowBlur = 40 * (1 + (1 - land) * (land > 0 ? 1.5 : 0)); c.fillStyle = YEL;
  if (kF < .6) { c.beginPath(); c.arc(hx, hy, r * .45 + 4 * kDot, 0, 6.283); c.fill(); } else star(c, hx, hy, r * (kF >= 1 ? tw : 1), rot);
  c.restore();
  if (land > 0 && land < 1) { c.save(); c.globalAlpha = (1 - land) * .8; c.strokeStyle = YEL; c.lineWidth = 3; c.beginPath(); c.arc(STAR[0], STAR[1], 20 + outCubic(land) * 110, 0, 6.283); c.stroke(); c.restore(); }
}

function logo(c, t, flat) { c.save(); c.setTransform(SCALE * S, 0, 0, SCALE * S, SCALE * OX, SCALE * OY); car(c, t, flat); wordmark(c, t, flat); c.restore(); }

let NOISE; function makeNoise() { NOISE = document.createElement('canvas'); NOISE.width = 512; NOISE.height = 512; const g = NOISE.getContext('2d'), d = g.createImageData(512, 512), r = rng(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  if (CFG.mode === 'flat') { if (CFG.bg) { ctx.fillStyle = CFG.bg; ctx.fillRect(0, 0, cv.width, cv.height); } logo(ctx, CFG.END_T ?? T.END, true); return; }
  if (CFG.mode === 'alpha') { logo(ctx, t, false); return; }
  // hero: Hintergrund, ein Licht, Lichtpunkte, Logo + Spiegelung, Korn
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * .3, H * .1, 0, W * .3, H * .1, Math.max(W, H)); g.addColorStop(0, 'rgba(255,236,205,.13)'); g.addColorStop(.5, 'rgba(255,236,205,.03)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const fade = clamp01(t / .8);
  for (const p of PARTS) { const y = ((p.y - t * p.v) % H + H) % H, x = p.x + Math.sin(t * .5 + p.ph) * 10; ctx.globalAlpha = p.a * fade; ctx.fillStyle = p.yel ? YEL : '#fff'; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill(); }
  ctx.globalAlpha = 1;
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height); logo(o, t, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, 0, 0);
  ctx.globalAlpha = .04; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(NOISE, 0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}
window.TOTAL = T.END; window.renderAt = t => render(t);
window.ready = Promise.all([document.fonts.load('600 80px Clash'), document.fonts.load('500 40px Satoshi')]).then(() => { fitText(); makeNoise();
  if (q.has('t')) render(parseFloat(q.get('t'))); else (function tick(n) { render((n / 1000) % T.END); requestAnimationFrame(tick); })(0); return true; });
