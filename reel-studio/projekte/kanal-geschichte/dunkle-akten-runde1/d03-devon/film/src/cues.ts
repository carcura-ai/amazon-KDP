// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 03 – Teufelsspuren von Devon (≈48 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1855: s(5), schneit: s(6), morgen: s(10), spuren: s(15), hufe: s(16), einer: s(18), immer: s(19), gaerten: s(24),
  mauern: s(26), daecher: s(28), rohr: s(33), hand: s(38), hinaus: s(45), sechzig: s(47), dreissig: s(51), nacht: s(56),
  teufel: s(61), hier: s(63), maeuse: s(66), ballon: s(68), streich: s(70), doch: s(71), passt: s(74), spurenE: e(77),
  niemand: s(81), devon: s(87), ist: e(89), was: s(90), du: s(92), ende: e(92),
};
// erstes Wort jeder Einstellung (14 Einstellungen)
const SHOT_WORDS = [0, 10, 16, 19, 25, 27, 29, 39, 46, 57, 64, 71, 78, 90];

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
// GARTEN um den Ursprung: die Spur läuft in +x über den Schnee (z = 0), über die Mauer (x 1.0–1.4, Höhe 1.1),
// weiter über das Schuppendach (Traufe x 3.6 / 5.6 auf 1.8, First x 4.6 auf 2.6)
export const WALL_X0 = 1.0, WALL_X1 = 1.4, WALL_H = 1.1;
export const SHED_X0 = 3.6, SHED_X1 = 5.6, EAVE = 1.8, RIDGE = 2.6;
// ROHR um (40, 0, 0): eine Ziegelmauer entlang x, ein handbreites Rohr bei x = 0 hindurch (in z)
export const PIPE: V3 = [40, 0, 0];
export const P = (x: number, y: number, z: number): V3 => [PIPE[0] + x, y, PIPE[2] + z];
// KARTE um (200, 0, 0): Tisch mit der Karte, Lampe
export const MAPC: V3 = [200, 0, 0];
export const M = (x: number, y: number, z: number): V3 => [MAPC[0] + x, y, MAPC[2] + z];
export const MAP_Y = 0.78;
// STUBE um (400, 0, 0): der Forscher vor der Pinnwand
export const STU: V3 = [400, 0, 0];
export const SU = (x: number, y: number, z: number): V3 => [STU[0] + x, y, STU[2] + z];
// FELD um (0, 0, 80): die Spur läuft geradeaus zum Horizont (in -z)
export const FIELD: V3 = [0, 0, 80];
export const FL = (x: number, y: number, z: number): V3 => [FIELD[0] + x, y, FIELD[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'morgen' | 'karte' | 'stube';
const TOD: Tod[] = ['nacht', 'morgen', 'morgen', 'morgen', 'morgen', 'morgen', 'morgen', 'morgen', 'karte', 'morgen', 'stube', 'stube', 'nacht', 'nacht'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#8098E0', sunI: 0.55, hemiTop: '#2A3460', hemiBot: '#8090B0', hemi: 0.45, zen: '#050A1E', hor: '#1C2A52', fog: '#141C36', elev: 0.7, az: -0.6, exp: 1.4, fogNear: 8, fogFar: 38, cover: 0.2, belly: '#0A1020', amb: '#7080C0', ambI: 0.3, win: 1 },
  morgen: { sun: '#C8D4F0', sunI: 1.1, hemiTop: '#8A9CC0', hemiBot: '#D8E0F0', hemi: 0.75, zen: '#5A6A90', hor: '#B8C0D4', fog: '#A8B2C8', elev: 0.35, az: 0.9, exp: 1.1, fogNear: 7, fogFar: 34, cover: 0.85, belly: '#7A8298', amb: '#C0CCE8', ambI: 0.45, win: 0.4 },
  karte: { sun: '#FFD8A0', sunI: 0.3, hemiTop: '#3A2A1E', hemiBot: '#120C08', hemi: 0.3, zen: '#0A0806', hor: '#1A120C', fog: '#0E0A08', elev: 1.1, az: 0.3, exp: 1.5, fogNear: 4, fogFar: 14, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.2, win: 0 },
  stube: { sun: '#FFD8A0', sunI: 0.35, hemiTop: '#4A3828', hemiBot: '#1A120C', hemi: 0.35, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.25, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Nacht, Schneefall über dem Dorf: langsam vorwärts
    { t: c(1), p: [-1.0, 2.4, 9], l: [-1.8, 3.0, -8], f: 38, cut: true, ap: 6 },
    { t: end(1), p: [-1.0, 2.2, 7.2], l: [-1.8, 2.8, -8], f: 38, ap: 6 },
    // 2 Morgen: der Bauer entdeckt die Spur
    { t: c(2), p: [-3.0, 1.9, 5.6], l: [-2.7, 0.75, -0.4], f: 42, cut: true, ap: 9 },
    { t: end(2), p: [-2.95, 1.8, 5.0], l: [-2.7, 0.75, -0.4], f: 42, ap: 9 },
    // 3 „Hufe. Nur einer.“: senkrecht von oben auf einen Abdruck
    { t: c(3), p: [-2.0, 0.85, 0.05], l: [-2.0, 0, 0], f: 40, cut: true, ap: 14 },
    { t: end(3), p: [-2.0, 0.65, 0.04], l: [-2.0, 0, 0], f: 40, ap: 15 },
    // 4 „Immer hintereinander … durch Gärten“: tief über dem Schnee, die Reihe läuft in die Tiefe
    { t: c(4), p: [-4.6, 0.35, 0.25], l: [0.0, 0.15, -0.05], f: 40, cut: true, ap: 12 },
    { t: end(4), p: [-3.4, 0.38, 0.22], l: [1.0, 0.5, -0.05], f: 40, ap: 12 },
    // 5 „über Mauern“: an der Mauer, die Abdrücke oben auf den Steinen
    { t: c(5), p: [0.4, 1.7, 1.9], l: [1.2, 1.05, 0], f: 40, cut: true, ap: 11 },
    { t: end(5), p: [0.6, 1.75, 1.6], l: [1.25, 1.05, 0], f: 40, ap: 12 },
    // 6 „über Dächer“: der Schuppen, die Spur steigt das Dach hinauf; Kamera steigt mit
    { t: c(6), p: [3.3, 3.4, 3.0], l: [4.5, 2.2, 0], f: 42, cut: true, ap: 10 },
    { t: end(6), p: [3.6, 4.0, 2.4], l: [4.7, 2.3, 0], f: 42, ap: 10 },
    // 7 „Sie führen in ein Abflussrohr, so breit wie eine Hand“: tief vor dem Rohr, eine Hand daneben zum Vergleich
    { t: c(7), p: P(0.9, 0.45, 2.4), l: P(0, 0.15, 0.2), f: 40, cut: true, ap: 12 },
    { t: end(7), p: P(0.3, 0.22, 1.0), l: P(0, 0.08, 0.2), f: 40, ap: 14 },
    // 8 „und auf der anderen Seite wieder hinaus“: Gegenschuss, die Spur kommt heraus und läuft weiter
    { t: c(8), p: P(-0.25, 0.24, -1.05), l: P(0, 0.08, -0.28), f: 40, cut: true, ap: 13 },
    { t: end(8), p: P(-0.5, 0.55, -1.9), l: P(0, 0.05, -0.9), f: 40, ap: 12 },
    // 9 Karte: von oben, die Linie zeichnet sich, 30 Punkte
    { t: c(9), p: M(-0.1, 3.4, 0.55), l: M(-0.1, MAP_Y, 0), f: 40, cut: true, ap: 12 },
    { t: end(9), p: M(-0.1, 3.1, 0.5), l: M(-0.1, MAP_Y, 0), f: 40, ap: 12 },
    // 10 „Die Leute sagen: Der Teufel war hier.“: Dorfleute an der Spur, Kirchturm dahinter
    { t: c(10), p: [-0.8, 1.3, 4.6], l: [-0.8, 1.2, -0.6], f: 42, cut: true, ap: 9 },
    { t: end(10), p: [-0.8, 1.25, 3.8], l: [-0.8, 1.2, -0.6], f: 42, ap: 9 },
    // 11 „Forscher sagen: Mäuse. Ein Ballon. Ein Streich.“: der Forscher an der Pinnwand
    { t: c(11), p: SU(0.35, 1.45, 3.6), l: SU(0.45, 1.3, -1.2), f: 42, cut: true, ap: 10 },
    { t: end(11), p: SU(0.4, 1.45, 3.2), l: SU(0.5, 1.3, -1.2), f: 42, ap: 10 },
    // 12 „Doch keine Erklärung passt“: die Karten fallen von der Wand
    { t: c(12), p: SU(0.3, 1.5, 2.8), l: SU(0.35, 1.3, -1.0), f: 40, cut: true, ap: 12 },
    { t: end(12), p: SU(0.3, 1.4, 2.5), l: SU(0.35, 1.1, -1.0), f: 40, ap: 12 },
    // 13 „Bis heute weiß niemand …“: das weite Feld bei Nacht, die Spur bis zum Horizont
    { t: c(13), p: FL(0.22, 0.6, 2.4), l: FL(0, 0.15, -12), f: 40, cut: true, ap: 8 },
    { t: end(13), p: FL(0.18, 0.5, 1.2), l: FL(0, 0.12, -12), f: 40, ap: 8 },
    // 14 „Was glaubst du?“: der letzte Abdruck nah, dann erscheint ein neuer – und die Spur läuft aus dem Bild
    { t: c(14), p: FL(0.25, 0.75, -0.2), l: FL(0, 0, -1.6), f: 40, cut: true, ap: 13 },
    { t: DURATION, p: FL(0.2, 0.7, -0.5), l: FL(0, 0, -1.9), f: 40, ap: 13 },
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
