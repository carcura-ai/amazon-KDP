// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 05 – Somerton Man (≈56 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1948: s(1), adelaide: s(5), mann: s(9), gekleidet: s(11), papiere: s(13), etiketten: s(19), heraus: s(20), tasche: s(24), fetzen: s(26),
  woerter: s(28), tamam: s(30), vorbei: s(34), gedicht: s(40), buch: s(44), auto: s(49), seite: s(53), buchst: s(54), code: s(56),
  ueber: s(63), jahre: s(65), namen: s(71), y2022: s(73), dna: s(76), maske: s(81), stamm: s(83), treffer: s(85), ingenieur: s(90), melbourne: s(92),
  wer: s(93), jetzt: s(98), wie: s(99), ende: e(102),
};
// erstes Wort jeder Einstellung (13 Einstellungen)
const SHOT_WORDS = [0, 10, 14, 21, 27, 35, 50, 63, 72, 82, 86, 93, 99];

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
// STRAND um den Ursprung: Ufermauer bei z −3 (entlang x), Meer ab z +6, der Hut im Sand bei HAT
export const HAT: V3 = [0.6, 0, -1.6];
// WACHE um (200, 0, 0): Tisch, Kleiderständer mit Jackett, Schere, Papierfetzen
export const WA: V3 = [200, 0, 0];
export const WP = (x: number, y: number, z: number): V3 => [WA[0] + x, y, WA[2] + z];
export const DESK_Y = 0.78;
// AUTO um (400, 0, 0): ein Wagen der 40er bei Nacht, das Buch auf dem Rücksitz
export const AU: V3 = [400, 0, 0];
export const AP = (x: number, y: number, z: number): V3 => [AU[0] + x, y, AU[2] + z];
// LABOR um (600, 0, 0): Mikroskop, Bildschirm, Stammbaum an der Wand, Karteikarte
export const LA: V3 = [600, 0, 0];
export const LP = (x: number, y: number, z: number): V3 => [LA[0] + x, y, LA[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'strand' | 'wache' | 'auto' | 'labor';
const TOD: Tod[] = ['strand', 'wache', 'wache', 'wache', 'wache', 'auto', 'wache', 'wache', 'labor', 'labor', 'wache', 'strand', 'strand'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  strand: { sun: '#FFC8A0', sunI: 1.3, hemiTop: '#7A86A8', hemiBot: '#C8A888', hemi: 0.6, zen: '#2A3458', hor: '#E8A888', fog: '#A8A0B0', elev: 0.12, az: 0.4, exp: 1.2, fogNear: 12, fogFar: 70, cover: 0.35, belly: '#6A5A6A', amb: '#C8B8C8', ambI: 0.35, win: 0 },
  wache: { sun: '#FFE0B0', sunI: 0.35, hemiTop: '#3A3430', hemiBot: '#14100C', hemi: 0.35, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFD8A0', ambI: 0.25, win: 0 },
  auto: { sun: '#7A8CC8', sunI: 0.4, hemiTop: '#1A2240', hemiBot: '#0A0C14', hemi: 0.3, zen: '#04060E', hor: '#141A30', fog: '#0A0E1A', elev: 0.8, az: 0.6, exp: 1.5, fogNear: 6, fogFar: 30, cover: 0, belly: '#000000', amb: '#8090C0', ambI: 0.25, win: 0 },
  labor: { sun: '#E8F0FF', sunI: 0.5, hemiTop: '#3A4458', hemiBot: '#14181E', hemi: 0.45, zen: '#0A0E14', hor: '#141A22', fog: '#0E1218', elev: 1.0, az: 0.2, exp: 1.4, fogNear: 5, fogFar: 18, cover: 0, belly: '#000000', amb: '#C8D8F0', ambI: 0.3, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Morgengrauen am Strand, die Mauer, der Hut im Sand
    { t: c(1), p: [2.6, 1.1, 3.6], l: [0.5, 0.35, -1.6], f: 40, cut: true, ap: 7 },
    { t: end(1), p: [2.2, 0.95, 2.8], l: [0.55, 0.3, -1.6], f: 40, ap: 7 },
    // 2 „Gut gekleidet. Keine Papiere.“: das Jackett am Ständer, die leere Brieftasche
    { t: c(2), p: WP(0.2, 1.4, 3.6), l: WP(-0.3, 1.1, -0.6), f: 40, cut: true, ap: 10 },
    { t: end(2), p: WP(0.1, 1.35, 3.0), l: WP(-0.3, 1.1, -0.6), f: 40, ap: 10 },
    // 3 „alle Etiketten herausgeschnitten“: nah am Kragen innen
    { t: c(3), p: WP(-0.3, 1.55, 0.6), l: WP(-0.6, 1.45, -0.62), f: 40, cut: true, ap: 13 },
    { t: end(3), p: WP(-0.35, 1.52, 0.3), l: WP(-0.6, 1.45, -0.62), f: 40, ap: 14 },
    // 4 „In einer versteckten Tasche: ein Papierfetzen“: von oben auf den Tisch, die Pinzette zieht ihn heraus
    { t: c(4), p: WP(0.55, 2.2, 0.35), l: WP(0.55, DESK_Y, 0.14), f: 40, cut: true, ap: 13 },
    { t: end(4), p: WP(0.55, 1.85, 0.3), l: WP(0.55, DESK_Y, 0.14), f: 40, ap: 14 },
    // 5 „Tamám Schud“: der Fetzen groß
    { t: c(5), p: WP(0.55, 1.35, 0.12), l: WP(0.55, DESK_Y, 0.1), f: 40, cut: true, ap: 15 },
    { t: end(5), p: WP(0.55, 1.22, 0.14), l: WP(0.55, DESK_Y, 0.11), f: 40, ap: 15 },
    // 6 das Auto bei Nacht, das Buch auf dem Rücksitz
    { t: c(6), p: AP(5.0, 1.9, 7.0), l: AP(0, 0.7, 0), f: 40, cut: true, ap: 8 },
    { t: end(6), p: AP(2.4, 1.5, 3.6), l: AP(-0.4, 0.8, 0), f: 40, ap: 10 },
    // 7 die letzte Seite mit dem Code
    { t: c(7), p: WP(-0.5, 1.85, 0.3), l: WP(-0.5, DESK_Y, 0.06), f: 40, cut: true, ap: 14 },
    { t: end(7), p: WP(-0.5, 1.65, 0.26), l: WP(-0.5, DESK_Y, 0.06), f: 40, ap: 14 },
    // 8 „Über siebzig Jahre lang hat der Mann keinen Namen“: die Karteikarte, die Jahreszahl läuft
    { t: c(8), p: WP(1.5, 1.7, 0.35), l: WP(1.5, DESK_Y, 0.07), f: 40, cut: true, ap: 13 },
    { t: end(8), p: WP(1.5, 1.5, 0.3), l: WP(1.5, DESK_Y, 0.07), f: 40, ap: 13 },
    // 9 Labor: Forscherin am Mikroskop, auf dem Bildschirm die DNA
    { t: c(9), p: LP(0.5, 1.5, 5.2), l: LP(0.05, 1.05, -0.6), f: 40, cut: true, ap: 9 },
    { t: end(9), p: LP(0.4, 1.45, 4.6), l: LP(0.05, 1.05, -0.6), f: 40, ap: 9 },
    // 10 der Stammbaum an der Wand, ein Treffer leuchtet
    { t: c(10), p: LP(-1.6, 1.6, 2.6), l: LP(-1.6, 1.45, -1.2), f: 40, cut: true, ap: 11 },
    { t: end(10), p: LP(-1.6, 1.6, 2.1), l: LP(-1.6, 1.48, -1.2), f: 40, ap: 11 },
    // 11 die Karteikarte füllt sich
    { t: c(11), p: WP(1.5, 1.6, 0.3), l: WP(1.5, DESK_Y, 0.07), f: 40, cut: true, ap: 13 },
    { t: end(11), p: WP(1.5, 1.45, 0.28), l: WP(1.5, DESK_Y, 0.07), f: 40, ap: 13 },
    // 12 zurück am Strand: weit, leer
    { t: c(12), p: [-3, 1.2, 8], l: [0.5, 0.5, -1.6], f: 40, cut: true, ap: 7 },
    { t: end(12), p: [-2.6, 1.15, 7], l: [0.5, 0.5, -1.6], f: 40, ap: 7 },
    // 13 „Wie er starb, nicht.“: tief am Hut, das Meer dahinter
    { t: c(13), p: [1.3, 0.45, 0.4], l: [0.6, 0.15, -1.6], f: 40, cut: true, ap: 12 },
    { t: DURATION, p: [1.15, 0.42, 0.0], l: [0.6, 0.15, -1.6], f: 40, ap: 12 },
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
