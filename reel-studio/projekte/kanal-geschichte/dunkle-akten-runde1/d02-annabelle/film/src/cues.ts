// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 02 – Annabelle (≈44 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  puppe: s(5), y1970: s(8), geschenk: s(14), woanders: s(22), sofa: s(25), bett: s(28), tuer: s(31),
  zettel: s(34), kinderschrift: s(37), medium: s(39), toteM: s(46), annabelle: s(47), geisterj: s(49), mit: s(52),
  glas: s(57), schild: s(60), oeffnen: s(64), hollywood: s(65), porzellan: s(69), blick: s(72),
  aber: s(73), echte: s(75), aus: s(79), ausE: e(79), eine: s(80), laechelnd: s(81), stoff: s(82), wolle: s(85), ende: e(85),
};
// erstes Wort jeder Einstellung (13 Einstellungen)
const SHOT_WORDS = [0, 8, 15, 23, 26, 29, 32, 38, 48, 53, 65, 73, 80];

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
// MUSEUM um den Ursprung: Vitrine (Schrank bis 0.9, Glas 0.9–1.9), die Puppe sitzt auf einem Stühlchen bei DOLL
export const CASE: V3 = [0, 0, -1.5];
export const DOLL: V3 = [0, 0.93, -1.5];
export const SIGN: V3 = [0, 0.62, -1.19];
// WOHNUNG um (200, 0, 0): Rückwand z -2.5, Sofa links, Bett rechts, Tür in der Rückwand, Tisch in der Mitte
export const APT: V3 = [200, 0, 0];
export const A = (x: number, y: number, z: number): V3 => [APT[0] + x, y, APT[2] + z];
export const TABLE = A(0, 0.72, -0.4);
export const SOFA = A(-1.3, 0, -1.9);
export const BED = A(1.35, 0, -1.6);
export const ADOOR = A(0.25, 0, -2.45);
// SÉANCE um (400, 0, 0): runder Tisch, Kerze in der Mitte
export const SEA: V3 = [400, 0, 0];
export const SE = (x: number, y: number, z: number): V3 => [SEA[0] + x, y, SEA[2] + z];
// FILMSET um (600, 0, 0): Lichtkegel auf ein Stühlchen, Klappe vorn
export const SET: V3 = [600, 0, 0];
export const ST = (x: number, y: number, z: number): V3 => [SET[0] + x, y, SET[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'museum' | 'wohnung' | 'seance' | 'set' | 'dunkel' | 'hell';
const TOD: Tod[] = ['museum', 'wohnung', 'wohnung', 'wohnung', 'wohnung', 'wohnung', 'wohnung', 'seance', 'wohnung', 'museum', 'set', 'dunkel', 'hell'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const base = { zen: '#0A1028', hor: '#1E2A50', cover: 0, belly: '#000000', win: 0 };
const PALS: Record<Tod, Pal> = {
  museum: { ...base, sun: '#7E90D8', sunI: 0.25, hemiTop: '#1E2440', hemiBot: '#0A080C', hemi: 0.3, fog: '#07080E', elev: 1.1, az: 0.2, exp: 1.6, fogNear: 4, fogFar: 14, amb: '#7080C0', ambI: 0.25 },
  wohnung: { ...base, sun: '#8090D0', sunI: 0.3, hemiTop: '#2A2A44', hemiBot: '#120E0C', hemi: 0.35, fog: '#0C0B10', elev: 0.6, az: -0.8, exp: 1.6, fogNear: 6, fogFar: 18, amb: '#9088B8', ambI: 0.3 },
  seance: { ...base, sun: '#5A6490', sunI: 0.12, hemiTop: '#1A1424', hemiBot: '#080506', hemi: 0.2, fog: '#050407', elev: 0.8, az: 0.4, exp: 1.6, fogNear: 3, fogFar: 10, amb: '#806070', ambI: 0.2 },
  set: { ...base, sun: '#E8ECFF', sunI: 0.2, hemiTop: '#141418', hemiBot: '#050505', hemi: 0.2, fog: '#040405', elev: 1.3, az: 0.0, exp: 1.6, fogNear: 4, fogFar: 14, amb: '#B0B0C0', ambI: 0.2 },
  dunkel: { ...base, sun: '#40486A', sunI: 0.08, hemiTop: '#0C0E18', hemiBot: '#030304', hemi: 0.12, fog: '#030305', elev: 1.1, az: 0.2, exp: 1.6, fogNear: 3, fogFar: 10, amb: '#505A80', ambI: 0.12 },
  hell: { ...base, sun: '#FFF4E0', sunI: 1.6, hemiTop: '#FFF4E8', hemiBot: '#A89880', hemi: 0.8, fog: '#E8DCC8', elev: 1.0, az: 0.3, exp: 0.85, fogNear: 6, fogFar: 24, amb: '#FFFFFF', ambI: 0.6 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const D = (dx: number, dy: number, dz: number): V3 => [DOLL[0] + dx, DOLL[1] + dy, DOLL[2] + dz];
  return [
    // 1 Hook: die Vitrine im Dunkeln, die Puppe nur als Umriss; langsam heran
    { t: c(1), p: D(0.35, 0.35, 3.2), l: D(0, 0.15, 0), f: 40, cut: true, ap: 9 },
    { t: end(1), p: D(0.15, 0.3, 1.7), l: D(0, 0.2, 0), f: 40, ap: 11 },
    // 2 „1970 … ein Geschenk“: die Krankenschwester am Tisch, der Deckel springt auf
    { t: c(2), p: A(0.5, 1.5, 3.9), l: A(-0.25, 1.15, -0.6), f: 44, cut: true, ap: 10 },
    { t: end(2), p: A(0.4, 1.45, 3.4), l: A(-0.2, 1.1, -0.6), f: 44, ap: 11 },
    // 3 „Kurz darauf liegt die Puppe jeden Abend woanders“: die Wohnung weit, Nacht
    { t: c(3), p: A(-0.3, 1.7, 3.4), l: A(0, 0.9, -1.6), f: 46, cut: true, ap: 8 },
    { t: end(3), p: A(-0.1, 1.65, 2.9), l: A(0, 0.9, -1.6), f: 46, ap: 8 },
    // 4 „Auf dem Sofa“ 5 „auf dem Bett“ 6 „hinter der Tür“: drei harte Schnitte, jedes Mal näher
    { t: c(4), p: A(-1.0, 0.95, -0.3), l: A(-1.3, 0.62, -1.9), f: 40, cut: true, ap: 12 },
    { t: end(4), p: A(-1.08, 0.9, -0.6), l: A(-1.3, 0.62, -1.9), f: 40, ap: 13 },
    { t: c(5), p: A(1.1, 1.15, -0.2), l: A(1.35, 0.7, -1.75), f: 40, cut: true, ap: 12 },
    { t: end(5), p: A(1.15, 1.08, -0.55), l: A(1.35, 0.7, -1.75), f: 40, ap: 13 },
    { t: c(6), p: A(0.7, 0.9, -0.6), l: A(0.4, 0.55, -2.6), f: 40, cut: true, ap: 12 },
    { t: end(6), p: A(0.65, 0.82, -0.95), l: A(0.4, 0.5, -2.6), f: 40, ap: 13 },
    // 7 „dann tauchen Zettel auf. In Kinderschrift.“: von oben auf die Zettel am Boden
    { t: c(7), p: A(0.05, 1.5, 0.75), l: A(0, 0, 0.35), f: 42, cut: true, ap: 12 },
    { t: end(7), p: A(0.02, 1.15, 0.6), l: A(0, 0, 0.35), f: 42, ap: 13 },
    // 8 „ein Medium sagt …“: Kerze vorn, das Medium dahinter
    { t: c(8), p: SE(0.15, 1.15, 2.6), l: SE(0, 1.2, -0.4), f: 42, cut: true, ap: 12 },
    { t: end(8), p: SE(0.08, 1.12, 2.0), l: SE(0, 1.2, -0.4), f: 42, ap: 13 },
    // 9 „Zwei Geisterjäger nehmen sie mit“: an der Wohnungstür, die beiden gehen mit dem Karton
    { t: c(9), p: A(-0.4, 1.4, 1.8), l: A(0.25, 1.0, -2.0), f: 44, cut: true, ap: 10 },
    { t: end(9), p: A(-0.3, 1.4, 1.3), l: A(0.25, 1.0, -2.0), f: 44, ap: 10 },
    // 10 „Seitdem sitzt sie hinter Glas. Mit einem Schild: …“: Vitrine, dann hinunter auf das Schild
    { t: c(10), p: D(0.6, 0.2, 2.0), l: D(0, 0.05, 0), f: 40, cut: true, ap: 10 },
    { t: T.schild - 0.1, p: D(0.3, -0.05, 1.5), l: D(0, -0.15, 0), f: 40, ap: 11 },
    { t: end(10), p: [SIGN[0] + 0.05, SIGN[1] + 0.05, SIGN[2] + 0.75], l: SIGN, f: 40, ap: 15 },
    // 11 „Hollywood macht daraus eine Porzellanpuppe mit totem Blick“: Filmset, Klappe, Lichtkegel
    { t: c(11), p: ST(0.2, 0.7, 2.4), l: ST(0, 0.8, -0.5), f: 42, cut: true, ap: 10 },
    { t: T.porzellan, p: ST(0.1, 1.0, 1.4), l: ST(0, 1.0, -1.0), f: 40, ap: 12 },
    { t: end(11), p: ST(0.03, 0.85, 0.15), l: ST(0, 0.8, -1.0), f: 38, ap: 14 },
    // 12 „Aber die echte Annabelle sieht so aus.“: fast schwarz, die Vitrine, Stille
    { t: c(12), p: D(0, 0.25, 2.2), l: D(0, 0.15, 0), f: 40, cut: true, ap: 10 },
    { t: end(12), p: D(0, 0.22, 1.7), l: D(0, 0.15, 0), f: 40, ap: 11 },
    // 13 „Eine lächelnde Stoffpuppe. Mit roten Wollhaaren.“: Licht an, die Puppe groß
    { t: c(13), p: D(0, 0.5, 1.5), l: D(0, 0.5, 0), f: 40, cut: true, ap: 12 },
    { t: DURATION, p: D(0, 0.48, 1.15), l: D(0, 0.48, 0), f: 40, ap: 13 },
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
