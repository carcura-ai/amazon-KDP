// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 02: die Krankenschwester (2), das Medium (8), die zwei Geisterjäger (9). Die Puppe ist nie eine Figur.
import { CharSpec, FEET, PX } from './draw';
import { SCHWESTER, MEDIUM, JAEGER, JAEGERIN } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, A, SE } from './cues';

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
    case 2: { // die Schwester am Tisch, freut sich über das Geschenk; der Deckel springt auf „Geschenk“
      const up = act(t, T.geschenk, 0.25, 0.18);
      out.push({ id: id('sw'), pos: A(-0.55, 0, -0.75), facing: 1, spec: mix(SCHWESTER, beats(t, [[0, 'deadpan', { look: 0.6, mouth: 'smile' }], [T.geschenk, 'shock', { look: 0.7, mouth: 'smile', eyes: 'sparkle' }]]),
        { armR: lerp(0.5, 1.5, clamp(up)), bendR: lerp(60, 30, clamp(up)), armL: 0.4, bendL: 30 }, life(t, 0.4)) });
      break;
    }
    case 8: { // das Medium hinter der Kerze; auf „totes Mädchen“ öffnet es die Augen weit
      out.push({ id: id('me'), pos: SE(0, 0, -0.55), facing: 1, spec: mix(MEDIUM, beats(t, [[0, 'deadpan', { eyes: 'shut', look: 0 }], [T.toteM, 'intent', { eyes: 'ring', look: 0, brow: 0.6 }], [T.annabelle, 'stern', { eyes: 'ring', look: 0 }]]),
        { armL: 1.6, bendL: 60, armR: 1.6, bendR: 60 }, life(t, 0.6, 0.5)) });
      break;
    }
    case 9: { // die zwei Geisterjäger an der Tür, er trägt den Karton
      const go = clamp((t - T.mit) / 1.2);
      out.push({ id: id('j'), pos: A(0.55 - 0.25 * go, 0, -1.7 - 0.2 * go), facing: -1, spec: mix(JAEGER, face('stern', { look: -0.4 }), { armL: 1.3, bendL: 90, armR: 1.3, bendR: 90 }, life(t, 0.2)) });
      out.push({ id: id('jw'), pos: A(-0.25 - 0.2 * go, 0, -1.6 - 0.2 * go), facing: 1, spec: mix(JAEGERIN, face('intent', { look: 0.5 }), { armL: 0.5, bendL: 40 }, life(t, 1.0)) });
      break;
    }
  }
  void t0;
  return out;
}
