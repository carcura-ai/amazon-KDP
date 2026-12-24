// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 08 – Hinterkaifeck (≈64 s, „Ungelöst“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1943: s(1), bomber: s(4), peil: s(14), kaputt: s(16), schwarz: s(20), meer: s(29), hinweg: s(35), weiter: s(37), stunden: s(39),
  tank: s(44), leer: s(46), neun: s(47), fallschirm: s(52), dunkle: s(55), allein: s(59), verschwindet: s(62), sahara: s(72),
  gewehre: s(79), funk: s(82), thermos: s(86), tee: s(89), trinkbar: s(90), spur: s(96), maenner: s(103), tagebuch: s(108), acht: s(109),
  flasche: s(117), wueste: s(127), teile: s(129), eingebaut: s(137), stuerzte: s(140), meer2: s(142), frage: s(146), ende: e(152),
};
// erstes Wort jeder Einstellung (17 Einstellungen)
const SHOT_WORDS = [0, 13, 21, 30, 41, 47, 56, 63, 78, 84, 91, 97, 109, 119, 129, 138, 143];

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
// HIMMEL um den Ursprung: der Bomber (Nase +x) bei (0,0,0), Boden tief unten (y = GROUND_Y). In 1 und 3 läuft der Boden unter ihm weg,
// in 6 und 7 fliegt er selbst davon (planeAway).
export const GROUND_Y = -40;
// STÜTZPUNKT um (400, 0, 0): Rollfeld, Zelte, Leuchtkugeln; der Bomber zieht hoch darüber hinweg
export const BA: V3 = [400, 0, 0];
export const BP = (x: number, y: number, z: number): V3 => [BA[0] + x, y, BA[2] + z];
// COCKPIT um (200, 0, 0): Instrumentenbrett bei z -0.6 (Front +z)
export const CK: V3 = [200, 0, 0];
export const CP = (x: number, y: number, z: number): V3 => [CK[0] + x, y, CK[2] + z];
// WÜSTE um (600, 0, 0): das Wrack in zwei Teilen, Funkgerät und Thermoskanne im Sand; Tagebuch bei DIARY
export const DS: V3 = [600, 0, 0];
export const DP = (x: number, y: number, z: number): V3 => [DS[0] + x, y, DS[2] + z];
export const DIARY: V3 = [520, 0, 0];
// MARSCH um (1200, 0, 0): fünf Männer laufen durch die Dünen
export const WK: V3 = [1200, 0, 0];
export const WP = (x: number, y: number, z: number): V3 => [WK[0] + x, y, WK[2] + z];
// HALLE um (800, 0, 0) und MEER um (1000, 0, 0)
export const HG: V3 = [800, 0, 0];
export const HP = (x: number, y: number, z: number): V3 => [HG[0] + x, y, HG[2] + z];
export const SE: V3 = [1000, 0, 0];
export const SEP = (x: number, y: number, z: number): V3 => [SE[0] + x, y, SE[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'cockpit' | 'wueste' | 'abend' | 'halle' | 'see' | 'mond';
const TOD: Tod[] = ['nacht', 'cockpit', 'nacht', 'nacht', 'cockpit', 'nacht', 'nacht', 'wueste', 'wueste', 'wueste', 'wueste', 'wueste', 'abend', 'abend', 'halle', 'see', 'mond'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#8098D8', sunI: 0.9, hemiTop: '#2A3460', hemiBot: '#0A0C14', hemi: 0.45, zen: '#02040E', hor: '#10183A', fog: '#0A1024', elev: 0.6, az: -0.6, exp: 1.35, fogNear: 30, fogFar: 140, cover: 0.15, belly: '#0A1020', amb: '#7080C0', ambI: 0.28, win: 0 },
  cockpit: { sun: '#FF8060', sunI: 0.15, hemiTop: '#3A2A28', hemiBot: '#0A0606', hemi: 0.25, zen: '#020206', hor: '#0A0C18', fog: '#060608', elev: 1.0, az: 0.3, exp: 1.5, fogNear: 3, fogFar: 14, cover: 0, belly: '#000000', amb: '#FF9070', ambI: 0.18, win: 0 },
  wueste: { sun: '#FFF0D8', sunI: 1.25, hemiTop: '#A8C0E0', hemiBot: '#D8B888', hemi: 0.75, zen: '#5A8AC8', hor: '#E8D8C0', fog: '#E0D0B8', elev: 0.9, az: 0.6, exp: 1.0, fogNear: 30, fogFar: 160, cover: 0.05, belly: '#C8B898', amb: '#FFE8C8', ambI: 0.45, win: 0 },
  abend: { sun: '#FF9A50', sunI: 1.1, hemiTop: '#6A5A88', hemiBot: '#C08858', hemi: 0.55, zen: '#3A3A6A', hor: '#F0A060', fog: '#C88A68', elev: 0.08, az: -1.3, exp: 1.1, fogNear: 30, fogFar: 160, cover: 0.2, belly: '#6A4A48', amb: '#FFB080', ambI: 0.35, win: 0 },
  halle: { sun: '#FFD8A0', sunI: 0.3, hemiTop: '#4A3828', hemiBot: '#1A120C', hemi: 0.32, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 20, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.22, win: 0 },
  see: { sun: '#E88A68', sunI: 0.6, hemiTop: '#4A4A70', hemiBot: '#1A2030', hemi: 0.45, zen: '#1A1E3A', hor: '#A86A60', fog: '#4A4458', elev: 0.06, az: -1.2, exp: 1.2, fogNear: 30, fogFar: 160, cover: 0.6, belly: '#3A3040', amb: '#C08878', ambI: 0.3, win: 0 },
  mond: { sun: '#A8B8F0', sunI: 0.7, hemiTop: '#2A3460', hemiBot: '#4A4438', hemi: 0.45, zen: '#04081A', hor: '#1A2448', fog: '#141C34', elev: 0.5, az: 0.9, exp: 1.3, fogNear: 30, fogFar: 140, cover: 0.1, belly: '#0A1020', amb: '#8090C8', ambI: 0.3, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// Bahnen (Welt und Besetzung nutzen dieselben)
export const SPEED = 14;
export const planeOver = (t: number): V3 => BP(-40 + (t - cutOf(4)) * SPEED, 15, -6);
export const planeAway = (t: number): V3 => { const u = t - cutOf(6); return [u * 9, -u * 0.4, -u * 4]; };
export const paraAt = (t: number, k: number): V3 => { const t0 = cutOf(6) + 0.5 + k * 0.28; const u = Math.max(0, t - t0); const x0 = (t0 - cutOf(6)) * 9 - 1.5; return [x0 - 1.2, -1.5 - Math.min(u, 0.6) * 4 - Math.max(0, u - 0.6) * 1.4, (rnd(k) - 0.5) * 3 - (t0 - cutOf(6)) * 4]; };
export const paraOpen = (t: number, k: number) => clamp((t - (cutOf(6) + 0.5 + k * 0.28) - 0.45) / 0.25);
export const walker = (t: number, k: number): V3 => { const u = t - cutOf(13); return WP(-6 + u * 0.55 - k * 1.3, 0, (k % 2) * 0.4); };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 der Bomber in der Nacht, von schräg hinten, langsam heran
    { t: c(1), p: [-12, 6.5, 12], l: [0.5, 0, 0], f: 40, cut: true, ap: 8, r: 0.04 },
    { t: end(1), p: [-9.5, 5.0, 9.5], l: [0.8, 0, 0], f: 40, ap: 8, r: -0.03 },
    // 2 Cockpit: der Kompass dreht, der Pilot
    { t: c(2), p: CP(0.05, 1.2, 0.9), l: CP(-0.1, 1.05, -0.6), f: 40, cut: true, ap: 12 },
    { t: end(2), p: CP(-0.15, 1.12, 0.45), l: CP(-0.25, 1.05, -0.6), f: 40, ap: 12 },
    // 3 hinaus in die Schwärze: unten sieht es aus wie Meer
    { t: c(3), p: [1.6, 1.0, 1.4], l: [5, -10, 10], f: 40, cut: true, ap: 10 },
    { t: end(3), p: [1.6, 0.95, 1.5], l: [6, -12, 11], f: 40, ap: 10 },
    // 4 der Stützpunkt: Leuchtkugeln steigen, der Bomber zieht hoch darüber hinweg
    { t: c(4), p: BP(4, 1.4, 34), l: BP(-6, 8, -4), f: 40, cut: true, ap: 7 },
    { t: end(4), p: BP(4.5, 1.3, 33), l: BP(10, 11, -5), f: 40, ap: 7 },
    // 5 die Tankanzeige fällt
    { t: c(5), p: CP(0.3, 1.18, 0.35), l: CP(0.25, 1.05, -0.6), f: 40, cut: true, ap: 14 },
    { t: end(5), p: CP(0.27, 1.1, 0.05), l: CP(0.25, 1.05, -0.6), f: 40, ap: 14 },
    // 6 neun Fallschirme öffnen sich in der Dunkelheit
    { t: c(6), p: [-4, -2.5, 10], l: [1.5, -2.5, -2], f: 40, cut: true, ap: 8 },
    { t: end(6), p: [-4, -3.5, 9], l: [1.5, -4, -3], f: 40, ap: 8 },
    // 7 das leere Flugzeug fliegt allein weiter
    { t: c(7), p: [-4, -1.5, 10], l: [12, -1, -6], f: 40, cut: true, ap: 8 },
    { t: end(7), p: [-4, -1.5, 10], l: [30, -2, -14], f: 40, ap: 8 },
    // 8 fünfzehn Jahre später: das Wrack mitten in den Dünen, von hoch oben
    { t: c(8), p: DP(22, 30, 30), l: DP(0, 0, 0), f: 40, cut: true, ap: 6 },
    { t: end(8), p: DP(14, 16, 20), l: DP(0, 0.5, 0), f: 40, ap: 6 },
    // 9 Maschinengewehr, dann das Funkgerät
    { t: c(9), p: DP(1.5, 1.0, 3.2), l: DP(0.7, 0.7, 0.9), f: 40, cut: true, ap: 10 },
    { t: T.funk - 0.25, p: DP(1.4, 0.95, 3.0), l: DP(0.7, 0.7, 0.9), f: 40, ap: 10 },
    { t: T.funk + 0.2, p: DP(-1.0, 0.9, 4.3), l: DP(-1.0, 0.35, 2.4), f: 40, ap: 11 },
    { t: end(9), p: DP(-1.0, 0.85, 4.0), l: DP(-1.0, 0.35, 2.4), f: 40, ap: 11 },
    // 10 die Thermoskanne
    { t: c(10), p: DP(0.9, 0.5, 3.9), l: DP(0.5, 0.18, 2.7), f: 40, cut: true, ap: 13 },
    { t: end(10), p: DP(0.8, 0.42, 3.5), l: DP(0.5, 0.18, 2.7), f: 40, ap: 13 },
    // 11 von der Crew keine Spur: leere Dünen
    { t: c(11), p: DP(-12, 2.2, 26), l: DP(-30, 2, -20), f: 40, cut: true, ap: 6 },
    { t: end(11), p: DP(-13, 2.2, 25), l: DP(-34, 2, -20), f: 40, ap: 6 },
    // 12 ein Tagebuch im Sand
    { t: c(12), p: [DIARY[0] + 0.2, 1.1, 0.9], l: [DIARY[0], 0.02, 0], f: 40, cut: true, ap: 14 },
    { t: end(12), p: [DIARY[0] + 0.15, 0.85, 0.65], l: [DIARY[0], 0.02, 0], f: 40, ap: 14 },
    // 13 acht Tage: die Männer laufen in die Abendsonne
    { t: c(13), p: WP(-2, 1.0, 9), l: WP(-5, 1.0, 0), f: 40, cut: true, ap: 7 },
    { t: end(13), p: WP(-1, 1.0, 9), l: WP(-3.5, 1.0, 0), f: 40, ap: 7 },
    // 14 hoch hinauf: Dünen bis zum Horizont
    { t: c(14), p: WP(-1, 3, 12), l: WP(-3, 0.5, 0), f: 40, cut: true, ap: 6 },
    { t: end(14), p: WP(2, 40, 40), l: WP(-3, 0, 0), f: 40, ap: 6 },
    // 15 die Halle: ein Teil des Wracks mit Anhänger
    { t: c(15), p: HP(0.4, 1.3, 1.6), l: HP(0.1, 0.95, 0), f: 40, cut: true, ap: 12 },
    { t: end(15), p: HP(0.3, 1.2, 1.15), l: HP(0.15, 0.95, 0), f: 40, ap: 12 },
    // 16 eine andere Maschine sinkt über dem Meer
    { t: c(16), p: SEP(-14, 3, 22), l: SEP(2, 4, 0), f: 40, cut: true, ap: 6 },
    { t: end(16), p: SEP(-13, 2.6, 21), l: SEP(6, 1, 0), f: 40, ap: 6 },
    // 17 das Wrack im Mondlicht, die Frage
    { t: c(17), p: DP(10, 2.2, 12), l: DP(0, 1.0, 0), f: 40, cut: true, ap: 7 },
    { t: DURATION, p: DP(7, 1.7, 8.5), l: DP(0, 1.0, 0), f: 40, ap: 7 },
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

