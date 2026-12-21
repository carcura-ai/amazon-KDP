// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 01: die Familie (3), das Paar (10), die Mutter am Fenster (6), der Anwalt (11, 12).
import { CharSpec, FEET, PX } from './draw';
import { VATER, MUTTER, KIND, NACHBAR, NACHBARIN, ANWALT } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, R, O } from './cues';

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
    case 3: { // Dämmerung: die Familie vor dem Umzugswagen; auf „Billig“ sieht der Vater zum Schild, auf „Geschichte“ sieht die Mutter zum Haus
      const turn = act(t, T.geschichte, 0.3, 0.2);
      out.push({ id: id('vat'), pos: [1.0, 0, 2.3], facing: 1, spec: mix(VATER, beats(t, [[0, 'deadpan', { look: 0.4 }], [T.billig, 'sly', { look: 0.7 }]]), { armR: 1.1, bendR: 70, propR: 'sack' }, life(t, 0.2)) });
      out.push({ id: id('mut'), pos: [0.1, 0, 2.5], facing: 1, spec: mix(MUTTER, beats(t, [[0, 'deadpan', { look: 0.3 }], [T.geschichte, 'intent', { look: -0.7 }]]), { armL: 0.5, bendL: 40, headRot: -0.1 * clamp(turn) }, life(t, 0.9)) });
      out.push({ id: id('kid'), pos: [-0.6, 0, 2.8], facing: 1, s: 0.62, spec: mix(KIND, face('deadpan', { look: 0.5 }), { armR: 1.3, bendR: 20 }, life(t, 1.7, 1.4)) });
      break;
    }
    case 10: { // Sommer: das Paar vor dem Haus, entspannt; auf „Nichts“ zuckt er mit den Schultern
      const shrug = act(t, T.nichts, 0.25, 0.18);
      out.push({ id: id('nm'), pos: [1.2, 0, 0.6], facing: -1, spec: mix(NACHBAR, beats(t, [[0, 'deadpan', { look: 0.4, mouth: 'smile' }], [T.nichts, 'deadpan', { look: 0.6, brow: 0.5, mouth: 'smirk' }]]),
        { armL: lerp(0.3, 1.4, clamp(shrug)), bendL: lerp(20, 110, clamp(shrug)), armR: lerp(0.3, 1.4, clamp(shrug)), bendR: lerp(20, 110, clamp(shrug)) }, life(t, 0.3)) });
      out.push({ id: id('nf'), pos: [-0.5, 0, 0.9], facing: 1, spec: mix(NACHBARIN, face('deadpan', { look: 0.3, mouth: 'smile' }), { armR: 1.2, bendR: 80, propR: 'mug' }, life(t, 1.1)) });
      break;
    }
    case 11: { // der Anwalt hinter dem Schreibtisch, ruhig, sieht in die Kamera
      out.push({ id: id('anw'), pos: O(-0.15, 0, -0.75), facing: 1, spec: mix(ANWALT, beats(t, [[0, 'deadpan', { look: 0.2 }], [T.taeters, 'sly', { look: 0 }]]), { armL: 0.6, bendL: 80, armR: 0.6, bendR: 80 }, life(t, 0.4)) });
      break;
    }
    case 12: { // er hebt das Glas auf „erfunden“
      const lift = act(t, T.erfunden - 0.2, 0.3, 0.25);
      out.push({ id: id('anw'), pos: O(-0.15, 0, -0.75), facing: 1, spec: mix(ANWALT, beats(t, [[0, 'sly', { look: 0 }], [T.erfunden, 'sly', { look: 0, mouth: 'grin' }]]),
        { armR: lerp(0.6, 2.2, clamp(lift)), bendR: lerp(80, 140, clamp(lift)), propR: 'cup', armL: 0.4, bendL: 40 }, life(t, 0.4)) });
      break;
    }
  }
  void t0;
  return out;
}
