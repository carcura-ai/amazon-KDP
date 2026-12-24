// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 13: Mutter, Ehemann, Arzt, Staatsanwalt, Helfer (generisch, ohne Namen). Der Geist ist 3D und steht in world.tsx.
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, cutOf, clamp, DI, SZ, BU, ZE } from './cues';
import { MUTTER, EHEMANN, ARZT, ANWALT, HELFER, HELFER2 } from './chars';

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
  const add = (id: string, pos: V3, spec: CharSpec, facing: 1 | -1 = 1, s = 0.6, x: Partial<Actor> = {}) => out.push({ id: id + n, pos, spec, facing, s, ...x });
  const dig = (ph: number): F => { const q = Math.sin(t * 9 + ph); return { propR: 'shovel', propAng: 0.7 + 0.75 * q, armR: 0.9 + 0.5 * q, lean: 0.12 * q, dirt: q > 0 ? 1 : 0, bodyY: -3 * q } as F; };
  switch (n) {
    case 4: case 5:
      add('arzt', DI(-0.75, 0, -0.3), mix(ARZT, face('intent'), n === 5 ? { propR: 'paper', armR: 1.0 + 0.05 * Math.sin(t * 16), bendR: 70 } : {}, life(t, 0)), 1, 0.62);
      if (n === 4) add('mann', DI(0.95, 0, -0.35), mix(EHEMANN, face('deadpan', { look: -0.8 }), life(t, 1)), -1, 0.66);
      break;
    case 6: {
      const q = clamp(u / 1.3);
      add('arzt', DI(-0.55 + 0.25 * q, 0, -0.35), mix(ARZT, face('intent', { look: 0.8 }), { lean: 0.35 * q, armR: 0.5 + 0.9 * q }), 1, 0.62);
      add('mann', DI(0.95, 0, -0.3), mix(EHEMANN, face(u > 1.2 ? 'stern' : 'deadpan', { look: -0.8 })), -1, 0.66);
      break; }
    case 7: { const w = t >= T.wuetend;
      add('mann', DI(0.85, 0, -0.2), mix(EHEMANN, face('stern', { mouth: w ? 'teeth' : 'line', brow: w ? 1 : 0.7 }), w ? { armL: 2.0, armR: 2.0, bendL: 60, bendR: 60, headDX: 2 * Math.sin(t * 60), steam: true } : {}), -1, 0.66); break; }
    case 8: add('mutter', [0.85, 0, 0.5], mix(MUTTER, face('tired', { look: -0.6 }), life(t, 0), { headRot: -0.1 }), -1, 0.6); break;
    case 9: add('mutter', SZ(-0.75, 0.42, -0.55), mix(MUTTER, face('shock', { look: 0.8 }), t > T.zu ? { armL: 2.0, armR: 2.0 } : {}), 1, 0.5, { noShadow: true }); break;
    case 10: add('mutter', SZ(-0.55, 0, 0.2), mix(MUTTER, face('shock', { mouth: 'o' }), life(t, 2, 2)), 1, 0.62); break;
    case 13: {
      const hit = clamp((u - 0.9) / 0.12);
      add('mutter', BU(-0.95 + Math.min(1, u / 0.8) * 0.35, 0, 0.35), mix(MUTTER, face('stern', { mouth: 'open', look: 0.7 }), u < 0.8 ? { legL: 0.5 * Math.sin(t * 13), legR: -0.5 * Math.sin(t * 13) } : { armR: 2.4 - 1.2 * hit, lean: 0.12 }), 1, 0.6);
      add('anwalt', BU(0.6, 0, -0.55), mix(ANWALT, face(u > 1.0 ? 'shock' : 'deadpan', { look: -0.7 })), -1, 0.62);
      break; }
    case 14:
      add('h1', [-0.78, 0, 0.35], mix(HELFER, face('intent'), dig(0)), 1, 0.6);
      add('h2', [0.82, 0, -0.2], mix(HELFER2, face('tired'), dig(2.4)), -1, 0.6);
      break;
    case 17: add('mann', ZE(0, 0, 0), mix(EHEMANN, face(t > T.lebenslang ? 'shock' : 'stern', { look: 0 }), t > T.lebenslang ? { armL: 1.5, armR: 1.5, bendL: 60, bendR: 60 } : {}), 1, 0.66); break;
  }
  return out;
}
