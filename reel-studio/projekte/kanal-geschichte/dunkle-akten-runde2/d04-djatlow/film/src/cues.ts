// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 04 – Djatlow-Pass (≈56 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1959: s(1), ural: s(9), nacht: s(12), etwas: s(14), schneiden: s(16), rennen: s(23), kaelte: s(27), grad: s(32), jacken: s(34), schuhe: s(37),
  keiner: s(38), zurueck: s(42), naturgewalt: s(47), konnten: e(52), theorien: s(54), yeti: s(56), rakete: s(59), ausser: s(60),
  forscher: s(66), schweiz: s(69), kante: s(78), gegraben: s(82), wind: s(84), schnee: s(86), bricht: s(90), brett: s(93), zelt: s(97),
  kein: s(98), keine: s(100), nur: s(102), kante2: s(104), selbst: s(107), ende: e(108),
};
// erstes Wort jeder Einstellung (13 Einstellungen)
const SHOT_WORDS = [0, 10, 15, 28, 38, 43, 53, 61, 71, 83, 88, 98, 102];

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
// HANG um den Ursprung: das Zelt (First entlang x) auf einer ausgegrabenen Fläche, bergauf (−z) die Kante 0.6 hoch,
// bergab (+z) die Fußspuren zum Wald
export const CUT_Z = -1.25, CUT_H = 0.6;
// AKTE um (200, 0, 0): Tisch mit Akte
export const AK: V3 = [200, 0, 0];
export const AKP = (x: number, y: number, z: number): V3 => [AK[0] + x, y, AK[2] + z];
export const DESK_Y = 0.78;
// STUBE um (400, 0, 0): Pinnwand mit den Theorien, Schreibtisch mit Bildschirm
export const STU: V3 = [400, 0, 0];
export const SU = (x: number, y: number, z: number): V3 => [STU[0] + x, y, STU[2] + z];
// QUERSCHNITT um (600, 0, 0): der Hang von der Seite, wie ein Modell
export const QS: V3 = [600, 0, 0];
export const Q = (x: number, y: number, z: number): V3 => [QS[0] + x, y, QS[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'akte' | 'stube' | 'modell';
const TOD: Tod[] = ['nacht', 'nacht', 'nacht', 'nacht', 'nacht', 'akte', 'stube', 'stube', 'modell', 'modell', 'modell', 'stube', 'nacht'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#8098E0', sunI: 0.6, hemiTop: '#2A3460', hemiBot: '#8090B0', hemi: 0.45, zen: '#040818', hor: '#18244A', fog: '#121A32', elev: 0.7, az: -0.6, exp: 1.4, fogNear: 10, fogFar: 60, cover: 0.2, belly: '#0A1020', amb: '#7080C0', ambI: 0.3, win: 1 },
  akte: { sun: '#FFD8A0', sunI: 0.3, hemiTop: '#3A2A1E', hemiBot: '#120C08', hemi: 0.3, zen: '#0A0806', hor: '#1A120C', fog: '#0E0A08', elev: 1.1, az: 0.3, exp: 1.5, fogNear: 4, fogFar: 14, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.2, win: 0 },
  stube: { sun: '#FFD8A0', sunI: 0.35, hemiTop: '#4A3828', hemiBot: '#1A120C', hemi: 0.35, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.25, win: 0 },
  modell: { sun: '#E8EEFF', sunI: 1.2, hemiTop: '#3A4460', hemiBot: '#141820', hemi: 0.5, zen: '#0A0E18', hor: '#141A28', fog: '#0C1018', elev: 1.0, az: 0.5, exp: 1.3, fogNear: 8, fogFar: 30, cover: 0, belly: '#000000', amb: '#C0CCE8', ambI: 0.4, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Nacht am Hang: das Zelt leuchtet, Berge, Schnee; langsam heran
    { t: c(1), p: [6.0, 3.6, 17], l: [0.5, 1.4, -1], f: 40, cut: true, ap: 6 },
    { t: end(1), p: [5.0, 3.2, 14], l: [0.5, 1.3, -1], f: 40, ap: 6 },
    // 2 „In der Nacht passiert etwas“: näher ans Zelt, das Licht geht aus
    { t: c(2), p: [2.6, 1.6, 8.2], l: [0.3, 0.7, -0.2], f: 40, cut: true, ap: 9 },
    { t: end(2), p: [2.2, 1.5, 7.2], l: [0.3, 0.7, -0.2], f: 40, ap: 9 },
    // 3 „Sie schneiden ihr Zelt von innen auf“: frontal auf die Zeltwand, der Schnitt
    { t: c(3), p: [0.5, 0.8, 4.4], l: [0.35, 0.55, 0.1], f: 40, cut: true, ap: 11 },
    { t: end(3), p: [0.45, 0.75, 3.7], l: [0.35, 0.5, 0.1], f: 40, ap: 12 },
    // 4 „Bei minus 25 Grad. Ohne Jacken. Manche ohne Schuhe.“: tief über den Spuren bergab
    { t: c(4), p: [0.2, 0.45, 1.6], l: [0.0, 0.0, 9], f: 40, cut: true, ap: 10 },
    { t: end(4), p: [0.2, 0.5, 2.6], l: [0.0, -0.2, 10], f: 40, ap: 10 },
    // 5 „Keiner von ihnen kommt zurück“: weit, das Zelt allein, Kamera steigt
    { t: c(5), p: [-9, 3.5, 20], l: [0, 0.6, -1], f: 40, cut: true, ap: 6 },
    { t: end(5), p: [-10, 6.0, 22], l: [0, 0.3, -1], f: 40, ap: 6 },
    // 6 die Akte von oben
    { t: c(6), p: AKP(0, 2.9, 0.3), l: AKP(0, DESK_Y, 0), f: 40, cut: true, ap: 12 },
    { t: end(6), p: AKP(0, 2.6, 0.25), l: AKP(0, DESK_Y, 0), f: 40, ap: 12 },
    // 7 die Theorien an der Pinnwand
    { t: c(7), p: SU(0.6, 1.45, 2.4), l: SU(0.6, 1.4, -1.2), f: 40, cut: true, ap: 12 },
    { t: end(7), p: SU(0.6, 1.45, 2.0), l: SU(0.6, 1.42, -1.2), f: 40, ap: 12 },
    // 8 „Über sechzig Jahre später rechnen Forscher in der Schweiz nach“: der Forscher am Bildschirm
    { t: c(8), p: SU(3.0, 1.45, 4.6), l: SU(1.8, 1.1, -0.8), f: 40, cut: true, ap: 9 },
    { t: end(8), p: SU(2.9, 1.4, 4.0), l: SU(1.8, 1.1, -0.8), f: 40, ap: 9 },
    // 9–11 der Querschnitt: Kante, Wind, Schneebrett
    { t: c(9), p: Q(0.3, 1.3, 8.0), l: Q(0.2, 0.95, 0), f: 40, cut: true, ap: 10 },
    { t: end(9), p: Q(0.25, 1.25, 7.2), l: Q(0.2, 0.95, 0), f: 40, ap: 10 },
    { t: c(10), p: Q(-0.4, 1.5, 7.4), l: Q(-0.3, 1.2, 0), f: 40, cut: true, ap: 10 },
    { t: end(10), p: Q(-0.4, 1.45, 6.8), l: Q(-0.3, 1.2, 0), f: 40, ap: 10 },
    { t: c(11), p: Q(0.2, 1.1, 7.0), l: Q(0.2, 0.9, 0), f: 40, cut: true, ap: 10 },
    { t: T.brett, p: Q(0.2, 1.0, 6.2), l: Q(0.25, 0.85, 0), f: 40, ap: 10 },
    { t: end(11), p: Q(0.3, 0.95, 5.4), l: Q(0.35, 0.75, 0), f: 40, ap: 10 },
    // 12 „Kein Yeti, keine Rakete“: die Karten fallen
    { t: c(12), p: SU(0.6, 1.5, 2.6), l: SU(0.6, 1.25, -1.2), f: 40, cut: true, ap: 12 },
    { t: end(12), p: SU(0.6, 1.4, 2.3), l: SU(0.6, 1.05, -1.2), f: 40, ap: 12 },
    // 13 „Nur eine Kante im Schnee. Selbst gegraben.“: tief vor der leeren Kante
    { t: c(13), p: [2.2, 1.3, 4.2], l: [0, 0.4, CUT_Z], f: 40, cut: true, ap: 9 },
    { t: DURATION, p: [1.9, 1.15, 3.4], l: [0, 0.4, CUT_Z], f: 40, ap: 9 },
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
  const p: V3 = [gg((k) => k.p[0]), gg((k) => k.p[1]), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0), ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.03 };
};
