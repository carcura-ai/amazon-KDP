// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 08 – Hinterkaifeck (≈64 s, „Ungelöst“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1922: s(1), hof: s(4), waldrand: s(9), spuren: s(15), schnee: s(17), wald: s(22), keine: s(26), zurueck: s(28), schritte: s(33), dachboden: s(36),
  sieht: s(39), niemand: s(41), zeitung: s(48), muenchen: s(50), keiner: s(51), gekauft: s(55), schluessel: s(58), verschwunden: s(60),
  magd: s(63), gekuendigt: s(68), dachboden2: s(75), jemand: s(77), m31: s(79), neue: s(83), nacht: s(87), sechs: s(89), tot: s(91), tag: s(97),
  unheimlich: s(106), vieh: s(111), brot: s(113), aufgegessen: s(115), rauch: s(119), kamin: s(122), tage: s(124), nachbarn: s(127),
  abgerissen: s(132), tatwaffe: s(136), dielen: s(140), hundert: s(144), verdaechtige: s(145), kein: s(146), taeter: s(147), heute: s(149), ende: e(149),
};
// erstes Wort jeder Einstellung (18 Einstellungen)
const SHOT_WORDS = [0, 10, 25, 29, 37, 44, 56, 61, 78, 85, 92, 101, 112, 116, 123, 129, 143, 148];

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
// HOF um den Ursprung: Wohnhaus x -3.5..3.5, Stall x 3.5..11, Tiefe z -2.5..2.5, Wald hinten (z < -9). Vorderseite +z.
export const HW = 3.2, BW = 3.6;              // Wandhöhe Haus / Stall
export const BARN_BACK: V3 = [7.5, 0, -2.5];  // hintere Stalltür zum Wald, dort enden die Spuren
export const PRINT0: V3 = [5.2, 0, -12];      // dort kommen die Spuren aus dem Wald
// STUBE um (200, 0, 0): Tisch, Hängelampe, Schlüsselbrett, Tür
export const SB: V3 = [200, 0, 0];
export const SP = (x: number, y: number, z: number): V3 => [SB[0] + x, y, SB[2] + z];
export const TABLE_Y = 0.78;
// DACHBODEN um (400, 0, 0): schräge Dachflächen, Dielen, Heu, Giebelfenster
export const DB: V3 = [400, 0, 0];
export const DP = (x: number, y: number, z: number): V3 => [DB[0] + x, y, DB[2] + z];
// STALL um (300, 0, 0): Futtertrog mit frischem Heu, Kühe, Laterne
export const ST: V3 = [300, 0, 0];
export const STP = (x: number, y: number, z: number): V3 => [ST[0] + x, y, ST[2] + z];
// AKTEN um (600, 0, 0): Pinnwand mit den Verdächtigen
export const AK: V3 = [600, 0, 0];
export const AP = (x: number, y: number, z: number): V3 => [AK[0] + x, y, AK[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'morgen' | 'herbst' | 'abend' | 'stube' | 'boden' | 'stall';
const TOD: Tod[] = ['nacht', 'morgen', 'morgen', 'stube', 'boden', 'stube', 'stube', 'herbst', 'abend', 'nacht', 'stube', 'stall', 'stube', 'nacht', 'morgen', 'boden', 'stube', 'morgen'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#8098E0', sunI: 0.5, hemiTop: '#2A3460', hemiBot: '#7080A8', hemi: 0.42, zen: '#04081A', hor: '#18244A', fog: '#121A32', elev: 0.7, az: -0.6, exp: 1.35, fogNear: 14, fogFar: 75, cover: 0.2, belly: '#0A1020', amb: '#7080C0', ambI: 0.28, win: 1 },
  morgen: { sun: '#C8D4F0', sunI: 1.0, hemiTop: '#8A9CC0', hemiBot: '#D8E0F0', hemi: 0.72, zen: '#5A6A90', hor: '#B8C0D4', fog: '#A8B2C8', elev: 0.35, az: 0.9, exp: 1.08, fogNear: 10, fogFar: 46, cover: 0.85, belly: '#7A8298', amb: '#C0CCE8', ambI: 0.45, win: 0.3 },
  herbst: { sun: '#D8C8A8', sunI: 0.8, hemiTop: '#8A8A90', hemiBot: '#4A4030', hemi: 0.6, zen: '#5A5E6A', hor: '#A8A498', fog: '#8E8A80', elev: 0.3, az: 1.1, exp: 1.1, fogNear: 10, fogFar: 44, cover: 0.9, belly: '#6A6458', amb: '#C8BCA8', ambI: 0.4, win: 0.2 },
  abend: { sun: '#E89A68', sunI: 0.75, hemiTop: '#5A5A80', hemiBot: '#C0A0A0', hemi: 0.55, zen: '#2A2E52', hor: '#C88A70', fog: '#6A5A68', elev: 0.12, az: -1.2, exp: 1.2, fogNear: 10, fogFar: 46, cover: 0.4, belly: '#4A3A48', amb: '#D0A890', ambI: 0.35, win: 1 },
  stube: { sun: '#FFD8A0', sunI: 0.3, hemiTop: '#4A3828', hemiBot: '#1A120C', hemi: 0.32, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.22, win: 0 },
  boden: { sun: '#8898C8', sunI: 0.25, hemiTop: '#2A2A34', hemiBot: '#0E0C0A', hemi: 0.28, zen: '#050506', hor: '#0E0E12', fog: '#0A0A0C', elev: 0.5, az: -1.3, exp: 1.5, fogNear: 3, fogFar: 12, cover: 0, belly: '#000000', amb: '#FFB870', ambI: 0.15, win: 0 },
  stall: { sun: '#FFC888', sunI: 0.2, hemiTop: '#3A2A1C', hemiBot: '#0E0A06', hemi: 0.3, zen: '#080604', hor: '#140E08', fog: '#0E0A06', elev: 1.0, az: 0.3, exp: 1.5, fogNear: 3, fogFar: 13, cover: 0, belly: '#000000', amb: '#FFB870', ambI: 0.2, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// Wege der Figuren (Welt und Besetzung nutzen dieselben)
export const maidOld = (t: number): V3 => { const u = clamp((t - cutOf(8)) / 5.5); return [-1.2 + u * 1.8, 0, 3.6 + u * 4.2]; };
export const maidNew = (t: number): V3 => { const u = smooth(clamp((t - cutOf(9)) / 2.2)); return [-1.0, 0, 7.0 - u * 3.6]; };
export const neighbours = (t: number, k: number): V3 => { const u = clamp((t - cutOf(15)) / 4.5); return [7.6 + k * 1.1, 0, 10.5 - u * 4.0 + Math.abs(k) * 0.9]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 der einsame Hof am Waldrand, Nacht, ein Fenster brennt – langsam heran
    { t: c(1), p: [3.6, 2.2, 21], l: [3.6, 3.0, -2], f: 40, cut: true, ap: 6 },
    { t: end(1), p: [3.6, 2.0, 17], l: [3.6, 2.9, -2], f: 40, ap: 6 },
    // 2 Morgen: die Spur aus dem Wald zur hinteren Stalltür, der Bauer davor
    { t: c(2), p: [4.0, 1.7, -10.8], l: [7.2, 0.9, -3.2], f: 40, cut: true, ap: 8 },
    { t: end(2), p: [4.5, 1.55, -9.6], l: [7.2, 0.9, -3.2], f: 40, ap: 8 },
    // 3 „Aber keine führt zurück“: von oben auf die Abdrücke vor der Tür, alle zeigen zum Hof
    { t: c(3), p: [6.3, 4.2, -6.8], l: [7.3, 0, -3.4], f: 40, cut: true, ap: 9 },
    { t: end(3), p: [6.6, 3.4, -6.0], l: [7.4, 0, -3.2], f: 40, ap: 9 },
    // 4 die Stube: die Familie am Tisch, auf „Dachboden“ geht der Blick zur Decke
    { t: c(4), p: SP(0, 1.2, 3.1), l: SP(0, 0.8, -0.6), f: 40, cut: true, ap: 10 },
    { t: T.dachboden - 0.2, p: SP(0, 1.15, 2.8), l: SP(0, 0.85, -0.6), f: 40, ap: 10 },
    { t: end(4), p: SP(0, 1.2, 2.4), l: SP(0, 2.5, -0.4), f: 40, ap: 10 },
    // 5 der Dachboden: der Bauer mit der Laterne, dann ins leere Dunkel
    { t: c(5), p: DP(0.3, 1.5, 4.6), l: DP(0, 1.2, 0.6), f: 40, cut: true, ap: 10 },
    { t: T.niemand - 0.1, p: DP(0.2, 1.45, 4.1), l: DP(0, 1.2, 0.6), f: 40, ap: 10 },
    { t: T.niemand, p: DP(0.6, 1.3, 1.6), l: DP(-0.6, 1.0, -3.2), f: 40, cut: true, ap: 10 },
    { t: end(5), p: DP(0.5, 1.3, 1.0), l: DP(-0.6, 1.0, -3.2), f: 40, ap: 10 },
    // 6 die fremde Zeitung auf dem Tisch
    { t: c(6), p: SP(0.3, 1.75, 0.75), l: SP(0.3, TABLE_Y, 0.05), f: 40, cut: true, ap: 13 },
    { t: end(6), p: SP(0.3, 1.5, 0.6), l: SP(0.3, TABLE_Y, 0.05), f: 40, ap: 13 },
    // 7 das Schlüsselbrett: ein Haken ist leer
    { t: c(7), p: SP(-2.0, 1.5, -0.5), l: SP(-2.2, 1.45, -1.95), f: 40, cut: true, ap: 12 },
    { t: end(7), p: SP(-2.1, 1.48, -1.0), l: SP(-2.2, 1.45, -1.95), f: 40, ap: 12 },
    // 8 Herbst: die alte Magd geht, dann der Blick hinauf zur Dachluke
    { t: c(8), p: [2.0, 1.6, 13.5], l: [-0.2, 1.6, 3], f: 40, cut: true, ap: 6 },
    { t: T.dachboden2 - 0.4, p: [1.8, 1.7, 12.5], l: [-0.2, 1.7, 3], f: 40, ap: 6 },
    { t: T.jemand + 0.2, p: [0.2, 3.2, 8.5], l: [-1.5, 4.2, 1.6], f: 40, ap: 8 },
    { t: end(8), p: [0.0, 3.3, 8.0], l: [-1.5, 4.2, 1.6], f: 40, ap: 8 },
    // 9 Abend des 31. März: die neue Magd kommt mit ihrem Koffer
    { t: c(9), p: [2.6, 1.5, 11.5], l: [-0.8, 1.3, 3.5], f: 40, cut: true, ap: 6 },
    { t: end(9), p: [2.2, 1.45, 10.5], l: [-0.8, 1.3, 3.5], f: 40, ap: 6 },
    // 10 die Nacht: der Hof, auf „tot“ gehen die Fenster aus
    { t: c(10), p: [11, 2.6, 17], l: [2.5, 2.2, 0], f: 40, cut: true, ap: 6 },
    { t: end(10), p: [9.5, 2.4, 14.5], l: [2.5, 2.2, 0], f: 40, ap: 6 },
    // 11 ihr Koffer an der Tür, nicht ausgepackt
    { t: c(11), p: SP(0.9, 0.95, 0.9), l: SP(1.9, 0.3, -1.5), f: 40, cut: true, ap: 12 },
    { t: end(11), p: SP(1.15, 0.8, 0.4), l: SP(1.9, 0.3, -1.5), f: 40, ap: 12 },
    // 12 der Stall: frisches Heu im Trog, die Kühe – jemand hat gefüttert
    { t: c(12), p: STP(2.4, 1.6, 4.2), l: STP(-0.4, 0.8, -1.2), f: 40, cut: true, ap: 9 },
    { t: end(12), p: STP(2.0, 1.45, 3.4), l: STP(-0.4, 0.8, -1.2), f: 40, ap: 9 },
    // 13 das Brot auf dem Tisch wird kleiner
    { t: c(13), p: SP(-0.5, 1.3, 0.95), l: SP(-0.5, TABLE_Y + 0.05, -0.15), f: 40, cut: true, ap: 13 },
    { t: end(13), p: SP(-0.5, 1.2, 0.75), l: SP(-0.5, TABLE_Y + 0.05, -0.15), f: 40, ap: 13 },
    // 14 ein Nachbar in der Nacht, über dem Kamin steigt Rauch
    { t: c(14), p: [-9.0, 1.3, 16.5], l: [0.5, 3.0, -0.5], f: 40, cut: true, ap: 6 },
    { t: end(14), p: [-8.6, 1.35, 15.2], l: [0.8, 3.6, -0.5], f: 40, ap: 6 },
    // 15 Tage später: Nachbarn gehen zum Stalltor, es steht einen Spalt offen
    { t: c(15), p: [8.6, 1.9, 16.5], l: [7.5, 1.6, 2.5], f: 40, cut: true, ap: 6 },
    { t: end(15), p: [8.3, 1.8, 14.0], l: [7.5, 1.6, 2.5], f: 40, ap: 6 },
    // 16 beim Abriss: eine Diele ist angehoben, darunter liegt etwas
    { t: c(16), p: DP(0.9, 1.5, 1.3), l: DP(0.2, -0.05, -0.1), f: 40, cut: true, ap: 12 },
    { t: end(16), p: DP(0.7, 1.15, 0.9), l: DP(0.2, -0.05, -0.1), f: 40, ap: 12 },
    // 17 die Pinnwand mit rund hundert Karten, in der Mitte ein Fragezeichen
    { t: c(17), p: AP(0, 1.5, 3.4), l: AP(0, 1.5, -1.2), f: 40, cut: true, ap: 10 },
    { t: end(17), p: AP(0, 1.5, 1.6), l: AP(0, 1.5, -1.2), f: 40, ap: 10 },
    // 18 heute: der Waldrand, kein Hof mehr, ein Gedenkstein im Schnee
    { t: c(18), p: [0.5, 1.2, 4.2], l: [0, 1.0, 0], f: 40, cut: true, ap: 8 },
    { t: DURATION, p: [0.4, 1.4, 6.5], l: [0, 1.2, 0], f: 40, ap: 8 },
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

