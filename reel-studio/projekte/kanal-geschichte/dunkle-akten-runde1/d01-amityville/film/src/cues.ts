// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 01 – Amityville (≈53 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  haus: s(1), spukhaus: s(5), y1974: s(8), verbrechen: s(13), sechs: s(14), nacht: s(19), nachtE: e(19),
  jahr: s(20), familie: s(26), billig: s(28), geschichte: s(31),
  fliegen: s(35), winter: s(37), stimmen: s(39), augen: s(41), fenster: s(43),
  tage: s(45), flieht: s(47), kleidern: s(52),
  buch: s(54), bestseller: s(57), film: s(60), viele: s(62), weitere: s(63),
  besitzer: s(66), zehn: s(68), nichts: s(73), passiert: s(77),
  anwalt: s(83), taeters: s(85), wir: s(88), erfunden: s(92), flaschen: s(95), wein: s(96),
  spuk: s(98), erfunden2: s(100), toten: s(103), nicht: s(104), ende: e(104),
};
// erstes Wort jeder Einstellung (15 Einstellungen)
const SHOT_WORDS = [0, 8, 20, 32, 38, 40, 44, 47, 53, 64, 78, 86, 93, 97, 101];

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
// HAUS: Giebel zur Straße, Fassade bei z = HZ, Breite 7.4, Gambreldach bis 8.2 m. Straße vorn bei z ≈ +6.
export const HZ = -5;
// die sechs Fenster der Fassade: [x, y, w, h, Art]; 4 und 5 sind die „Augen“ (Viertelkreise)
export const WIN: [number, number, number, number, 'rect' | 'eyeL' | 'eyeR'][] = [
  [-1.9, 1.55, 1.0, 1.35, 'rect'], [1.9, 1.55, 1.0, 1.35, 'rect'],
  [-1.35, 4.55, 0.9, 1.25, 'rect'], [1.35, 4.55, 0.9, 1.25, 'rect'],
  [-0.85, 7.05, 1.0, 1.0, 'eyeL'], [0.85, 7.05, 1.0, 1.0, 'eyeR'],
];
export const DOOR: V3 = [0, 1.15, HZ + 0.02];
// ZIMMER um (200, 0, 0): Fenster in der Rückwand (Mitte y 1.5, z -2), Tür in der rechten Wand, Kalender links
export const ROOM: V3 = [200, 0, 0];
export const R = (x: number, y: number, z: number): V3 => [ROOM[0] + x, y, ROOM[2] + z];
export const RWIN = R(0, 1.55, -2.0);
export const RDOOR = R(1.98, 1.05, -0.6);
export const CAL = R(-1.98, 1.6, -0.9);
// TISCH um (400, 0, 0): Holzplatte auf 0.78 (Buch, Filmrollen, Kassetten)
export const TAB: V3 = [400, 0, 0];
export const TB = (x: number, y: number, z: number): V3 => [TAB[0] + x, y, TAB[2] + z];
export const TABLE_Y = 0.78;
// KANZLEI um (600, 0, 0): Schreibtisch, Flaschen, das Hausmodell (Maßstab 1:40)
export const OFF: V3 = [600, 0, 0];
export const O = (x: number, y: number, z: number): V3 => [OFF[0] + x, y, OFF[2] + z];
export const DESK_Y = 0.78;
export const MODEL_S = 0.025;
export const MODEL: V3 = O(0.15, DESK_Y, -0.25);   // Mitte der Modell-Fassade, Fuß auf der Tischplatte
// das Modell als Kamera-Ziel: Hauskoordinate → Welt
export const MH = (x: number, y: number, z: number): V3 => [MODEL[0] + x * MODEL_S, MODEL[1] + y * MODEL_S, MODEL[2] + (z - HZ) * MODEL_S];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'daemmer' | 'innen' | 'tisch' | 'tag' | 'kanzlei' | 'kerzen';
const TOD: Tod[] = ['nacht', 'nacht', 'daemmer', 'innen', 'innen', 'innen', 'innen', 'nacht', 'tisch', 'tag', 'kanzlei', 'kanzlei', 'kanzlei', 'kanzlei', 'kerzen'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
// Nachtblau, ein warmes Licht (Fenster, Kerze, Lampe). Der Tag (Einstellung 10) ist der Kontrast: sonnig, grün, harmlos.
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#7E9AE8', sunI: 0.5, hemiTop: '#22305E', hemiBot: '#0C0A14', hemi: 0.45, zen: '#050916', hor: '#18244A', fog: '#0A0F22', elev: 0.55, az: -0.9, exp: 1.5, fogNear: 14, fogFar: 60, cover: 0, belly: '#000000', amb: '#6E7CD0', ambI: 0.35, win: 1 },
  daemmer: { sun: '#E89A70', sunI: 0.9, hemiTop: '#4A4A7A', hemiBot: '#20161E', hemi: 0.6, zen: '#1A2048', hor: '#B0687A', fog: '#3A2E48', elev: 0.12, az: 1.1, exp: 1.4, fogNear: 16, fogFar: 70, cover: 0, belly: '#000000', amb: '#9A88C0', ambI: 0.4, win: 1 },
  innen: { sun: '#8AA0E0', sunI: 0.35, hemiTop: '#2A2E4A', hemiBot: '#120E10', hemi: 0.35, zen: '#0A1028', hor: '#1E2A50', fog: '#0C0C14', elev: 0.4, az: 0.2, exp: 1.6, fogNear: 6, fogFar: 22, cover: 0, belly: '#000000', amb: '#8080C0', ambI: 0.3, win: 0 },
  tisch: { sun: '#9AA8D8', sunI: 0.35, hemiTop: '#2A2A3A', hemiBot: '#100C0A', hemi: 0.4, zen: '#0A1028', hor: '#1E2A50', fog: '#0D0B0C', elev: 1.0, az: 0.5, exp: 1.6, fogNear: 4, fogFar: 14, cover: 0, belly: '#000000', amb: '#A090B0', ambI: 0.3, win: 0 },
  tag: { sun: '#FFF2D8', sunI: 2.6, hemiTop: '#BFD8FF', hemiBot: '#5A7040', hemi: 1.2, zen: '#4A8AE0', hor: '#BFDCF4', fog: '#A8CCEE', elev: 0.9, az: 0.7, exp: 1.15, fogNear: 30, fogFar: 140, cover: 0, belly: '#000000', amb: '#FFFFFF', ambI: 0.5, win: 0 },
  kanzlei: { sun: '#8A9AD0', sunI: 0.3, hemiTop: '#2A2A40', hemiBot: '#120C0A', hemi: 0.35, zen: '#0A1028', hor: '#1E2A50', fog: '#0E0B0C', elev: 0.6, az: -0.6, exp: 1.6, fogNear: 5, fogFar: 18, cover: 0, belly: '#000000', amb: '#A08A90', ambI: 0.3, win: 0 },
  kerzen: { sun: '#5A6A9A', sunI: 0.18, hemiTop: '#141A30', hemiBot: '#060408', hemi: 0.25, zen: '#03050C', hor: '#0C1228', fog: '#05070F', elev: 0.5, az: -0.9, exp: 1.6, fogNear: 6, fogFar: 40, cover: 0, belly: '#000000', amb: '#6070A0', ambI: 0.2, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };
// Schnee am Boden (Winter 1975/76), Schneefall im Fenster
export const snowy = (n: number) => n === 3 || n === 8 || n === 15;

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const W = (i: number, dz = 0): V3 => [WIN[i][0], WIN[i][1], HZ + dz];
  return [
    // 1 Hook: das Haus bei Nacht, die zwei „Augen“ glühen; langsames Heranschieben von der Straße
    { t: c(1), p: [0.6, 1.5, 15], l: [0, 4.6, HZ], f: 46, cut: true, ap: 8 },
    { t: end(1), p: [0.4, 1.7, 11.5], l: [0, 4.8, HZ], f: 46, ap: 8 },
    // 2 „1974 … Sechs Menschen sterben in einer Nacht“: die Fassade frontal, die Fenster erlöschen eins nach dem anderen
    { t: c(2), p: [0, 4.3, 9.5], l: [0, 4.3, HZ], f: 50, cut: true, ap: 6 },
    { t: end(2), p: [0, 4.3, 8.0], l: [0, 4.3, HZ], f: 50, ap: 6 },
    // 3 „Ein Jahr später … Billig. Wegen der Geschichte.“: Dämmerung, Umzugswagen, Familie, das Schild klappt um
    { t: c(3), p: [0.5, 1.4, 10.2], l: [0.3, 1.7, 2.5], f: 44, cut: true, ap: 8 },
    { t: T.billig, p: [0.7, 1.35, 9.0], l: [0.5, 1.35, 3.0], f: 44, ap: 9 },
    { t: end(3), p: [0.7, 1.35, 8.7], l: [0.5, 1.35, 3.0], f: 43, ap: 9 },
    // 4 „Fliegenschwärme im Winter“: das Fenster von innen, draußen Schnee, auf dem Glas die Fliegen
    { t: c(4), p: R(0.15, 1.5, 0.6), l: R(0, 1.55, -2.0), f: 46, cut: true, ap: 12 },
    { t: end(4), p: R(0.08, 1.52, -0.4), l: R(0, 1.55, -2.0), f: 46, ap: 14 },
    // 5 „von Stimmen“: die Tür, ein Spalt Schwärze, sie öffnet sich ein Stück
    { t: c(5), p: R(-1.0, 1.4, 0.9), l: R(1.95, 1.1, -0.6), f: 40, cut: true, ap: 11 },
    { t: end(5), p: R(-0.6, 1.35, 0.6), l: R(1.95, 1.1, -0.6), f: 40, ap: 12 },
    // 6 „von Augen am Fenster“: die Mutter von hinten am Fenster, draußen zwei rote Punkte
    { t: c(6), p: R(-0.55, 1.45, 1.4), l: R(0.15, 1.45, -2.0), f: 44, cut: true, ap: 11 },
    { t: T.augen, p: R(-0.45, 1.45, 1.0), l: R(0.05, 1.4, -2.0), f: 44, ap: 11 },
    { t: end(6), p: R(-0.38, 1.42, 0.6), l: R(-0.1, 1.35, -2.0), f: 42, ap: 12 },
    // 7 „Nach 28 Tagen“: der Kalender, 28 Kreuze in Sekunden
    { t: c(7), p: R(-0.45, 1.6, -0.88), l: R(-1.98, 1.6, -0.9), f: 40, cut: true, ap: 14 },
    { t: end(7), p: R(-0.6, 1.6, -0.9), l: R(-1.98, 1.6, -0.9), f: 40, ap: 14 },
    // 8 „flieht sie. Nur mit ihren Kleidern.“: Schnee, die Haustür steht offen, Rücklichter fahren davon
    { t: c(8), p: [-4.0, 2.2, 17.0], l: [0.6, 2.0, HZ], f: 40, cut: true, ap: 6 },
    { t: end(8), p: [-3.4, 2.2, 15.8], l: [0.8, 2.1, HZ], f: 40, ap: 6 },
    // 9 „Ein Buch … ein Film … viele weitere“: von oben auf den Tisch, die Kamera steigt mit dem Stapel
    { t: c(9), p: TB(0.05, 1.55, 0.6), l: TB(0, TABLE_Y, -0.05), f: 42, cut: true, ap: 12 },
    { t: T.film, p: TB(0.12, 1.6, 0.7), l: TB(0.1, TABLE_Y + 0.08, -0.05), f: 42, ap: 12 },
    { t: end(9), p: TB(0.16, 1.7, 1.15), l: TB(0.14, TABLE_Y + 0.22, -0.05), f: 44, ap: 11 },
    // 10 „Die nächsten Besitzer … Nichts Seltsames“: Sommertag, das Paar vor dem Haus, Rasensprenger
    { t: c(10), p: [3.2, 1.6, 11], l: [0, 3.0, HZ], f: 46, cut: true, ap: 6 },
    { t: end(10), p: [2.6, 1.6, 9.2], l: [0, 2.8, HZ], f: 46, ap: 6 },
    // 11 „Doch dann redet … der Anwalt des Täters“: Kanzlei bei Nacht, der Anwalt hinter dem Schreibtisch
    { t: c(11), p: O(0.9, 1.45, 2.6), l: O(-0.1, 1.25, -0.6), f: 44, cut: true, ap: 10 },
    { t: end(11), p: O(0.6, 1.45, 1.9), l: O(-0.15, 1.3, -0.6), f: 42, ap: 11 },
    // 12 „Er sagt: Wir haben diese Horrorgeschichte erfunden“: nah, er hebt das Glas
    { t: c(12), p: O(0.3, 1.45, 2.1), l: O(-0.15, 1.22, -0.75), f: 47, cut: true, ap: 12 },
    { t: end(12), p: O(0.25, 1.45, 1.85), l: O(-0.15, 1.24, -0.75), f: 47, ap: 13 },
    // 13 „bei vielen Flaschen Wein“: dicht über der Tischplatte, Rückfahrt über immer mehr Flaschen, eine rollt
    { t: c(13), p: O(-0.55, DESK_Y + 0.12, 0.12), l: O(-0.2, DESK_Y + 0.12, -0.2), f: 40, cut: true, ap: 18, near: 0.005 },
    { t: end(13), p: O(-0.95, DESK_Y + 0.55, 0.7), l: O(-0.25, DESK_Y + 0.12, -0.2), f: 44, ap: 12, near: 0.005 },
    // 14 „Der Spuk war erfunden“: erst das Haus groß (das Modell), dann Rückfahrt: es steht zwischen den Flaschen
    { t: c(14), p: MH(0.3, 1.6, 12), l: MH(0, 4.7, HZ), f: 46, cut: true, ap: 30, near: 0.002 },
    { t: T.erfunden2 - 0.1, p: MH(0.3, 1.7, 16), l: MH(0, 4.7, HZ), f: 46, ap: 26, near: 0.002 },
    { t: end(14), p: O(0.55, DESK_Y + 0.42, 0.95), l: O(0.1, DESK_Y + 0.08, -0.25), f: 44, ap: 12, near: 0.002 },
    // 15 „Die sechs Toten nicht.“: sechs Kerzen im Schnee vor dem dunklen Haus. Stille.
    { t: c(15), p: [0, 1.0, 5.6], l: [0, 0.6, 1.5], f: 40, cut: true, ap: 8 },
    { t: DURATION, p: [0, 0.95, 4.9], l: [0, 0.6, 1.5], f: 40, ap: 8 },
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
