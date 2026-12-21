// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Akte 02 – Das Phantom von Heilbronn (≈60 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.4) * FPS) / FPS;

// Wortanker
export const T = {
  vierzig: s(4), niemand: s(10), y1993: s(15), ermordet: s(21), dna1: s(25), frau: s(28),
  einbr: s(35), morden: s(37), frankreich: s(39), pistole: s(42), y2007: s(43), heilbronn: s(49), phantom: s(55),
  belohnung: s(59), zeugin: s(63), foto: s(66), maerz: s(68), dna2: s(71), mannes: s(77), unmoeglich: s(80), unmoeglichE: e(80),
  loesung: s(81), staebchen: s(89), verpacken: s(94), nie: s(98), existiert: s(99), jahre: s(101), suchten: s(103), ein: s(105), staebchen2: s(106), ende: e(106),
};
// erstes Wort jeder Einstellung (16 Einstellungen)
const SHOT_WORDS = [0, 9, 15, 22, 29, 42, 43, 50, 56, 60, 67, 78, 81, 92, 95, 100];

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
// BÜRO (Nacht) um den Ursprung: Pinnwand an der Rückwand (Mitte x 0, y 2.0, z -2.85), 3.6 × 2.2 m. Schreibtisch rechts vorn.
export const BOARD_Z = -2.85, BOARD_Y = 2.0, BOARD_W = 3.6, BOARD_H = 2.2;
export const bw = (u: number, v: number, dz = 0): V3 => [u, BOARD_Y + v, BOARD_Z + 0.02 + dz];   // Pinnwand-Koordinate → Welt
// Karte D/A/F auf der Pinnwand: Länge −5…17.5°, Breite 42…55.5°
export const MAP = { u0: -0.75, w: 2.3, v0: -1.02, h: 2.04 };
export const geo = (lon: number, lat: number): [number, number] => [MAP.u0 + ((lon + 5) / 22.5) * MAP.w, MAP.v0 + ((lat - 42) / 13.5) * MAP.h];
// die Phantom-Karte (Silhouette mit „?“) oben links, das Fahndungsplakat darunter
export const CARD: [number, number] = [-1.32, 0.55];
export const POSTER: [number, number] = [-1.32, -0.5];
export const PISTOL: [number, number] = [0.35, -0.42];   // Beweisfoto hängt an der Nadel von Arbois (Frankreich)
// die Tatorte: 0 = Idar-Oberstein 1993, 1–3 = die ersten Fäden, 4 = Heilbronn, danach die Flut
const NAMED: [number, number][] = [[7.31, 49.71], [6.99, 49.24], [8.64, 49.64], [5.77, 46.90], [9.22, 49.14], [14.52, 48.24]];
const CLUSTER: [number, number, number, number, number][] = [   // lon, lat, Streuung lon, Streuung lat, Anzahl
  [8.2, 49.2, 1.6, 1.0, 16], [7.0, 48.4, 0.8, 0.8, 6], [11.6, 47.3, 1.1, 0.25, 5], [14.2, 48.2, 0.9, 0.3, 5], [6.6, 47.9, 0.7, 0.6, 3],
];
export const PINS: [number, number][] = (() => {
  const out = NAMED.map(([lo, la]) => geo(lo, la));
  let k = 0;
  for (const [lo, la, dl, db, n] of CLUSTER) for (let i = 0; i < n; i++, k++) out.push(geo(lo + (rnd(k * 3 + 1) - 0.5) * 2 * dl, la + (rnd(k * 3 + 2) - 0.5) * 2 * db));
  return out;
})();
export const HEILBRONN = 4;
// Schreibtisch rechts vorn, Platte auf 0.78, die grüne Lampe darauf
export const DESK: V3 = [1.5, 0, 0.2];
export const DESK_Y = 0.78;
export const LAMPE: V3 = [1.92, DESK_Y + 0.42, 0.02];
export const AKTE: V3 = [1.42, DESK_Y + 0.015, 0.28];
export const NEWS: V3 = [1.0, DESK_Y, 0.3];
// LABOR um (300, 0, 0): Arbeitsplatte an der Rückwand (Oberkante 0.92), Bildschirm, Wattestäbchen in der offenen Packung
export const LAB: V3 = [300, 0, 0];
export const BENCH_Y = 0.92;
export const L = (x: number, y: number, z: number): V3 => [LAB[0] + x, y, LAB[2] + z];
export const SCREEN = L(0.3, 1.32, -1.08);
export const SWAB = L(-0.05, BENCH_Y + 0.012, -0.55);   // die Spitze des einen Stäbchens
// FABRIK um (300, 0, 40): Förderband entlang x, Oberkante 0.9
export const FAB: V3 = [300, 0, 40];
export const F = (x: number, y: number, z: number): V3 => [FAB[0] + x, y, FAB[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'buero' | 'labor' | 'hell' | 'buerohell';
const TOD: Tod[] = ['buero', 'buero', 'buero', 'labor', 'buero', 'buero', 'buero', 'buero', 'buero', 'buero', 'labor', 'labor', 'hell', 'hell', 'buerohell', 'buero'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
// Nacht: Mondlicht kühl von links durchs Fenster, die Schreibtischlampe warm; Rot nur in den Fäden. Auflösung: grelles Weiß.
const PALS: Record<Tod, Pal> = {
  buero: { sun: '#8AA6FF', sunI: 0.55, hemiTop: '#2A3866', hemiBot: '#140F1C', hemi: 0.4, zen: '#0A1028', hor: '#1E2A50', fog: '#0B0F1C', elev: 0.45, az: -1.2, exp: 1.6, fogNear: 7, fogFar: 32, cover: 0, belly: '#000000', amb: '#7C88E0', ambI: 0.35, win: 0 },
  labor: { sun: '#A8D0FF', sunI: 0.45, hemiTop: '#30486A', hemiBot: '#10141C', hemi: 0.45, zen: '#0A1028', hor: '#1E2A50', fog: '#0C1420', elev: 0.7, az: 0.4, exp: 1.6, fogNear: 6, fogFar: 24, cover: 0, belly: '#000000', amb: '#80B0E8', ambI: 0.35, win: 0 },
  hell: { sun: '#FFFFFF', sunI: 2.4, hemiTop: '#F2F6FF', hemiBot: '#A8B0BC', hemi: 1.3, zen: '#FFFFFF', hor: '#FFFFFF', fog: '#DDE4EC', elev: 1.2, az: 0.3, exp: 1.25, fogNear: 6, fogFar: 30, cover: 0, belly: '#000000', amb: '#FFFFFF', ambI: 0.7, win: 0 },
  buerohell: { sun: '#F4F8FF', sunI: 1.9, hemiTop: '#E8EEFA', hemiBot: '#8A8E98', hemi: 1.1, zen: '#FFFFFF', hor: '#FFFFFF', fog: '#C8CED8', elev: 1.1, az: -0.4, exp: 1.3, fogNear: 7, fogFar: 32, cover: 0, belly: '#000000', amb: '#FFFFFF', ambI: 0.6, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const B = (u: number, v: number, dz: number): V3 => bw(u, v, dz);
const [cu, cv] = CARD, [hu, hv] = PINS[HEILBRONN], [iu, iv] = PINS[0];
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Hook: das dunkle Büro, die Pinnwand im Lampenlicht, Fahrt auf die Silhouette
    { t: c(1), p: [-0.3, 1.95, 3.1], l: [-0.35, 2.05, BOARD_Z], f: 50, cut: true, ap: 10 },
    { t: T.vierzig, p: [-0.4, 2.0, 2.4], l: [-0.5, 2.1, BOARD_Z], f: 48, ap: 10 },
    { t: end(1), p: [-0.7, 2.3, 0.9], l: [cu, BOARD_Y + cv, BOARD_Z], f: 42, ap: 12 },
    // 2 „und niemand hat sie je gesehen“: groß die Karte mit dem Fragezeichen, langsames Hineinschieben
    { t: c(2), p: B(cu + 0.12, cv - 0.02, 1.35), l: B(cu, cv, 0), f: 40, cut: true, ap: 14 },
    { t: end(2), p: B(cu + 0.05, cv, 1.0), l: B(cu, cv, 0), f: 40, ap: 15 },
    // 3 „1993, Idar-Oberstein“: die erste Nadel sticht in die Karte
    { t: c(3), p: B(iu + 0.16, iv + 0.02, 1.05), l: B(iu + 0.09, iv + 0.09, 0), f: 42, cut: true, ap: 14 },
    { t: end(3), p: B(iu + 0.12, iv + 0.04, 0.85), l: B(iu + 0.08, iv + 0.08, 0), f: 42, ap: 15 },
    // 4 „Am Tatort: die DNA einer unbekannten Frau“: Labor, der Bildschirm zeigt das Profil
    { t: c(4), p: L(1.0, 1.45, 1.5), l: L(0.0, 1.2, -0.9), f: 44, cut: true, ap: 12 },
    { t: end(4), p: L(0.8, 1.42, 1.15), l: L(0.05, 1.22, -0.9), f: 42, ap: 13 },
    // 5 „Dann taucht sie überall auf …“: die Karte halbnah, drei Fäden spannen sich
    { t: c(5), p: [-0.25, 2.2, 1.6], l: [-0.35, 2.15, BOARD_Z], f: 50, cut: true, ap: 9 },
    { t: end(5), p: [-0.3, 2.15, 1.25], l: [-0.32, 2.1, BOARD_Z], f: 50, ap: 9 },
    // 6 „Spielzeugpistole“: das Beweisfoto an der Wand, Faden kommt an
    { t: c(6), p: B(PISTOL[0] + 0.1, PISTOL[1] + 0.04, 0.8), l: B(PISTOL[0], PISTOL[1], 0), f: 40, cut: true, ap: 15 },
    { t: end(6), p: B(PISTOL[0] + 0.06, PISTOL[1] + 0.03, 0.68), l: B(PISTOL[0], PISTOL[1], 0), f: 40, ap: 15 },
    // 7 „2007 … Heilbronn“: die ganze Wand, die Flut der Fäden, der Ermittler davor; langsam auf Heilbronn
    { t: c(7), p: [0.2, 1.7, 3.6], l: [-0.2, 2.0, BOARD_Z], f: 50, cut: true, ap: 9 },
    { t: T.heilbronn, p: [0.7, 1.85, 2.2], l: [hu * 0.6, BOARD_Y + hv, BOARD_Z], f: 48, ap: 10 },
    { t: end(7), p: [0.6, 1.95, 1.6], l: [hu * 0.7, BOARD_Y + hv, BOARD_Z], f: 46, ap: 10 },
    // 8 „Die Presse nennt sie: das Phantom“: die Zeitung klatscht auf den Schreibtisch
    { t: c(8), p: [NEWS[0] + 0.05, 1.75, NEWS[2] + 0.85], l: [NEWS[0], DESK_Y, NEWS[2] - 0.1], f: 42, cut: true, ap: 12 },
    { t: end(8), p: [NEWS[0] + 0.03, 1.55, NEWS[2] + 0.62], l: [NEWS[0], DESK_Y, NEWS[2] - 0.1], f: 40, ap: 13 },
    // 9 „300.000 Euro Belohnung“: das Fahndungsplakat, der Stempel knallt
    { t: c(9), p: B(POSTER[0] + 0.1, POSTER[1] + 0.03, 1.2), l: B(POSTER[0], POSTER[1], 0), f: 40, cut: true, ap: 14 },
    { t: T.belohnung, p: B(POSTER[0] + 0.06, POSTER[1] + 0.02, 1.05), l: B(POSTER[0], POSTER[1], 0), f: 40, ap: 14 },
    { t: end(9), p: B(POSTER[0] + 0.05, POSTER[1] + 0.02, 1.0), l: B(POSTER[0], POSTER[1], 0), f: 40, ap: 14 },
    // 10 „keine einzige Zeugin, kein einziges Foto“: der Ermittler müde am Schreibtisch, der leere Bilderrahmen
    { t: c(10), p: [0.5, 1.4, 2.4], l: [1.45, 1.15, -0.3], f: 42, cut: true, ap: 12 },
    { t: end(10), p: [0.7, 1.4, 1.95], l: [1.45, 1.2, -0.3], f: 40, ap: 13 },
    // 11 „März 2009 … Fingerabdrücken eines Mannes“: Labor, Ermittler und Laborantin am Bildschirm
    { t: c(11), p: L(0.25, 1.45, 2.0), l: L(0.25, 1.22, -0.8), f: 60, cut: true, ap: 11 },
    { t: T.mannes, p: L(0.22, 1.42, 1.35), l: L(0.28, 1.26, -0.9), f: 56, ap: 12 },
    { t: end(11), p: L(0.23, 1.42, 1.28), l: L(0.28, 1.27, -0.9), f: 55, ap: 12 },
    // 12 „Das ist unmöglich.“: Stillstand, der Ermittler groß, nichts bewegt sich
    { t: c(12), p: L(0.5, 1.5, 1.05), l: L(0.8, 1.47, -0.1), f: 38, cut: true, ap: 16 },
    { t: end(12), p: L(0.5, 1.5, 1.05), l: L(0.8, 1.47, -0.1), f: 38, ap: 16 },
    // 13 „Die Lösung …“: grelles Licht, Sturz in ein einzelnes Wattestäbchen
    { t: c(13), p: L(0.25, 1.55, 0.7), l: L(-0.05, BENCH_Y, -0.58), f: 46, cut: true, ap: 10, near: 0.002 },
    { t: T.staebchen, p: L(0.02, 1.03, -0.42), l: SWAB, f: 40, ap: 18, near: 0.002 },
    { t: end(13), p: L(-0.035, 0.955, -0.5), l: SWAB, f: 38, ap: 26, near: 0.002 },
    // 14 „Verunreinigt beim Verpacken“: das Fließband in der Fabrik, Kamera fährt mit
    { t: c(14), p: F(-1.5, 1.2, 1.1), l: F(0.2, 1.1, -0.7), f: 50, cut: true, ap: 10 },
    { t: end(14), p: F(-1.0, 1.15, 0.95), l: F(0.6, 1.1, -0.7), f: 50, ap: 10 },
    // 15 „das Phantom hat nie existiert“: das Büro im kalten Licht, die Silhouette zerfällt, die Fäden fallen
    { t: c(15), p: [-0.85, 2.25, 0.9], l: [-1.0, 2.2, BOARD_Z], f: 48, cut: true, ap: 10 },
    { t: end(15), p: [-0.9, 2.15, 0.5], l: [-1.05, 2.1, BOARD_Z], f: 48, ap: 10 },
    // 16 „16 Jahre lang suchten sie: ein Wattestäbchen“: die Akte schließt sich, ein Stäbchen fällt darauf
    { t: c(16), p: [AKTE[0] + 0.05, 1.5, AKTE[2] + 0.95], l: [AKTE[0], DESK_Y, AKTE[2] - 0.02], f: 40, cut: true, ap: 12 },
    { t: DURATION, p: [AKTE[0] + 0.02, 1.32, AKTE[2] + 0.62], l: [AKTE[0], DESK_Y, AKTE[2] - 0.02], f: 40, ap: 13 },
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
