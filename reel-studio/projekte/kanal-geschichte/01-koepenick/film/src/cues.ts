// DER VERTRAG: Zeit, Orte, Paletten, Kamera. Akte 01 – Der Hauptmann von Köpenick (≈50 s, Typ D).
// Alles hängt an Wörtern aus words.json (finale Sprachaufnahme), nie an festen Sekunden.
import words from './words.json';

export const FPS = 30;
const WD = words as { w: string; s: number; e: number }[];
const s = (i: number) => WD[i].s, e = (i: number) => WD[i].e;
export const DURATION = Math.round((e(WD.length - 1) + 0.6) * FPS) / FPS;

// Wortanker
export const T = {
  uniform: s(10), rathaus: s(15), voigt: s(19), laden2: s(26), haupt: s(30), probiert: s(34),
  vier: s(45), befehl: s(48), gehorchen: s(52), besetzen: s(56), verhaften: s(58), kasse: s(61), mark: s(63), quittung: s(69),
  verraet: s(73), zelle: s(77), spottet: s(81), preussen: s(86), gehorsam: s(88), echt: s(92), nicht: s(95),
};
// erstes Wort jeder Einstellung (19 Einstellungen)
const SHOT_WORDS = [0, 11, 16, 18, 21, 27, 32, 38, 47, 51, 53, 55, 57, 59, 65, 70, 78, 82, 89];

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
// STRASSE: Berliner Straße 1906 entlang −z, Fahrbahn x ±4.5, Gehwege bis ±7.5, Fassaden bei x = ±7.5. Boden y = 0.
// Der Trödler liegt rechts (x = +7.5) bei z = −8, die Litfaßsäule links bei (−6, −22). Gaslaternen bei x = ±6 alle 12 m.
export const STREET_W = 7.5;
export const TROEDEL_Z = -8;
export const LITFASS: V3 = [-5.6, 0, -22];
export const LANTERNS: V3[] = [-6, 6, -18, -30, -42].map((z, i) => [i % 2 ? 6 : -6, 0, z] as V3);
// RATHAUS KÖPENICK: Platz am Ende der Straße, Fassade (Backsteingotik, ab 1901) bei z = −58, Turm rechts bei x = +7.
export const RATHAUS_Z = -58, TURM_X = 7, TURM_H = 42;
export const PORTAL: V3 = [0, 0, RATHAUS_Z + 0.2];
// ARCHIV: Raum um (300, 0, 0), Schreibtisch mit grüner Bankerlampe, die Akte auf dem Tisch
export const ARCHIV: V3 = [300, 0, 0];
export const DESK_Y = 0.78;
export const AKTE: V3 = [300, DESK_Y + 0.015, 0.1];
export const LAMPE: V3 = [300.42, DESK_Y + 0.42, -0.18];
// KASSENRAUM: Raum um (300, 0, 40), Tresor an der Rückwand, Zahltisch davor, Fenster links (Abendlicht)
export const KASSE: V3 = [300, 0, 40];
export const TRESOR: V3 = [301.2, 0, 37.6];
export const ZAHLTISCH: V3 = [299.4, 0, 39.2];

export const groundY = (_x: number, _z: number) => 0;
export const at = (x: number, z: number, dy = 0): V3 => [x, dy, z];

// ---------- Tageszeiten ----------
export type Tod = 'archiv' | 'dusk' | 'kasse' | 'nacht';
const TOD: Tod[] = ['archiv', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'dusk', 'kasse', 'kasse', 'kasse', 'nacht', 'dusk', 'dusk', 'archiv'];
export const todOf = (n: number): Tod => TOD[n - 1];
export type Pal = { sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number; zen: string; hor: string; fog: string; elev: number; az: number; exp: number; fogNear: number; fogFar: number; cover: number; belly: string; amb: string; ambI: number; win: number };
// Herbst-Dämmerung 16.10.1906 gegen 16 Uhr: tiefe Sonne von Westen (az ≈ -x), warm; Schatten blauviolett. Palette Backsteinrot + Preußenblau.
const PALS: Record<Tod, Pal> = {
  dusk: { sun: '#FFC890', sunI: 2.7, hemiTop: '#6A78C8', hemiBot: '#4A3A5C', hemi: 0.75, zen: '#27407E', hor: '#F2B884', fog: '#9A8EA8', elev: 0.2, az: -1.15, exp: 1.5, fogNear: 30, fogFar: 260, cover: 0.35, belly: '#C89A8A', amb: '#B8B0FF', ambI: 0.45, win: 1.4 },
  archiv: { sun: '#FFD8A8', sunI: 0.15, hemiTop: '#3A3A6A', hemiBot: '#2A2030', hemi: 0.35, zen: '#1A2240', hor: '#3A3048', fog: '#1C1824', elev: 0.6, az: 0.5, exp: 1.6, fogNear: 8, fogFar: 40, cover: 0, belly: '#000000', amb: '#9C90E0', ambI: 0.35, win: 0 },
  kasse: { sun: '#FFC090', sunI: 1.9, hemiTop: '#5A64A8', hemiBot: '#3A2C40', hemi: 0.45, zen: '#27407E', hor: '#F2B884', fog: '#2A2430', elev: 0.22, az: -1.4, exp: 1.6, fogNear: 10, fogFar: 60, cover: 0, belly: '#000000', amb: '#A8A0F0', ambI: 0.4, win: 0 },
  nacht: { sun: '#9AB0FF', sunI: 0.35, hemiTop: '#28346A', hemiBot: '#14101E', hemi: 0.35, zen: '#0A1028', hor: '#1E2A50', fog: '#141A30', elev: 0.5, az: 0.8, exp: 1.7, fogNear: 12, fogFar: 120, cover: 0.2, belly: '#2A3050', amb: '#7080E0', ambI: 0.35, win: 2.2 },
};
export const palette = (t: number): Pal => PALS[todOf(shotNo(t))];
export const sunDir = (t: number): V3 => { const p = palette(t); return [Math.sin(p.az) * Math.cos(p.elev), Math.sin(p.elev), Math.cos(p.az) * Math.cos(p.elev)]; };

// ---------- Kamera ----------
type Key = { t: number; p: V3; l: V3; f: number; r?: number; cut?: boolean; fd?: number; ap?: number; near?: number };
const A = (x: number, y: number, z: number): V3 => [ARCHIV[0] + x, y, ARCHIV[2] + z];
const KR = (x: number, y: number, z: number): V3 => [KASSE[0] + x, y, KASSE[2] + z];
const K = (): Key[] => {
  const c = (n: number) => cutOf(n), end = (n: number) => cutOf(n + 1);
  return [
    // 1 Hook: über dem Archivtisch, die Akte klappt auf, die Kamera stürzt hinein auf das Uniform-Blatt
    { t: c(1), p: A(0.02, 1.62, 0.5), l: A(0, DESK_Y, 0.1), f: 50, cut: true, ap: 12, near: 0.01 },
    { t: T.uniform, p: A(0.0, 1.25, 0.3), l: A(0, DESK_Y, 0.09), f: 48, ap: 12 },
    { t: end(1), p: A(0.0, DESK_Y + 0.3, 0.16), l: A(0, DESK_Y, 0.08), f: 46, ap: 8 },
    // 2 „und eroberte damit ein Rathaus“: tief vor dem Rathaus, Voigt und die Soldaten klein davor, Kamera steigt
    { t: c(2), p: [-3.5, 0.6, RATHAUS_Z + 22], l: [0.5, 6.5, RATHAUS_Z], f: 64, cut: true, ap: 6, fd: 13 },
    { t: end(2), p: [-2.4, 1.2, RATHAUS_Z + 20], l: [1, 8, RATHAUS_Z], f: 60, ap: 6, fd: 11 },
    // 3 „Berlin 1906“: hoch über der Straße, Kran senkt sich
    { t: c(3), p: [1.5, 11, 12], l: [0, 2, -30], f: 56, cut: true, ap: 8, fd: 30 },
    { t: end(3), p: [1.2, 6.5, 8], l: [0, 1.8, -30], f: 54, ap: 8, fd: 28 },
    // 4 „Wilhelm Voigt, 57“: Halbnah, Voigt im Zivil am Gehweg, Push-in
    { t: c(4), p: [4.4, 1.55, 0.2], l: [5.6, 1.35, -3], f: 46, cut: true, ap: 14 },
    { t: end(4), p: [4.8, 1.5, -1.0], l: [5.6, 1.4, -3], f: 42, ap: 15 },
    // 5 „Also kauft er Laden für Laden“: über die Schulter auf das Schaufenster des Trödlers
    { t: c(5), p: [4.6, 1.7, TROEDEL_Z + 3.8], l: [7.4, 1.5, TROEDEL_Z], f: 50, cut: true, ap: 12 },
    { t: end(5), p: [5.0, 1.6, TROEDEL_Z + 3.0], l: [7.4, 1.45, TROEDEL_Z + 0.1], f: 46, ap: 12 },
    // 6 „die Uniform eines Hauptmanns zusammen“: Untersicht, Voigt steht in Uniform da (Enthüllung)
    { t: c(6), p: [3.6, 0.35, TROEDEL_Z + 3.2], l: [5.4, 1.9, TROEDEL_Z + 0.8], f: 58, cut: true, ap: 10 },
    { t: end(6), p: [3.9, 0.45, TROEDEL_Z + 2.6], l: [5.4, 2.0, TROEDEL_Z + 0.8], f: 54, ap: 10 },
    // 7 „und dann probiert er sie aus“: Gesicht groß, er grinst
    { t: c(7), p: [4.1, 1.62, TROEDEL_Z + 3.3], l: [5.4, 1.6, TROEDEL_Z + 0.8], f: 44, cut: true, ap: 16 },
    { t: end(7), p: [4.35, 1.66, TROEDEL_Z + 2.8], l: [5.4, 1.62, TROEDEL_Z + 0.8], f: 41, ap: 17 },
    // 8 „Am 16. Oktober … vor vier Soldaten“: seitlich, vier Grenadiere marschieren, Voigt tritt vor sie
    { t: c(8), p: [-3.8, 1.3, -11], l: [0.5, 1.3, -17], f: 54, cut: true, ap: 9 },
    { t: end(8), p: [-3.2, 1.2, -13], l: [0.5, 1.3, -17.5], f: 50, ap: 10 },
    // 9 „Auf Befehl, mir folgen!“: hinter den Soldaten auf Voigt, Punch-in auf „Befehl“
    { t: c(9), p: [1.3, 1.25, -12.8], l: [0.4, 1.45, -16.2], f: 48, cut: true, ap: 13 },
    { t: T.befehl, p: [1.1, 1.3, -13.6], l: [0.4, 1.5, -16.2], f: 42, ap: 14 },
    { t: end(9), p: [1.05, 1.32, -13.9], l: [0.4, 1.52, -16.2], f: 40, ap: 15 },
    // 10 „sie gehorchen“: hinter Voigt, die Soldaten grüßen
    { t: c(10), p: [-3.0, 1.35, -22.0], l: [0.3, 1.25, -17.0], f: 52, cut: true, ap: 10 },
    { t: end(10), p: [-2.6, 1.3, -21.4], l: [0.3, 1.25, -17.0], f: 49, ap: 10 },
    // 11 „Rathaus Köpenick“: schneller Schwenk über den Platz auf Fassade und Turm
    { t: c(11), p: [-10, 2.5, RATHAUS_Z + 34], l: [-5, 5, RATHAUS_Z], f: 58, cut: true, ap: 6, fd: 18 },
    { t: c(11) + 0.5, p: [-6, 3.5, RATHAUS_Z + 31], l: [3, 11, RATHAUS_Z], f: 58, ap: 6, fd: 16 },
    { t: end(11), p: [-4.5, 3.8, RATHAUS_Z + 30], l: [5, 15, RATHAUS_Z], f: 56, ap: 6, fd: 15 },
    // 12 „Ausgänge besetzen“: am Portal, zwei Grenadiere mit Gewehr links und rechts
    { t: c(12), p: [0.4, 1.3, RATHAUS_Z + 8.5], l: [0, 1.9, RATHAUS_Z + 1], f: 52, cut: true, ap: 10 },
    { t: end(12), p: [0.2, 1.32, RATHAUS_Z + 7.4], l: [0, 1.95, RATHAUS_Z + 1], f: 50, ap: 10 },
    // 13 „Bürgermeister verhaften“: Amtszimmer/Kassenraum, Bürgermeister geschockt, Grenadier daneben
    { t: c(13), p: KR(-2.0, 1.45, 2.6), l: KR(-0.6, 1.4, -0.4), f: 46, cut: true, ap: 13 },
    { t: end(13), p: KR(-1.6, 1.5, 2.0), l: KR(-0.6, 1.5, -0.4), f: 42, ap: 14 },
    // 14 „dann die Stadtkasse. Über 4.000 Mark“: der offene Tresor, Voigt davor, Geldbündel
    { t: c(14), p: KR(1.5, 1.3, 1.6), l: KR(1.75, 1.05, -2.2), f: 54, cut: true, ap: 11 },
    { t: T.mark, p: KR(1.55, 1.28, 1.0), l: KR(1.75, 1.05, -2.2), f: 50, ap: 12 },
    { t: end(14), p: KR(1.58, 1.27, 0.8), l: KR(1.75, 1.05, -2.2), f: 48, ap: 12 },
    // 15 „Er schreibt sogar eine Quittung“: Nah am Zahltisch, Voigt schreibt, die Quittung im Bild
    { t: c(15), p: KR(-1.5, 1.6, 0.9), l: KR(-0.6, 1.15, -1.5), f: 46, cut: true, ap: 14 },
    { t: end(15), p: KR(-1.3, 1.55, 0.55), l: KR(-0.6, 1.15, -1.5), f: 43, ap: 15 },
    // 16 „Zehn Tage später verrät ihn ein alter Zellengenosse“: Nacht, Laterne, der Zellengenosse flüstert
    { t: c(16), p: [2.6, 1.3, -25.2], l: [5.2, 2.0, -30.6], f: 52, cut: true, ap: 12 },
    { t: end(16), p: [3.0, 1.35, -26.2], l: [5.2, 2.0, -30.6], f: 48, ap: 13 },
    // 17 „doch ganz Europa spottet“: Bogen um die Litfaßsäule mit den Zeitungen
    { t: c(17), p: [-2.4, 1.6, LITFASS[2] + 3.6], l: [LITFASS[0], 2.0, LITFASS[2]], f: 48, cut: true, ap: 10 },
    { t: end(17), p: [-3.4, 1.8, LITFASS[2] + 2.8], l: [LITFASS[0], 2.1, LITFASS[2]], f: 46, ap: 10 },
    // 18 „Nicht über ihn – über Preußens blinden Gehorsam“: Froschperspektive, Reihe marschierender Grenadiere
    { t: c(18), p: [2.6, 0.25, -24], l: [0, 1.7, -30], f: 60, cut: true, ap: 9 },
    { t: end(18), p: [2.2, 0.3, -26.5], l: [0, 1.8, -31], f: 56, ap: 9 },
    // 19 „Die Uniform war echt. Der Hauptmann nicht.“: Archiv, der Archivar schließt die Akte, Blick in die Kamera
    { t: c(19), p: A(0.0, 1.5, 2.4), l: A(0, 1.32, -0.5), f: 42, cut: true, ap: 13 },
    { t: DURATION, p: A(0.0, 1.5, 2.0), l: A(0, 1.35, -0.5), f: 40, ap: 14 },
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
