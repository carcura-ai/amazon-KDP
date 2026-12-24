// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 13 – Die Tote, die ihren Mörder nennt (≈44 s, „Wahr oder erfunden?“)
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = { zurueck: s(3), wer: s(6), wuetend: s(37), naechte: s(44), kam: s(47), zu: s(50), genick: s(59), dreht: s(62), einmal: s(66), herum: e(68), grab: s(81), offen: s(82), bruch: s(86), lebenslang: s(90), frage: s(91), frei: s(96), ende: e(97) };
// harte Treffer: Kamerawackler + Licht (Hook, Wut, vierte Nacht, Sargdeckel, Gitter, Schluss)
export const HITS = [0.35, T.wer, T.wuetend, T.zu, T.offen, T.bruch, T.lebenslang, T.frei];
// vier Nächte, vier Sprünge näher
export const NIGHTS = [s(44) - 0.08, s(46), s(48), s(50)];
const SHOT_WORDS = [0, 5, 10, 13, 21, 26, 34, 38, 44, 52, 54, 61, 69, 74, 80, 83, 87, 91];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const sprog = (t: number, a: number, b: number) => smooth(prog(t, a, b));
export type V3 = [number, number, number];
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cutAt = (t: number) => (Math.floor(t * FPS) + 0.5) / FPS;

let CUTS_: number[] | null = null;
export const CUTS = () => (CUTS_ ??= SHOT_WORDS.map((i) => (i === 0 ? 0 : cutAt(s(i) - 0.08))));
export const shotNo = (t: number) => { const c = CUTS(); let n = 1; for (let i = 0; i < c.length; i++) if (t >= c[i]) n = i + 1; return n; };
export const cutOf = (n: number) => (n > CUTS().length ? DURATION : CUTS()[n - 1]);

// ---------- die Orte ----------
// FRIEDHOF um den Ursprung: Grab x ±0.45, z -0.95…0.95, Stein bei z -1.25, Kapelle hinten
// FARM (200), DIELE mit Treppe (400), SCHLAFZIMMER der Mutter (600), STAATSANWALT (800), ZELLE (1000), GUTACHTEN (1200)
const P = (o: number) => (x: number, y: number, z: number): V3 => [o + x, y, z];
export const FA = P(200), DI = P(400), SZ = P(600), BU = P(800), ZE = P(1000), GU = P(1200);

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'diele' | 'zimmer' | 'abend' | 'buero' | 'zelle' | 'papier';
const TOD: Tod[] = ['nacht', 'nacht', 'nacht', 'diele', 'diele', 'diele', 'diele', 'abend', 'zimmer', 'zimmer', 'diele', 'zimmer', 'buero', 'nacht', 'nacht', 'papier', 'zelle', 'nacht'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#C0F0E8', sunI: 1.35, hemiTop: '#5AA0A0', hemiBot: '#2E4038', hemi: 0.85, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 0.7, az: 0.7, exp: 1.35, fogNear: 12, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#A0E0E0', ambI: 0.5, win: 0 },
  diele: { sun: '#FFD8A0', sunI: 0.25, hemiTop: '#B08858', hemiBot: '#4A3424', hemi: 0.7, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 1.0, az: 0.4, exp: 1.35, fogNear: 14, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#FFD0A0', ambI: 0.5, win: 0 },
  zimmer: { sun: '#A0C8FF', sunI: 0.3, hemiTop: '#6A80B8', hemiBot: '#3A3448', hemi: 0.75, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 1.0, az: 0.4, exp: 1.35, fogNear: 14, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#B0C8F0', ambI: 0.5, win: 0 },
  abend: { sun: '#FFB070', sunI: 2.0, hemiTop: '#B090A8', hemiBot: '#7A6A50', hemi: 0.85, zen: '#6A6090', hor: '#F0A878', fog: '#D09880', elev: 0.35, az: 0.9, exp: 1.05, fogNear: 14, fogFar: 70, cover: 0, belly: '#0A1020', amb: '#FFD0B0', ambI: 0.55, win: 0 },
  buero: { sun: '#FFE0B0', sunI: 0.4, hemiTop: '#C0A070', hemiBot: '#4A3424', hemi: 0.75, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 1.0, az: 0.4, exp: 1.3, fogNear: 14, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#FFE0B0', ambI: 0.5, win: 0 },
  zelle: { sun: '#C0D8F0', sunI: 0.4, hemiTop: '#8098B0', hemiBot: '#3A4048', hemi: 0.75, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 1.0, az: 0.4, exp: 1.3, fogNear: 14, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#C0D8F0', ambI: 0.5, win: 0 },
  papier: { sun: '#FFE8C8', sunI: 0.8, hemiTop: '#D0B890', hemiBot: '#5A4430', hemi: 0.7, zen: '#0E3040', hor: '#3A8088', fog: '#1E5058', elev: 1.1, az: -0.5, exp: 1.15, fogNear: 14, fogFar: 60, cover: 0, belly: '#0A1020', amb: '#FFE8C8', ambI: 0.5, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// Bahnen (Welt und Besetzung nutzen dieselben)
export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];
export const hitK = (t: number, d = 0.35) => { let k = 0; for (const h of HITS) { const u = t - h; if (u >= 0 && u < d) k = Math.max(k, 1 - u / d); } return k; };
export const night = (t: number) => { let k = 0; for (let i = 0; i < NIGHTS.length; i++) if (t >= NIGHTS[i]) k = i; return k; };
export const headTurn = (t: number) => { const a = 0.9 * sprog(t, T.dreht, T.dreht + 0.8); return a + (Math.PI * 2 - 0.9) * sprog(t, T.einmal - 0.1, T.herum); };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 HOOK: sie steigt aus dem Grab
    { t: 0, p: [0.5, 0.75, 4.6], l: [0, 1.0, 0], f: 40, cut: true, ap: 9 },
    { t: end(1), p: [0.15, 0.9, 3.3], l: [0, 1.05, 0], f: 40, ap: 9 },
    // 2 ihr Gesicht, dann zeigt sie auf uns
    { t: c(2), p: [0.0, 1.2, 1.9], l: [0, 1.22, 0], f: 40, cut: true, ap: 12 },
    { t: T.wer - 0.1, p: [0.0, 1.2, 1.5], l: [0, 1.22, 0], f: 40, ap: 12 },
    { t: T.wer + 0.15, p: [0.1, 1.05, 2.5], l: [0, 1.1, 0], f: 40, ap: 10 },
    { t: end(2), p: [0.1, 1.05, 2.3], l: [0, 1.1, 0], f: 40, ap: 10 },
    // 3 die Farm
    { t: c(3), p: FA(5.5, 4.2, 15), l: FA(0, 2.2, 0), f: 40, cut: true, ap: 6 },
    { t: end(3), p: FA(2.2, 1.4, 9), l: FA(0, 1.9, 0), f: 40, ap: 6 },
    // 4 am Fuß der Treppe: das Laken, der Arzt
    { t: c(4), p: DI(-1.3, 1.9, 5.8), l: DI(0.05, 0.85, -0.2), f: 40, cut: true, ap: 8 },
    { t: end(4), p: DI(0.2, 1.35, 4.9), l: DI(0.05, 0.8, -0.2), f: 40, ap: 8 },
    // 5 der Arzt schreibt
    { t: c(5), p: DI(-0.5, 0.95, 1.9), l: DI(-0.75, 0.9, -0.3), f: 40, cut: true, ap: 10 },
    { t: end(5), p: DI(-0.65, 0.95, 1.55), l: DI(-0.75, 0.92, -0.3), f: 40, ap: 10 },
    // 6 er beugt sich zum Laken, der Mann schaut zu
    { t: c(6), p: DI(0.6, 0.95, 4.2), l: DI(0.15, 0.7, -0.3), f: 40, cut: true, ap: 9 },
    { t: end(6), p: DI(0.35, 0.9, 3.5), l: DI(0.2, 0.72, -0.3), f: 40, ap: 9 },
    // 7 der Mann wird wütend
    { t: c(7), p: DI(0.85, 0.75, 2.4), l: DI(0.85, 0.9, -0.2), f: 40, cut: true, ap: 10 },
    { t: T.wuetend, p: DI(0.85, 0.75, 1.7), l: DI(0.85, 0.95, -0.2), f: 40, ap: 10, r: 0.03 },
    { t: T.wuetend + 0.18, p: DI(0.85, 0.85, 0.95), l: DI(0.85, 0.97, -0.2), f: 40, ap: 10, r: -0.09 },
    { t: end(7), p: DI(0.85, 0.85, 0.85), l: DI(0.85, 0.97, -0.2), f: 40, ap: 10, r: -0.07 },
    // 8 die Mutter am Grab
    { t: c(8), p: [2.4, 1.5, 5.6], l: [0, 1.0, -0.4], f: 40, cut: true, ap: 7 },
    { t: end(8), p: [1.3, 1.0, 3.9], l: [0.2, 0.9, -0.4], f: 40, ap: 7 },
    // 9 vier Nächte: jedes Mal näher
    { t: c(9), p: SZ(0.35, 1.2, 4.7), l: SZ(0.1, 0.9, -1.0), f: 40, cut: true, ap: 8 },
    { t: T.zu, p: SZ(0.2, 1.15, 4.3), l: SZ(0.0, 0.95, -1.0), f: 40, ap: 8 },
    { t: end(9), p: SZ(0.15, 1.1, 4.0), l: SZ(0.0, 1.0, -1.0), f: 40, ap: 9 },
    // 10 die Mutter, hinter ihr das Gesicht
    { t: c(10), p: SZ(-0.35, 1.0, 2.4), l: SZ(-0.35, 0.86, 0), f: 40, cut: true, ap: 11 },
    { t: end(10), p: SZ(-0.33, 1.0, 2.0), l: SZ(-0.33, 0.88, 0), f: 40, ap: 11 },
    // 11 sein Schatten an der Wand
    { t: c(11), p: DI(0.5, 0.9, 4.4), l: DI(0.1, 1.05, -1.0), f: 40, cut: true, ap: 8 },
    { t: end(11), p: DI(0.25, 0.8, 3.6), l: DI(0.05, 1.15, -1.0), f: 40, ap: 8, r: 0.06 },
    // 12 der Kopf
    { t: c(12), p: SZ(0.05, 1.15, 2.4), l: SZ(0.05, 1.08, 0), f: 40, cut: true, ap: 10 },
    { t: T.einmal, p: SZ(0.05, 1.2, 1.55), l: SZ(0.05, 1.2, 0), f: 40, ap: 11 },
    { t: T.herum, p: SZ(0.05, 1.2, 1.15), l: SZ(0.05, 1.22, 0), f: 40, ap: 12 },
    { t: end(12), p: SZ(0.05, 1.2, 1.0), l: SZ(0.05, 1.22, 0), f: 40, ap: 12 },
    // 13 beim Staatsanwalt
    { t: c(13), p: BU(1.4, 1.35, 5.4), l: BU(0.0, 0.85, 0), f: 40, cut: true, ap: 8 },
    { t: end(13), p: BU(0.4, 1.15, 4.2), l: BU(0, 0.85, 0), f: 40, ap: 8 },
    // 14 Erde fliegt
    { t: c(14), p: [-0.9, 0.5, 5.8], l: [0, 0.95, 0], f: 40, cut: true, ap: 8, r: 0.05 },
    { t: end(14), p: [0.4, 0.5, 5.0], l: [0, 0.95, 0], f: 40, ap: 8, r: -0.04 },
    // 15 von oben ins Grab, der Deckel fliegt auf
    { t: c(15), p: [0.0, 4.2, 1.9], l: [0, -0.7, -0.05], f: 40, cut: true, ap: 9 },
    { t: T.offen, p: [0.0, 3.0, 1.4], l: [0, -0.7, 0], f: 40, ap: 9 },
    { t: end(15), p: [0.0, 1.9, 0.9], l: [0, -0.8, 0], f: 40, ap: 9, r: 0.08 },
    // 16 das Gutachten
    { t: c(16), p: GU(0.1, 2.0, 0.9), l: GU(0, 0, 0.05), f: 40, cut: true, ap: 10, r: 0.05 },
    { t: end(16), p: GU(0.0, 1.5, 0.6), l: GU(0, 0, 0.0), f: 40, ap: 10, r: -0.02 },
    // 17 das Gitter fällt zu
    { t: c(17), p: ZE(0.2, 1.0, 4.4), l: ZE(0, 0.95, 0), f: 40, cut: true, ap: 9 },
    { t: T.lebenslang, p: ZE(0.05, 0.9, 3.1), l: ZE(0, 0.85, 0), f: 40, ap: 9 },
    { t: end(17), p: ZE(0.0, 0.9, 2.8), l: ZE(0, 0.85, 0), f: 40, ap: 9 },
    // 18 die Frage: sie steht mit dem Rücken zu uns, dann dreht sich nur der Kopf
    { t: c(18), p: [1.2, 1.3, 7.0], l: [0, 1.25, 0], f: 40, cut: true, ap: 8 },
    { t: T.frei - 0.05, p: [0.2, 1.15, 3.9], l: [0, 1.2, 0], f: 40, ap: 9 },
    { t: DURATION, p: [0, 1.2, 2.9], l: [0, 1.36, 0], f: 40, ap: 10 },
  ];
};
let KEYS: Key[] | null = null;
const keys = () => (KEYS ??= K());
const herm = (ks: Key[], t: number, get: (k: Key) => number) => {
  if (t <= ks[0].t) return get(ks[0]);
  if (t >= ks[ks.length - 1].t) return get(ks[ks.length - 1]);
  let i = 0; while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const k0 = ks[i], k1 = ks[i + 1], h = k1.t - k0.t, u = (t - k0.t) / h;
  const d = (j: number) => {
    if (j <= 0 || j >= ks.length - 1) return 0;
    const a = (get(ks[j]) - get(ks[j - 1])) / (ks[j].t - ks[j - 1].t), b = (get(ks[j + 1]) - get(ks[j])) / (ks[j + 1].t - ks[j].t);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const m0 = d(i) * h, m1 = d(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * get(k0) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * get(k1) + (u3 - u2) * m1;
};
const shotOf = (t: number) => { const ks = keys(); let a = 0; for (let i = 0; i < ks.length; i++) if (ks[i].cut && ks[i].t <= t) a = i; let b = ks.length; for (let i = a + 1; i < ks.length; i++) { if (ks[i].cut) { b = i; break; } } return ks.slice(a, b); };
export const shotStart = (t: number) => shotOf(t)[0].t;
export const camAt = (t: number) => {
  const ks = shotOf(t);
  const gg = (f: (k: Key) => number) => herm(ks, t, f);
  // Rückstoß: kurzer Kamerawackler nach jedem Treffer
  let q = 0; for (const g of HITS) { const d = t - g; if (d >= 0 && d < 0.3 && g >= ks[0].t - 0.02) q = Math.max(q, (1 - d / 0.3) ** 2); }
  const j = (i: number) => (rnd(Math.floor(t * FPS) * 7 + i) - 0.5) * 0.07 * q;
  const p: V3 = [gg((k) => k.p[0]) + j(1), gg((k) => k.p[1]) + j(2), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0) + j(3) * 0.4, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.03 };
};

