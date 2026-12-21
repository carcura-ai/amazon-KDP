// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Akte 02 hat nur zwei Figuren: den Ermittler und die Laborantin. Das Phantom ist nie eine Figur.
import { CharSpec, FEET, PX } from './draw';
import { ERMITTLER, LABORANTIN } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, DESK, L } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: 'boat' | 'gallery' };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  deadpan: { eyes: 'half', mouth: 'line', brow: 0.05, headRot: 0.12, headDY: 2, look: 0 },
  intent: { eyes: 'half', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: 0.6 },
  tired: { eyes: 'line', mouth: 'line', brow: -0.2, headRot: 0.1, headDY: 5, look: 0 },
  stern: { eyes: 'half', mouth: 'line', brow: 0.7, headRot: -0.05, headDY: -2, look: 0 },
  shock: { eyes: 'ring', mouth: 'o', brow: -0.7, headRot: 0.08, headDY: -4, look: 0 },
  sly: { eyes: 'half', mouth: 'smirk', brow: 0.35, headRot: 0.18, headDY: 2, look: -0.6 },
};
const face = (m: string, extra: F = {}): F => ({ ...MOOD[m], ...extra });
const life = (t: number, ph: number, k = 1): F => ({ __life: true, headDY: k * 1.0 * Math.sin(t * 2.1 + ph) } as F);
const mix = (base: CharSpec, ...fs: F[]): CharSpec => {
  const out = { ...base } as Record<string, unknown>;
  const adds: F[] = [];
  for (const f of fs) { if ((f as Record<string, unknown>).__life) { adds.push(f); continue; } for (const [k, v] of Object.entries(f)) out[k] = v; }
  for (const f of adds) for (const [k, v] of Object.entries(f)) if (k !== '__life') out[k] = ((out[k] as number | undefined) ?? 0) + (v as number);
  return out as CharSpec;
};
const beats = (t: number, list: [number, string, F?][]): F => { let cur: F = {}; for (const [a, m, x] of list) if (t >= a) cur = face(m, x ?? {}); return cur; };
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t), t0 = cutOf(n);
  const out: Actor[] = [];
  const id = (s: string) => s + n;
  switch (n) {
    case 4: { // die Laborantin am Bildschirm, beugt sich vor auf „DNA“
      const lean = act(t, T.dna1, 0.3, 0.2);
      out.push({ id: id('lab'), pos: L(-0.2, 0, -0.4), facing: 1, spec: mix(LABORANTIN, beats(t, [[0, 'intent', { look: 0.7 }], [T.frau, 'intent', { look: 0.7, brow: 0.8 }]]),
        { armR: 1.0, bendR: 60, armL: 0.2, lean: 0.06 * clamp(lean) }, life(t, 0.6)) });
      break;
    }
    case 7: { // der Ermittler vorn rechts, sieht zur Wand; auf „Heilbronn“ wird er ernst
      out.push({ id: id('erm'), pos: [1.3, 0, -1.7], facing: -1, spec: mix(ERMITTLER, beats(t, [[0, 'intent', { look: 0.7 }], [T.heilbronn, 'stern', { look: 0.7 }]]),
        { armL: -0.55, bendL: -95, armR: 0.55, bendR: 95 }, life(t, 0.3)) });
      break;
    }
    case 10: { // „keine einzige Zeugin, kein einziges Foto“: müde hinter dem Schreibtisch, die Hand reibt die Stirn auf „Foto“
      const rub = act(t, T.foto - 0.15, 0.3, 0.25);
      out.push({ id: id('erm'), pos: [DESK[0] + 0.05, 0, DESK[2] - 0.55], facing: -1, spec: mix(ERMITTLER, beats(t, [[0, 'tired', { look: -0.3 }], [T.foto, 'tired', { headDY: 8, eyes: 'line' }]]),
        { armR: lerp(0.3, 2.5, clamp(rub)), bendR: lerp(20, 150, clamp(rub)), armL: 0.9, bendL: 60 }, life(t, 0.3, 0.6)) });
      break;
    }
    case 11: { // Labor: Laborantin zeigt auf den Schirm, der Ermittler kommt dazu; auf „Mannes“ beide überrascht
      const point = act(t, T.dna2, 0.3, 0.16);
      out.push({ id: id('lab'), pos: L(-0.22, 0, -0.45), facing: 1, spec: mix(LABORANTIN, beats(t, [[0, 'intent', { look: 0.7 }], [T.mannes, 'shock', { look: 0.5 }]]),
        { armR: lerp(0.3, 1.6, clamp(point)), bendR: lerp(20, 5, clamp(point)), armL: 0.2 }, life(t, 0.6)) });
      out.push({ id: id('erm'), pos: L(0.75, 0, -0.45), facing: -1, spec: mix(ERMITTLER, beats(t, [[0, 'intent', { look: 0.6 }], [T.mannes, 'stern', { look: 0.6, brow: 0.9 }]]),
        { armL: -0.55, bendL: -95, armR: 0.55, bendR: 95 }, life(t, 0.3)) });
      break;
    }
    case 12: { // „Das ist unmöglich.“: eingefroren. Kein Atmen, kein Wackeln.
      out.push({ id: id('erm'), pos: L(0.8, 0, -0.1), facing: -1, spec: mix(ERMITTLER, face('shock', { look: 0.2, headDY: -4 }),
        { armL: -0.3, bendL: -40, armR: 0.3, bendR: 40 }) });
      break;
    }
  }
  void t0;
  return out;
}
