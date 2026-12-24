// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 09: die Jungen (2, 3, 5), die Polizei (6, 7), eine Gestalt nur von hinten (12). Die Tote wird nie gezeigt.
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, clamp, cutOf, boysWalk, boysRun, police, stranger } from './cues';
import { JUNGEN, POLIZIST, POLIZIST2, GESTALT } from './chars';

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
  const n = shotNo(t);
  const out: Actor[] = [];
  const id = (s: string) => s + n;
  const S = 0.5;
  const walk = (ph: number, k = 1): F => ({ legL: 0.35 * k * Math.sin(t * 7 + ph), legR: -0.35 * k * Math.sin(t * 7 + ph), armL: 0.3 - 0.3 * k * Math.sin(t * 7 + ph), armR: 0.3 + 0.3 * k * Math.sin(t * 7 + ph) });
  switch (n) {
    case 2: // vier Jungen streifen durch den Wald
      JUNGEN.forEach((sp, k) => out.push({ id: id('j' + k), pos: boysWalk(t, k), facing: 1, s: S, spec: mix(sp, beats(t, [[0, k === 0 ? 'sly' : 'deadpan', { look: 0.5 }]]), walk(k * 1.3, 0.7), life(t, k)) }));
      break;
    case 3: { // einer klettert auf die Ulme, die anderen unten
      const up = clamp((t - cutOf(3)) / 1.6);
      out.push({ id: id('kl'), pos: [0.5, 0.9 + up * 0.75, 0.62], facing: -1, s: S, spec: mix(JUNGEN[0], beats(t, [[0, 'intent', { look: -0.6 }], [T.hohl, 'shock', { look: -0.8 }]]), { armL: 2.6, armR: 2.2 - 0.3 * Math.sin(t * 5), bendL: 40, bendR: 40, legL: 0.5, legR: -0.2 }) });
      out.push({ id: id('j1'), pos: [1.4, 0, 1.8], facing: -1, s: S, spec: mix(JUNGEN[1], beats(t, [[0, 'intent', { look: -0.7, headRot: -0.2 }]]), life(t, 1)) });
      out.push({ id: id('j2'), pos: [-1.0, 0, 1.9], facing: 1, s: S, spec: mix(JUNGEN[2], beats(t, [[0, 'deadpan', { look: 0.6 }]]), life(t, 2)) });
      break;
    }
    case 5: // die Jungen rennen davon
      JUNGEN.forEach((sp, k) => out.push({ id: id('r' + k), pos: boysRun(t, k), facing: 1, s: S, spec: mix(sp, face('shock', { look: -0.6 }), walk(k * 0.9, 1.6)) }));
      break;
    case 6: // die Polizei kommt mit Lampen
      [POLIZIST, POLIZIST2].forEach((sp, k) => out.push({ id: id('p' + k), pos: police(t, k), facing: -1, s: 0.55, spec: mix(sp, beats(t, [[0, 'stern', { look: -0.4 }]]), walk(k * 1.7, 0.45), { armR: 1.1, bendR: 50 }) }));
      break;
    case 7: // ein Polizist leuchtet in den Stamm
      out.push({ id: id('p0'), pos: [0.9, 0, 1.3], facing: -1, s: 0.55, spec: mix(POLIZIST, beats(t, [[0, 'intent', { look: -0.6, headRot: -0.25 }], [T.frau, 'shock', { look: -0.6, headRot: -0.25 }]]), { armR: 2.4, bendR: 20 }, life(t, 0.3)) });
      out.push({ id: id('p1'), pos: [2.0, 0, 1.8], facing: -1, s: 0.55, spec: mix(POLIZIST2, beats(t, [[0, 'stern', { look: -0.5 }]]), life(t, 1.2)) });
      break;
    case 12: // eine Gestalt geht die Gasse hinunter, nur von hinten
      out.push({ id: id('g'), pos: stranger(t), facing: -1, s: 0.55, spec: mix(GESTALT, { back: true }, walk(0.4, 0.6)) });
      break;
  }
  return out;
}
