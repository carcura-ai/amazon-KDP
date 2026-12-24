// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 08 – Hinterkaifeck (≈64 s, „Ungelöst“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1943: s(2), jungen: s(4), klettert: s(13), hohl: s(21), schaedel: s(27), haaren: s(29), zaehnen: s(31), rennen: s(34), polizei: s(48),
  skelett: s(55), frau: s(57), jacke: s(58), schuhe: s(60), ring: s(62), hand: s(64), gesteckt: s(79), niemand: s(84), kreide: s(90), wand: s(93),
  wer: s(94), bella: s(96), gesteckt2: s(100), namen: s(104), bella2: s(109), mauern: s(117), obelisken: s(121), heute: s(126),
  hexen: s(127), spione: s(128), liebhaber: s(130), verschwunden: s(135), frage: s(139), ende: e(145),
};
// erstes Wort jeder Einstellung (16 Einstellungen)
const SHOT_WORDS = [0, 3, 12, 22, 32, 39, 49, 58, 63, 69, 85, 101, 110, 127, 131, 136];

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
// WALD um den Ursprung: die hohle Ulme bei (0,0,0), Weg der Jungen davor (z ≈ 3.5), Fundstelle der Hand abseits bei HAND.
export const ELM_TOP = 2.4;                    // Höhe der Öffnung im hohlen Stamm
export const HAND: V3 = [-3.4, 0, -2.6];
// OBELISK um (200, 0, 0): Hügel mit Steinsäule
export const OB: V3 = [200, 0, 0];
export const OP = (x: number, y: number, z: number): V3 => [OB[0] + x, y, OB[2] + z];
// STRASSE um (400, 0, 0): Ziegelmauer bei z = 0 (Front +z), Laterne, Kreideschrift
export const SR: V3 = [400, 0, 0];
export const RP = (x: number, y: number, z: number): V3 => [SR[0] + x, y, SR[2] + z];
// TISCH um (600, 0, 0): Fundstücke unter der Lampe
export const SB: V3 = [600, 0, 0];
export const SP = (x: number, y: number, z: number): V3 => [SB[0] + x, y, SB[2] + z];
export const TABLE_Y = 0.78;
// PINNWAND um (800, 0, 0) und ARCHIV-REGAL um (1000, 0, 0)
export const AK: V3 = [800, 0, 0];
export const AP = (x: number, y: number, z: number): V3 => [AK[0] + x, y, AK[2] + z];
export const AR: V3 = [1000, 0, 0];
export const RG = (x: number, y: number, z: number): V3 => [AR[0] + x, y, AR[2] + z];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'abend' | 'nacht' | 'morgen' | 'stube' | 'hohl' | 'gasse';
const TOD: Tod[] = ['abend', 'abend', 'abend', 'hohl', 'abend', 'nacht', 'nacht', 'stube', 'morgen', 'nacht', 'gasse', 'gasse', 'morgen', 'stube', 'stube', 'nacht'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  abend: { sun: '#E8A070', sunI: 0.8, hemiTop: '#6A6A88', hemiBot: '#4A3A2E', hemi: 0.55, zen: '#3A3C5E', hor: '#C89070', fog: '#7A6A70', elev: 0.14, az: -1.1, exp: 1.15, fogNear: 8, fogFar: 40, cover: 0.5, belly: '#4A3A48', amb: '#D0A890', ambI: 0.35, win: 0 },
  nacht: { sun: '#8098D8', sunI: 0.45, hemiTop: '#2A3460', hemiBot: '#1A2030', hemi: 0.4, zen: '#04081A', hor: '#18244A', fog: '#121A30', elev: 0.7, az: -0.6, exp: 1.35, fogNear: 4, fogFar: 26, cover: 0.2, belly: '#0A1020', amb: '#7080C0', ambI: 0.25, win: 0 },
  morgen: { sun: '#D8DCE8', sunI: 0.85, hemiTop: '#9AA4B8', hemiBot: '#4A4A3A', hemi: 0.7, zen: '#7A8498', hor: '#B8BCC4', fog: '#A8ACB4', elev: 0.4, az: 0.9, exp: 1.1, fogNear: 8, fogFar: 46, cover: 0.9, belly: '#7A8298', amb: '#C8CCD8', ambI: 0.45, win: 0 },
  stube: { sun: '#FFD8A0', sunI: 0.3, hemiTop: '#4A3828', hemiBot: '#1A120C', hemi: 0.32, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFC890', ambI: 0.22, win: 0 },
  hohl: { sun: '#A8B8E0', sunI: 0.2, hemiTop: '#2A2A34', hemiBot: '#0A0808', hemi: 0.25, zen: '#050506', hor: '#0E0E12', fog: '#08080A', elev: 1.4, az: 0, exp: 1.5, fogNear: 2, fogFar: 9, cover: 0, belly: '#000000', amb: '#A8B8E0', ambI: 0.15, win: 0 },
  gasse: { sun: '#8090C8', sunI: 0.3, hemiTop: '#222A44', hemiBot: '#14100C', hemi: 0.32, zen: '#05070F', hor: '#141A2C', fog: '#0E1220', elev: 0.6, az: 0.8, exp: 1.4, fogNear: 4, fogFar: 22, cover: 0, belly: '#000000', amb: '#FFC888', ambI: 0.2, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// Wege der Figuren (Welt und Besetzung nutzen dieselben)
export const boysWalk = (t: number, k: number): V3 => { const u = clamp((t - cutOf(2)) / 5); return [-2.6 + u * 2.4 - k * 0.7, 0, 3.6 + (k % 2) * 0.35]; };
export const boysRun = (t: number, k: number): V3 => { const u = clamp((t - cutOf(5) - k * 0.12) / 2.6); return [0.6 - k * 0.5 + u * 3.4, 0, 2.2 + u * 4.2 + (k % 2) * 0.3]; };
export const police = (t: number, k: number): V3 => { const u = smooth(clamp((t - cutOf(6)) / 4.5)); return [1.4 + k * 0.9, 0, 6.5 - u * 3.6 + k * 0.4]; };
export const stranger = (t: number): V3 => { const u = clamp((t - cutOf(12) - 0.3) / 6.5); return RP(1.7 - u * 3.6, 0, 1.3); };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Abend im Wald: die alte Ulme, dahinter im Dunst der Hügel mit dem Obelisken
    { t: c(1), p: [4.5, 1.5, 11], l: [0, 2.2, 0], f: 40, cut: true, ap: 6 },
    { t: end(1), p: [3.6, 1.6, 8.5], l: [0, 2.2, 0], f: 40, ap: 6 },
    // 2 vier Jungen streifen durch den Wald
    { t: c(2), p: [2.6, 1.2, 9.0], l: [-2.6, 0.9, 3.6], f: 40, cut: true, ap: 7 },
    { t: end(2), p: [2.8, 1.2, 8.2], l: [-1.4, 0.9, 3.6], f: 40, ap: 7 },
    // 3 einer klettert auf die Ulme, von unten gesehen
    { t: c(3), p: [2.0, 0.9, 3.6], l: [0, 2.0, 0], f: 40, cut: true, ap: 8 },
    { t: end(3), p: [1.7, 1.1, 3.0], l: [0, 2.3, 0], f: 40, ap: 8 },
    // 4 der Blick hinab in den hohlen Stamm
    { t: c(4), p: [0.02, 2.35, 0.05], l: [0, 0, 0], f: 40, cut: true, ap: 10, near: 0.01 },
    { t: end(4), p: [0.02, 1.75, 0.05], l: [0, 0, 0], f: 40, ap: 10, near: 0.01 },
    // 5 die Jungen rennen davon
    { t: c(5), p: [5.5, 1.1, 10.5], l: [1.4, 1.0, 3.5], f: 40, cut: true, ap: 7 },
    { t: end(5), p: [5.8, 1.1, 11.5], l: [3.0, 0.9, 6.0], f: 40, ap: 7 },
    // 6 Nacht: die Polizei kommt mit Lampen
    { t: c(6), p: [5.6, 1.5, 12.5], l: [1.2, 1.3, 1.5], f: 40, cut: true, ap: 7 },
    { t: end(6), p: [5.2, 1.5, 11.5], l: [1.0, 1.4, 1.0], f: 40, ap: 7 },
    // 7 ein Lichtstrahl in den Stamm
    { t: c(7), p: [3.6, 1.6, 6.2], l: [0.5, 1.5, 0.5], f: 40, cut: true, ap: 8 },
    { t: end(7), p: [3.3, 1.7, 5.6], l: [0.4, 1.6, 0.4], f: 40, ap: 8 },
    // 8 die Fundstücke auf dem Tisch
    { t: c(8), p: SP(0.05, 2.9, 1.2), l: SP(0.05, TABLE_Y, 0.0), f: 40, cut: true, ap: 13 },
    { t: end(8), p: SP(0.08, 2.6, 1.0), l: SP(0.08, TABLE_Y, 0.0), f: 40, ap: 13 },
    // 9 abseits im Waldboden: ein Pflock mit Zettel
    { t: c(9), p: [HAND[0] + 1.2, 0.9, HAND[2] + 1.8], l: [HAND[0], 0.15, HAND[2]], f: 40, cut: true, ap: 10 },
    { t: end(9), p: [HAND[0] + 0.9, 0.75, HAND[2] + 1.3], l: [HAND[0], 0.15, HAND[2]], f: 40, ap: 10 },
    // 10 die Ulme allein in der Nacht, Nebel
    { t: c(10), p: [0.4, 1.4, 8.0], l: [0, 1.9, 0], f: 40, cut: true, ap: 7 },
    { t: end(10), p: [0.3, 1.5, 5.6], l: [0, 2.0, 0], f: 40, ap: 7 },
    // 11 Kreide an der Hauswand
    { t: c(11), p: RP(0.15, 1.45, 5.0), l: RP(0, 1.4, 0), f: 40, cut: true, ap: 9 },
    { t: end(11), p: RP(0.08, 1.45, 4.5), l: RP(0, 1.4, 0), f: 40, ap: 9 },
    // 12 „Bella“ – und eine Gestalt geht die Gasse hinunter
    { t: c(12), p: RP(0.4, 1.3, 5.6), l: RP(0, 1.2, 0), f: 40, cut: true, ap: 9 },
    { t: end(12), p: RP(0.2, 1.3, 5.0), l: RP(0, 1.25, 0), f: 40, ap: 9 },
    // 13 der Obelisk über dem Wald, heute
    { t: c(13), p: OP(1.2, 1.0, 7.4), l: OP(0, 0.85, 0), f: 40, cut: true, ap: 7 },
    { t: T.obelisken - 0.1, p: OP(1.1, 1.1, 6.9), l: OP(0, 0.9, 0), f: 40, ap: 7 },
    { t: end(13), p: OP(3.0, 2.2, 14.5), l: OP(0, 3.8, 0), f: 40, ap: 7 },
    // 14 die Pinnwand: Hexen? Spione? Ein Liebhaber?
    { t: c(14), p: AP(-0.7, 1.5, 1.6), l: AP(-0.7, 1.3, -1.2), f: 40, cut: true, ap: 10 },
    { t: T.spione - 0.15, p: AP(-0.65, 1.5, 1.6), l: AP(-0.65, 1.3, -1.2), f: 40, ap: 10 },
    { t: T.spione + 0.25, p: AP(0, 1.5, 1.6), l: AP(0, 1.3, -1.2), f: 40, ap: 10 },
    { t: T.liebhaber - 0.15, p: AP(0.05, 1.5, 1.6), l: AP(0.05, 1.3, -1.2), f: 40, ap: 10 },
    { t: T.liebhaber + 0.25, p: AP(0.7, 1.5, 1.6), l: AP(0.7, 1.3, -1.2), f: 40, ap: 10 },
    { t: end(14), p: AP(0.75, 1.5, 1.5), l: AP(0.75, 1.3, -1.2), f: 40, ap: 10 },
    // 15 das Regal im Archiv: ein leerer Karton
    { t: c(15), p: RG(0.3, 1.3, 2.0), l: RG(0, 1.15, -0.6), f: 40, cut: true, ap: 11 },
    { t: end(15), p: RG(0.15, 1.25, 1.2), l: RG(0, 1.15, -0.6), f: 40, ap: 11 },
    // 16 zurück zur Ulme im Nebel, hinein ins Dunkel
    { t: c(16), p: [0.3, 1.5, 7.5], l: [0, 2.0, 0], f: 40, cut: true, ap: 7 },
    { t: DURATION, p: [0.15, 1.7, 5.0], l: [0, 2.1, 0], f: 40, ap: 7 },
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

