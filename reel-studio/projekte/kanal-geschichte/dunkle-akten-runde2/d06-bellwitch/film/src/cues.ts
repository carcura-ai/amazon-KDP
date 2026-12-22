// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Dunkle Akte 06 – Bell Witch (≈49 s, „Gelöst – mit Twist“).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 1.6) * FPS) / FPS;

// Wortanker
export const T = {
  y1817: s(1), farm: s(4), klopft: s(5), waende: s(10), kratzen: s(12), stimmen: s(14), decken: s(15), gezogen: s(20), nachbarn: s(21),
  sogar: s(28), jackson: s(33), soll: s(34), y1820: s(38), vater: s(41), flaeschchen: s(45), stimme: s(47), ich: s(53), amerikas: s(54),
  spuk: s(56), problem: s(61), zeitung: s(63), gericht: s(69), kirche: s(71), ausf: s(72), y1894: s(77), j77: s(78), welt: s(84), bezeugt: s(85), kaum: s(88), ende: e(88),
};
// erstes Wort jeder Einstellung (13 Einstellungen)
const SHOT_WORDS = [0, 5, 15, 21, 28, 38, 46, 54, 57, 62, 72, 81, 85];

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
// HOF um den Ursprung: Blockhaus (Front bei z 0, Fenster bei WIN), Zaun, Bäume
export const WIN: V3 = [0.9, 1.2, 0.02];
// STUBE um (200, 0, 0): Holzwand bei z −1.4, Bett an der Wand, Nachttisch mit Kerze und Fläschchen
export const ST: V3 = [200, 0, 0];
export const SP = (x: number, y: number, z: number): V3 => [ST[0] + x, y, ST[2] + z];
// ARCHIV um (400, 0, 0): Tisch mit Zeitung, Gerichtsbuch, Kirchenbuch, Notiz; Pinnwand dahinter; das Buch von 1894
export const AR: V3 = [400, 0, 0];
export const AP = (x: number, y: number, z: number): V3 => [AR[0] + x, y, AR[2] + z];
export const DESK_Y = 0.78;

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Licht-Stimmungen ----------
export type Tod = 'nacht' | 'stube' | 'archiv';
const TOD: Tod[] = ['nacht', 'stube', 'stube', 'nacht', 'archiv', 'stube', 'stube', 'archiv', 'archiv', 'archiv', 'archiv', 'nacht', 'nacht'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
const PALS: Record<Tod, Pal> = {
  nacht: { sun: '#7A90D0', sunI: 0.55, hemiTop: '#243052', hemiBot: '#14181E', hemi: 0.4, zen: '#03060F', hor: '#141C34', fog: '#0C1222', elev: 0.7, az: 0.8, exp: 1.45, fogNear: 8, fogFar: 40, cover: 0.3, belly: '#0A0E18', amb: '#6A7AB0', ambI: 0.3, win: 1 },
  stube: { sun: '#FFC888', sunI: 0.2, hemiTop: '#3A281A', hemiBot: '#120A06', hemi: 0.3, zen: '#0A0604', hor: '#1A100A', fog: '#100A06', elev: 1.0, az: 0.3, exp: 1.5, fogNear: 4, fogFar: 14, cover: 0, belly: '#000000', amb: '#FFB870', ambI: 0.2, win: 0 },
  archiv: { sun: '#FFE0B0', sunI: 0.35, hemiTop: '#3A3026', hemiBot: '#14100C', hemi: 0.35, zen: '#0A0806', hor: '#1A120C', fog: '#120E0A', elev: 1.0, az: -0.4, exp: 1.5, fogNear: 5, fogFar: 16, cover: 0, belly: '#000000', amb: '#FFD8A0', ambI: 0.25, win: 0 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 das Blockhaus bei Nacht, ein Fenster brennt; langsam heran
    { t: c(1), p: [3.2, 1.7, 9.5], l: [0.3, 1.3, 0], f: 40, cut: true, ap: 7 },
    { t: end(1), p: [2.6, 1.6, 7.6], l: [0.4, 1.3, 0], f: 40, ap: 7 },
    // 2 „klopft es nachts an den Wänden, dann Kratzen, dann Stimmen“: die Holzwand nah
    { t: c(2), p: SP(-0.6, 1.35, 1.2), l: SP(-0.8, 1.3, -1.4), f: 40, cut: true, ap: 13 },
    { t: end(2), p: SP(-0.65, 1.32, 0.8), l: SP(-0.8, 1.28, -1.4), f: 40, ap: 13 },
    // 3 „Decken werden von den Betten gezogen“
    { t: c(3), p: SP(1.6, 1.5, 2.2), l: SP(1.0, 0.55, -0.6), f: 40, cut: true, ap: 10 },
    { t: end(3), p: SP(1.5, 1.4, 1.9), l: SP(1.0, 0.5, -0.6), f: 40, ap: 10 },
    // 4 „Nachbarn kommen“: Laternen auf dem Weg zum Haus
    { t: c(4), p: [-3.5, 1.4, 8.5], l: [0.2, 1.0, 0], f: 40, cut: true, ap: 7 },
    { t: end(4), p: [-3.0, 1.35, 7.4], l: [0.2, 1.0, 0], f: 40, ap: 7 },
    // 5 „sogar Andrew Jackson soll da gewesen sein“: die Notiz mit Fragezeichen
    { t: c(5), p: AP(1.2, 1.75, 0.35), l: AP(1.2, DESK_Y, 0.08), f: 40, cut: true, ap: 13 },
    { t: end(5), p: AP(1.2, 1.55, 0.3), l: AP(1.2, DESK_Y, 0.08), f: 40, ap: 13 },
    // 6 „1820 stirbt der Vater, neben ihm ein Fläschchen“: Nachttisch, Kerze, Fläschchen
    { t: c(6), p: SP(-0.1, 1.15, 1.6), l: SP(-0.35, 0.75, -0.75), f: 40, cut: true, ap: 12 },
    { t: end(6), p: SP(-0.2, 1.05, 1.0), l: SP(-0.35, 0.72, -0.75), f: 40, ap: 13 },
    // 7 „Die Stimme soll gesagt haben: das war ich“: die Kerze nah, sie geht aus
    { t: c(7), p: SP(-0.2, 0.95, 0.15), l: SP(-0.35, 0.85, -0.75), f: 40, cut: true, ap: 15 },
    { t: end(7), p: SP(-0.25, 0.93, -0.05), l: SP(-0.35, 0.85, -0.75), f: 40, ap: 15 },
    // 8 „Amerikas berühmteste Spukgeschichte“: die Pinnwand voller Zettel
    { t: c(8), p: AP(0.6, 1.5, 2.8), l: AP(0.6, 1.45, -1.2), f: 40, cut: true, ap: 11 },
    { t: end(8), p: AP(0.6, 1.5, 2.2), l: AP(0.6, 1.45, -1.2), f: 40, ap: 11 },
    // 9 „Doch es gibt ein Problem“: der Archivtisch von oben
    { t: c(9), p: AP(0, 3.4, 0.5), l: AP(0, DESK_Y, 0.08), f: 40, cut: true, ap: 12 },
    { t: end(9), p: AP(0, 3.25, 0.48), l: AP(0, DESK_Y, 0.08), f: 40, ap: 12 },
    // 10 „Keine Zeitung, kein Gericht, keine Kirche“: drei Kreuze
    { t: c(10), p: AP(0, 3.2, 0.45), l: AP(0, DESK_Y, 0.08), f: 40, cut: true, ap: 12 },
    { t: end(10), p: AP(0, 3.05, 0.42), l: AP(0, DESK_Y, 0.08), f: 40, ap: 12 },
    // 11 „erst 1894, 77 Jahre später“: das Buch, die Jahreszahl läuft
    { t: c(11), p: AP(-1.3, 1.6, 0.45), l: AP(-1.3, DESK_Y, 0.08), f: 40, cut: true, ap: 13 },
    { t: end(11), p: AP(-1.3, 1.45, 0.4), l: AP(-1.3, DESK_Y, 0.08), f: 40, ap: 13 },
    // 12 „Der Spuk ist weltberühmt“: das Haus, weit
    { t: c(12), p: [-2.6, 2.4, 11], l: [0.3, 1.2, 0], f: 40, cut: true, ap: 7 },
    { t: end(12), p: [-2.4, 2.2, 9.8], l: [0.3, 1.2, 0], f: 40, ap: 7 },
    // 13 „Bezeugt ist er kaum“: das Fenster geht aus
    { t: c(13), p: [1.6, 1.4, 4.2], l: [0.9, 1.25, 0], f: 40, cut: true, ap: 10 },
    { t: DURATION, p: [1.5, 1.38, 3.6], l: [0.9, 1.22, 0], f: 40, ap: 10 },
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
