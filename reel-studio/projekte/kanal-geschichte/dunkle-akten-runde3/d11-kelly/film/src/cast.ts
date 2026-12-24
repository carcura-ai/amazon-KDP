// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 11: die Familie (generisch, ohne Namen) und Beamte. Die Wesen sind 3D und stehen in world.tsx.
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, cutOf, clamp, IP, RUNX, gunK } from './cues';
import { MANN, MANN2, MUTTER, FRAU, OPA, KIND, COP, COP2 } from './chars';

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
  const n = shotNo(t), u = t - cutOf(n);
  const out: Actor[] = [];
  const add = (id: string, pos: V3, spec: CharSpec, facing: 1 | -1 = 1, s = 0.55, x: Partial<Actor> = {}) => out.push({ id: id + n, pos, spec, facing, s, ...x });
  const run = (ph: number): F => ({ legL: 0.75 * Math.sin(t * 15 + ph), legR: -0.75 * Math.sin(t * 15 + ph), armL: 0.3 - 0.9 * Math.sin(t * 15 + ph), armR: 0.3 + 0.9 * Math.sin(t * 15 + ph), lean: 0.22, bodyY: -4 * Math.abs(Math.sin(t * 15 + ph)) });
  const walk = (ph: number): F => ({ legL: 0.3 * Math.sin(t * 7 + ph), legR: -0.3 * Math.sin(t * 7 + ph) });
  const aim = (d: 1 | -1): F => ({ ...(d > 0 ? { propR: 'musketAim', armR: 1.0, bendR: 55 } : { propL: 'musketAim', armL: 1.0, bendL: 55 }), lean: -0.12 * d * gunK(t), headDX: -3 * d * gunK(t) } as F);
  switch (n) {
    case 1:
      add('m1', [-0.27, 0.12, 0.98], mix(MANN, face('stern', { mouth: 'teeth' }), aim(-1)), 1, 0.62);
      add('m2', [0.3, 0.12, 0.85], mix(MANN2, face('shock'), aim(1)), -1, 0.62);
      break;
    case 5: {
      const L: [CharSpec, number, number, 1 | -1, number][] = [[OPA, -0.95, -0.7, 1, 0.55], [MUTTER, -0.4, -0.9, 1, 0.55], [MANN, 0.15, -0.8, -1, 0.58], [FRAU, 0.65, -0.95, -1, 0.55], [MANN2, 1.0, -0.6, -1, 0.58], [KIND[0], -0.75, 0.25, 1, 0.4], [KIND[1], -0.3, 0.4, 1, 0.36], [KIND[2], 0.35, 0.4, -1, 0.38], [KIND[0], 0.85, 0.3, -1, 0.36], [KIND[2], -0.52, 0.75, 1, 0.33], [KIND[1], 0.05, 0.8, 1, 0.3], [KIND[0], 0.6, 0.75, -1, 0.34]];
      L.forEach(([sp, x, z, f, s], k) => add('f' + k, IP(x, 0, z), mix(sp, face(u > 1.6 ? 'shock' : 'deadpan', { look: u > 1.6 ? -0.8 : 0 }), life(t, k)), f, s));
      break; }
    case 6: add('fr', IP(-0.15, 0, -0.55), mix(FRAU, face(t > T.gesicht ? 'shock' : 'deadpan', { look: -0.8 }), t > T.gesicht ? { armL: 2.3, armR: 2.3 } : {}), -1, 0.58); break;
    case 8:
      add('m1', IP(0.6, 0, 0.3), mix(MANN, face('stern', { mouth: 'teeth' }), aim(-1)), -1, 0.62);
      add('m2', IP(0.75, 0, -0.75), mix(MANN2, face('shock', { mouth: 'teeth' }), aim(-1)), -1, 0.62);
      break;
    case 12: {
      const L: [CharSpec, number][] = [[MANN2, 0.55], [KIND[1], 0.38], [FRAU, 0.55], [KIND[0], 0.4], [MUTTER, 0.55], [KIND[2], 0.38], [MANN, 0.58]];
      L.forEach(([sp, s], k) => add('r' + k, [RUNX(t, k), 0, 2.0 + (k % 3) * 0.35], mix(sp, face('shock', { mouth: k % 2 ? 'o' : 'teeth' }), run(k * 1.3)), 1, s));
      break; }
    case 14: {
      const x0 = [-1.3, -0.6, 0.15, 0.85, 1.5];
      x0.forEach((x, k) => add('c' + k, [x, 0, 4.4 - (k % 2) * 0.7 - u * 0.9], mix(k % 2 ? COP2 : COP, face('intent'), walk(k * 1.7), { back: true }), k < 2 ? 1 : -1, 0.6));
      break; }
    case 15: add('c', [-2.45, 0, 0.9], mix(COP, face(u > 1 ? 'shock' : 'intent')), 1, 0.6); break;
    case 16: add('c1', [-1.6, 0, 6.6], mix(COP2, face('deadpan', { look: 0.8 })), 1, 0.6); add('c2', [1.5, 0, 6.2], mix(COP, face('tired', {}), { armL: 1.3, armR: 1.3, bendL: 70, bendR: 70 }), -1, 0.6); break;
  }
  void clamp;
  return out;
}
