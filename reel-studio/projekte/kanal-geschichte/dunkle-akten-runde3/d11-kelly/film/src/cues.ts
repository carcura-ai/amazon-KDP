// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 11 – Die Nacht von Kelly (≈44 s, „Wahr oder erfunden?“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';
import guns from './guns.json';
export const GUNS = guns as number[];

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = { gesicht: s(28), augen: s(30), ohren: s(33), krallen: s(35), scheibe: 18.75, spur: s(73), weg: s(82), wieder: s(84), wesen: s(86), familie: s(90), frage: s(98), erfunden: s(103), ende: e(104) };
const SHOT_WORDS = [0, 6, 11, 16, 18, 23, 30, 36, 39, 42, 45, 50, 54, 58, 63, 69, 75, 83, 91, 98];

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
// HOF um den Ursprung: Farmhaus-Front bei z 0 (schaut nach +z), Tür x 0, Fenster x ±1.9, Hof davor
// STUBE um (300,0,0): Rückwand z -1.5 mit Fenster (x -0.9, y 1.2) und Tür (x 1.4)
export const IP = (x: number, y: number, z: number): V3 => [300 + x, y, z];
// STRASSE um (600,0,0): das Auto rast nach +x (carX), Bäume stehen
export const RP = (x: number, y: number, z: number): V3 => [600 + x, y, z];
export const WINDOW: V3 = [300 - 0.9, 1.2, -1.5];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'stube' | 'dunkel' | 'tag';
const TOD: Tod[] = ['nacht', 'nacht', 'nacht', 'nacht', 'stube', 'stube', 'nacht', 'stube', 'nacht', 'stube', 'nacht', 'nacht', 'nacht', 'nacht', 'nacht', 'nacht', 'stube', 'dunkel', 'tag', 'tag'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#C8D8FF', sunI: 1.5, hemiTop: '#6A88C8', hemiBot: '#3A4A48', hemi: 0.95, zen: '#1A2C58', hor: '#4A6AA8', fog: '#2E4A80', elev: 0.7, az: 0.7, exp: 1.35, fogNear: 14, fogFar: 70, cover: 0, belly: '#0A1020', amb: '#A8BCF0', ambI: 0.5, win: 0 },
  stube: { sun: '#FFD8A0', sunI: 0.25, hemiTop: '#C89860', hemiBot: '#5A3A24', hemi: 0.75, zen: '#1A2C58', hor: '#4A6AA8', fog: '#2E4A80', elev: 1.0, az: 0.4, exp: 1.35, fogNear: 14, fogFar: 60, cover: 0, belly: '#000000', amb: '#FFD0A0', ambI: 0.5, win: 0 },
  dunkel: { sun: '#8098D8', sunI: 0.4, hemiTop: '#4A62A0', hemiBot: '#1E2230', hemi: 0.6, zen: '#1A2C58', hor: '#4A6AA8', fog: '#2E4A80', elev: 1.0, az: 0.4, exp: 1.3, fogNear: 14, fogFar: 60, cover: 0, belly: '#000000', amb: '#90A8E8', ambI: 0.4, win: 0 },
  tag: { sun: '#FFF0D0', sunI: 2.2, hemiTop: '#B8D0F0', hemiBot: '#8A9068', hemi: 0.95, zen: '#6A9AD0', hor: '#D8E0E0', fog: '#BCD0DC', elev: 0.75, az: 0.8, exp: 1.0, fogNear: 25, fogFar: 110, cover: 0, belly: '#C8B898', amb: '#FFF0D8', ambI: 0.55, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// Bahnen (Welt und Besetzung nutzen dieselben)
export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];
export const RUNX = (t: number, k: number) => 1.1 + (t - cutOf(12)) * 2.6 - k * 0.42;           // Flucht zum Auto
export const roadOff = (t: number) => (t - cutOf(13)) * 17;                                      // Fahrt zur Polizei: Straße läuft, Auto bleibt im Bild
export const since = (t: number, a: number) => t - a;
export const gunK = (t: number) => { let k = 0; for (const g of GUNS) { const d = t - g; if (d >= 0 && d < 0.11) k = Math.max(k, 1 - d / 0.11); } return k; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  const W = WINDOW;
  return [
    // 1 HOOK: Schüsse von der Haustür, ein Wesen springt durchs Bild
    { t: c(1), p: [0.7, 0.7, 7.2], l: [0.1, 1.35, 0], f: 40, cut: true, ap: 10 },
    { t: end(1), p: [0.4, 0.65, 5.4], l: [0.1, 1.2, 0], f: 40, ap: 10 },
    // 2 das Ziel: ein Wesen im Hof wird getroffen
    { t: c(2), p: [0.3, 0.75, 1.6], l: [0, 0.6, 4.2], f: 40, cut: true, ap: 10 },
    { t: end(2), p: [0.15, 0.6, 2.2], l: [0, 0.5, 4.6], f: 40, ap: 10 },
    // 3 es steht wieder auf und springt auf uns zu
    { t: c(3), p: [0.0, 0.4, 1.7], l: [0, 0.4, 5], f: 40, cut: true, ap: 10, r: 0.08 },
    { t: end(3), p: [0.0, 0.62, 1.8], l: [0, 0.62, 5], f: 40, ap: 10, r: -0.04 },
    // 4 Kentucky: das Farmhaus im Mondlicht
    { t: c(4), p: [7, 5.5, 18], l: [0, 1.8, 0], f: 40, cut: true, ap: 5 },
    { t: end(4), p: [4.5, 2.8, 13.5], l: [0, 1.7, 0], f: 40, ap: 5 },
    // 5 zwölf Menschen in der Stube
    { t: c(5), p: IP(-0.9, 1.5, 5.6), l: IP(0, 0.75, 0), f: 40, cut: true, ap: 8 },
    { t: end(5), p: IP(0.5, 1.2, 4.7), l: IP(0, 0.8, 0), f: 40, ap: 8 },
    // 6 Stoß aufs Fenster: das Gesicht
    { t: c(6), p: IP(-0.3, 1.2, 2.9), l: W, f: 40, cut: true, ap: 9 },
    { t: T.gesicht - 0.1, p: IP(-0.6, 1.2, 1.5), l: W, f: 40, ap: 9 },
    { t: T.gesicht + 0.25, p: IP(-0.85, 1.2, 0.35), l: W, f: 40, ap: 9 },
    { t: end(6), p: IP(-0.87, 1.2, 0.15), l: W, f: 40, ap: 9 },
    // 7 Augen, Ohren, Krallen (Hof, Wesen bei (0,0,5) dicht vor der Linse)
    { t: c(7), p: [0, 0.72, 4.05], l: [0, 0.7, 5], f: 40, cut: true, ap: 14 },
    { t: T.ohren - 0.15, p: [0.03, 0.71, 4.3], l: [0, 0.7, 5], f: 40, ap: 14 },
    { t: T.ohren + 0.12, p: [0.12, 0.6, 3.1], l: [0, 0.72, 5], f: 40, ap: 12 },
    { t: T.krallen - 0.12, p: [0.05, 0.62, 3.2], l: [0, 0.72, 5], f: 40, ap: 12 },
    { t: T.krallen + 0.1, p: [0, 0.62, 3.75], l: [0, 0.62, 5], f: 40, ap: 12 },
    { t: end(7), p: [0, 0.62, 3.8], l: [0, 0.62, 5], f: 40, ap: 12 },
    // 8 die Männer schießen
    { t: c(8), p: IP(0.9, 0.8, 3.6), l: IP(0.35, 0.75, 0), f: 40, cut: true, ap: 9, r: 0.06 },
    { t: end(8), p: IP(0.7, 0.8, 3.1), l: IP(0.35, 0.75, 0), f: 40, ap: 9, r: 0.02 },
    // 9 die Scheibe platzt (von außen)
    { t: c(9), p: [-1.2, 1.0, 3.7], l: [-1.9, 1.0, 0], f: 40, cut: true, ap: 9 },
    { t: end(9), p: [-1.7, 0.9, 3.0], l: [-1.9, 0.95, 0], f: 40, ap: 9 },
    // 10 Löcher in der Tür
    { t: c(10), p: IP(1.0, 1.0, 1.7), l: IP(1.4, 0.8, -1.5), f: 40, cut: true, ap: 9, r: -0.05 },
    { t: end(10), p: IP(1.25, 0.85, 0.7), l: IP(1.4, 0.8, -1.5), f: 40, ap: 9, r: 0.03 },
    // 11 die Gestalten auf dem Dach
    { t: c(11), p: [-1.6, 0.9, 6.6], l: [-0.3, 2.4, -0.6], f: 40, cut: true, ap: 7 },
    { t: end(11), p: [-0.8, 1.3, 5.2], l: [0, 2.4, -0.6], f: 40, ap: 7 },
    // 12 alle rennen zum Auto
    { t: c(12), p: [0.6, 1.0, 10.2], l: [0.5, 1.0, 2.2], f: 40, cut: true, ap: 8 },
    { t: end(12), p: [2.8, 0.9, 9.6], l: [2.6, 0.9, 2.2], f: 40, ap: 8 },
    // 13 das Auto rast (Kamera fährt mit)
    { t: c(13), p: RP(6.4, 1.3, 6.2), l: RP(0.1, 0.8, 0), f: 40, cut: true, ap: 8, r: 0.07 },
    { t: end(13), p: RP(5.6, 0.6, 4.6), l: RP(0.3, 0.75, 0), f: 40, ap: 8, r: -0.05 },
    // 14 die Polizei trifft ein
    { t: c(14), p: [-1.5, 1.1, 11.5], l: [0.2, 1.1, 2], f: 40, cut: true, ap: 6 },
    { t: end(14), p: [-0.4, 1.2, 9.6], l: [0.2, 1.0, 2], f: 40, ap: 6 },
    // 15 zerbrochene Scheibe und Einschusslöcher
    { t: c(15), p: [-2.4, 1.1, 3.1], l: [-1.9, 1.05, 0], f: 40, cut: true, ap: 9 },
    { t: s(67), p: [-2.0, 1.1, 2.3], l: [-1.75, 1.05, 0], f: 40, ap: 9 },
    { t: s(68), p: [-0.9, 1.1, 2.2], l: [-0.95, 1.05, 0], f: 40, ap: 9 },
    { t: end(15), p: [-0.9, 1.1, 1.9], l: [-0.95, 1.05, 0], f: 40, ap: 9 },
    // 16 keine Spur: Lichtkegel im leeren Hof
    { t: c(16), p: [0, 1.6, 1.2], l: [-2.5, 0.7, 9], f: 40, cut: true, ap: 6 },
    { t: end(16), p: [0, 1.6, 1.2], l: [2.5, 0.7, 9], f: 40, ap: 6 },
    // 17 halb vier
    { t: c(17), p: IP(0.35, 1.3, 0.9), l: IP(0.35, 1.27, -1.5), f: 40, cut: true, ap: 10 },
    { t: end(17), p: IP(0.35, 1.3, 0.15), l: IP(0.35, 1.3, -1.5), f: 40, ap: 10 },
    // 18 sie sind wieder da
    { t: c(18), p: IP(-0.9, 1.15, 2.3), l: W, f: 40, cut: true, ap: 9 },
    { t: end(18), p: IP(-0.9, 1.18, 0.7), l: W, f: 40, ap: 9 },
    // 19 am nächsten Tag: leer
    { t: c(19), p: [4.0, 1.6, 11.5], l: [0, 1.6, 0], f: 40, cut: true, ap: 5 },
    { t: end(19), p: [2.8, 1.5, 9.5], l: [0, 1.5, 0], f: 40, ap: 5 },
    // 20 die Frage: auf die offene Tür zu
    { t: c(20), p: [0.4, 1.1, 7.0], l: [0, 1.25, 0], f: 40, cut: true, ap: 7 },
    { t: T.erfunden, p: [0.1, 0.95, 4.6], l: [0, 1.1, 0], f: 40, ap: 8 },
    { t: DURATION, p: [0, 0.85, 3.4], l: [0, 0.95, 0], f: 40, ap: 9 },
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
  // Rückstoß: kurzer Kamerawackler nach jedem Schuss
  let q = 0; for (const g of GUNS) { const d = t - g; if (d >= 0 && d < 0.3 && g >= ks[0].t - 0.02) q = Math.max(q, (1 - d / 0.3) ** 2); }
  const j = (i: number) => (rnd(Math.floor(t * FPS) * 7 + i) - 0.5) * 0.07 * q;
  const p: V3 = [gg((k) => k.p[0]) + j(1), gg((k) => k.p[1]) + j(2), gg((k) => k.p[2])];
  const l: V3 = [gg((k) => k.l[0]), gg((k) => k.l[1]), gg((k) => k.l[2])];
  const dist = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  return { p, l, f: gg((k) => k.f), r: gg((k) => k.r ?? 0) + j(3) * 0.4, ap: gg((k) => k.ap ?? 10), fd: gg((k) => k.fd ?? dist), near: ks[0].near ?? 0.03 };
};

