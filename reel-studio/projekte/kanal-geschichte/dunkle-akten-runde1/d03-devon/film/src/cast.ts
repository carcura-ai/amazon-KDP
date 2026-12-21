// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 03: der Bauer (2), die Dorfleute (10), der Forscher (11, 12).
import { CharSpec, FEET, PX } from './draw';
import { BAUER, BAEUERIN, JUNGE, FORSCHER } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, SU } from './cues';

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
    case 2: { // der Bauer tritt aus dem Haus, sieht nach unten, erschrickt auf „Spuren“
      out.push({ id: id('bau'), pos: [-2.9, 0, -0.9], facing: 1, spec: mix(BAUER, beats(t, [[0, 'deadpan', { look: 0.3 }], [T.spuren, 'shock', { look: 0.6, eyes: 'ring' }]]),
        { armR: lerp(0.3, 1.6, clamp(act(t, T.spuren, 0.25, 0.15))), bendR: 60, propL: 'bucket', armL: 0.4, bendL: 20 }, life(t, 0.3)) });
      break;
    }
    case 10: { // die Dorfleute an der Spur, eng beieinander; auf „Teufel“ zuckt die Bäuerin zurück
      const back = act(t, T.teufel, 0.2, 0.2);
      out.push({ id: id('bau'), pos: [-1.5, 0, -0.9], facing: 1, spec: mix(BAUER, beats(t, [[0, 'intent', { look: 0.4 }], [T.teufel, 'stern', { look: 0.6 }]]), { armR: 1.0, bendR: 80, propR: 'lamp' }, life(t, 0.3)) });
      out.push({ id: id('bae'), pos: [-0.55 + 0.15 * clamp(back), 0, -0.75], facing: -1, spec: mix(BAEUERIN, beats(t, [[0, 'deadpan', { look: -0.3 }], [T.teufel, 'shock', { look: -0.5, eyes: 'ring' }]]), { armL: 1.6, bendL: 110, armR: 1.6, bendR: 110 }, life(t, 1.1)) });
      out.push({ id: id('jun'), pos: [-1.05, 0, -0.35], facing: 1, s: 0.68, spec: mix(JUNGE, beats(t, [[0, 'deadpan', { look: 0.3 }], [T.hier, 'shock', { look: 0.2 }]]), { armR: 0.4, bendR: 20 }, life(t, 1.8, 1.3)) });
      break;
    }
    case 11: { // der Forscher zeigt auf jede Karte
      const k = t < T.ballon ? 0 : t < T.streich ? 1 : 2;
      out.push({ id: id('for'), pos: SU(-0.7, 0, -0.35), facing: 1, spec: mix(FORSCHER, face('intent', { look: 0.7 }), { armR: 1.9 + k * 0.08, bendR: 15, propR: 'pointer', armL: 0.4, bendL: 60 }, life(t, 0.5)) });
      break;
    }
    case 12: { // er lässt den Zeigestock sinken
      out.push({ id: id('for'), pos: SU(-0.15, 0, -0.35), facing: 1, spec: mix(FORSCHER, beats(t, [[0, 'intent', { look: 0.7 }], [T.passt, 'deadpan', { look: 0.5, brow: 0.4 }]]), { armR: lerp(1.9, 0.4, clamp(act(t, T.passt, 0.3, 0.2))), bendR: 15, propR: 'pointer' }, life(t, 0.5)) });
      break;
    }
  }
  void t0;
  return out;
}
