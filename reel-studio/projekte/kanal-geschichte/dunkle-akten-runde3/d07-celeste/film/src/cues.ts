// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 07 – Mary Celeste (≈66 s, „Ungelöst“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1872: s(1), treibt: s(5), niemand: s(8), seeleute: s(12), bord: s(18), segel: s(20), laderaum: s(24), faesser: s(27), alkohol: s(28),
  essen: s(29), sachen: s(33), aber: s(39), mensch: s(42), zehn: s(43), kapitaen: s(48), familie: s(50), sieben: s(51), boot: s(55), fehlt: s(56),
  eintrag: s(59), logbuch: s(61), nichts: s(62), azoren: s(65), sicht: s(67), seeung: s(73), piraten: s(75), erfunden: s(79), doyle: s(86),
  neun: s(92), leer: s(95), pumpe: s(97), zerlegt: s(99), wasser: s(103), sinkt: s(110), explodiert: s(116), alle: s(118), kleine: s(120),
  weiter: s(128), gefunden: s(132), nie: s(136), ende: e(136),
};
// erstes Wort jeder Einstellung (14 Einstellungen)
const SHOT_WORDS = [0, 8, 12, 23, 29, 39, 53, 57, 68, 89, 96, 104, 117, 129];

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
// SEE um den Ursprung: das Schiff (Bug +x, Deck auf DECK), Wasser bei y 0
export const DECK = 1.0;
export const WHEEL: V3 = [-2.6, DECK + 0.45, 0];
export const DAVIT: V3 = [-3.1, DECK + 0.3, 0];
// LADERAUM um (200, 0, 0): Fässer in Reihen, Laterne, Pumpe
export const LR: V3 = [200, 0, 0];
export const LP = (x: number, y: number, z: number): V3 => [LR[0] + x, y, LR[2] + z];
// KAJÜTE um (400, 0, 0): Tisch mit Logbuch, Regal mit Vorräten, Seekiste, Musterrolle, Pinnwand mit den Legenden
export const KA: V3 = [400, 0, 0];
export const KP = (x: number, y: number, z: number): V3 => [KA[0] + x, y, KA[2] + z];
export const DESK_Y = 0.78;

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'see' | 'raum' | 'kajuete';
const TOD: Tod[] = ['see', 'see', 'see', 'raum', 'kajuete', 'kajuete', 'see', 'kajuete', 'kajuete', 'raum', 'raum', 'raum', 'see', 'see'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  see: { sun: '#D8E0F0', sunI: 0.9, hemiTop: '#8A9AB8', hemiBot: '#2A3442', hemi: 0.7, zen: '#4A5A74', hor: '#9AA8BC', fog: '#8E9CB0', elev: 0.35, az: 0.7, exp: 1.15, fogNear: 14, fogFar: 70, cover: 0.85, belly: '#5A6478', amb: '#B8C4D8', ambI: 0.35, win: 0 },
  raum: { sun: '#FFC888', sunI: 0.15, hemiTop: '#3A2A1C', hemiBot: '#0E0A06', hemi: 0.3, zen: '#080604', hor: '#140E08', fog: '#0E0A06', elev: 1.0, az: 0.3, exp: 1.5, fogNear: 3, fogFar: 12, cover: 0, belly: '#000000', amb: '#FFB870', ambI: 0.2, win: 0 },
  kajuete: { sun: '#FFE0B0', sunI: 0.35, hemiTop: '#3A3026', hemiBot: '#14100C', hemi: 0.35, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFD8A0', ambI: 0.25, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 das Schiff treibt im grauen Atlantik, weit, langsam heran
    { t: c(1), p: [9, 2.6, 16], l: [0, 1.8, 0], f: 40, cut: true, ap: 6 },
    { t: end(1), p: [7.5, 2.4, 13], l: [0, 1.8, 0], f: 40, ap: 6 },
    // 2 „Niemand steht am Steuer“: das Steuerrad, leer, es dreht sich ein wenig
    { t: c(2), p: [-1.3, DECK + 0.85, 1.4], l: [WHEEL[0], WHEEL[1] - 0.05, 0], f: 40, cut: true, ap: 12 },
    { t: end(2), p: [-1.6, DECK + 0.8, 1.1], l: [WHEEL[0], WHEEL[1] - 0.05, 0], f: 40, ap: 12 },
    // 3 „Seeleute eines anderen Schiffs gehen an Bord“: Ruderboot fährt heran, das andere Schiff im Dunst
    { t: c(3), p: [-0.8, 1.3, 8.5], l: [-5, 0.8, 2.6], f: 40, cut: true, ap: 6 },
    { t: end(3), p: [5, 1.7, 9.5], l: [-3.5, 1.1, 0.5], f: 40, ap: 6 },
    // 4 „Im Laderaum: über 1700 Fässer Alkohol“
    { t: c(4), p: LP(0, 1.9, 3.2), l: LP(0, 0.3, -1.4), f: 40, cut: true, ap: 10 },
    { t: end(4), p: LP(0, 1.75, 2.6), l: LP(0, 0.3, -1.4), f: 40, ap: 10 },
    // 5 „Essen für Monate. Die Sachen der Besatzung liegen noch da.“
    { t: c(5), p: KP(-2.5, 1.2, 1.5), l: KP(-2.6, 1.0, -1.0), f: 40, cut: true, ap: 11 },
    { t: T.sachen - 0.1, p: KP(-2.5, 1.15, 1.2), l: KP(-2.6, 1.0, -1.0), f: 40, ap: 11 },
    { t: T.sachen, p: KP(0.6, 1.3, 2.7), l: KP(0.8, 0.7, -0.7), f: 40, cut: true, ap: 11 },
    { t: end(5), p: KP(0.9, 1.05, 1.3), l: KP(1.0, 0.45, -0.6), f: 40, ap: 11 },
    // 6 „Aber kein einziger Mensch. Zehn waren an Bord.“: die Musterrolle, zehn Zeichen
    { t: c(6), p: KP(0, 1.75, 0.3), l: KP(0, DESK_Y, 0.06), f: 40, cut: true, ap: 13 },
    { t: end(6), p: KP(0, 1.55, 0.26), l: KP(0, DESK_Y, 0.06), f: 40, ap: 13 },
    // 7 „Und das Rettungsboot fehlt“: leere Davits am Heck, Taue schwingen
    { t: c(7), p: [-0.4, DECK + 1.2, 3.2], l: [-2.6, DAVIT[1] + 0.1, -0.3], f: 40, cut: true, ap: 10 },
    { t: end(7), p: [-1.9, DECK + 0.95, 1.8], l: [DAVIT[0], DAVIT[1] + 0.2, 0], f: 40, ap: 10 },
    // 8 das Logbuch
    { t: c(8), p: KP(0.4, 1.45, 2.6), l: KP(-0.8, 0.85, -0.1), f: 40, cut: true, ap: 12 },
    { t: T.logbuch + 0.25, p: KP(-0.96, 1.9, 0.3), l: KP(-0.96, DESK_Y, 0.06), f: 40, cut: true, ap: 13 },
    { t: end(8), p: KP(-0.96, 1.72, 0.26), l: KP(-0.96, DESK_Y, 0.06), f: 40, ap: 13 },
    // 9 die Legenden an der Pinnwand
    { t: c(9), p: KP(0.6, 1.5, 3.2), l: KP(0.6, 1.42, -1.2), f: 40, cut: true, ap: 11 },
    { t: end(9), p: KP(0.6, 1.5, 2.8), l: KP(0.6, 1.42, -1.2), f: 40, ap: 11 },
    // 10 „Neun Fässer sind leer“
    { t: c(10), p: LP(1.3, 1.5, 1.6), l: LP(0.2, 0.5, -0.8), f: 40, cut: true, ap: 11 },
    { t: end(10), p: LP(1.1, 1.4, 1.3), l: LP(0.2, 0.5, -0.8), f: 40, ap: 11 },
    // 11 „Eine Pumpe ist zerlegt. Im Rumpf steht Wasser.“
    { t: c(11), p: LP(-0.3, 1.5, 3.3), l: LP(-1.2, 0.4, 0.6), f: 40, cut: true, ap: 12 },
    { t: T.wasser - 0.3, p: LP(-0.4, 1.4, 3.0), l: LP(-1.2, 0.3, 0.6), f: 40, ap: 12 },
    { t: end(11), p: LP(-0.6, 0.55, 2.6), l: LP(-0.2, 0.25, -1), f: 40, ap: 10 },
    // 12 „Vielleicht glaubt der Kapitän, das Schiff sinkt. … der Alkohol explodiert.“: Dunst über den Fässern
    { t: c(12), p: LP(0, 1.3, 2.8), l: LP(0, 0.7, -1.5), f: 40, cut: true, ap: 10 },
    { t: end(12), p: LP(0, 1.2, 2.1), l: LP(0, 0.7, -1.5), f: 40, ap: 10 },
    // 13 „Also alle ins kleine Boot. Und das Schiff segelt ohne sie weiter.“
    { t: c(13), p: [-1.5, 1.8, 11], l: [-3.8, 0.8, 2.5], f: 40, cut: true, ap: 6 },
    { t: end(13), p: [-5, 2.6, 14], l: [1, 1.0, 1], f: 40, ap: 6 },
    // 14 „Das Schiff wurde gefunden. Die zehn Menschen nie.“: leeres Meer, das Schiff klein
    { t: c(14), p: [-14, 2.0, 22], l: [4, 1.6, 0], f: 40, cut: true, ap: 6 },
    { t: DURATION, p: [-15, 2.2, 23], l: [5, 1.6, 0], f: 40, ap: 6 },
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

// Ruderboote (Welt und Figuren nutzen dieselbe Bahn)
export const boat3 = (t: number): V3 => [-2.5 - 4 * (1 - smooth(clamp((t - cutOf(3)) / 4))), 0, 3.2];
export const boat13Leave = (t: number) => smooth(clamp((t - (T.alle - 0.2)) / 2.4));
export const boat13 = (t: number): V3 => { const b = boat13Leave(t); return [-3.6 - b * 1.5, 0, 1.2 + b * 3]; };
