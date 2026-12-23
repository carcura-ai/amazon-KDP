// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 08: die Familie nur vor der Tat, nie danach. Keine Tat, keine Opfer im Bild.
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, clamp, lerp, SP, DP, maidOld, maidNew, neighbours } from './cues';
import { BAUER, BAEUERIN, TOCHTER, MAGD_ALT, MAGD_NEU, NACHBAR, NACHBAR2 } from './chars';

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
  const S = 0.55;
  switch (n) {
    case 2: // der Bauer an der hinteren Stalltür, er schaut auf die Spur
      out.push({ id: id('bau'), pos: [6.9, 0, -3.3], facing: -1, s: S, spec: mix(BAUER, beats(t, [[0, 'intent', { look: 0.4 }], [T.wald, 'stern', { look: 0.6 }]]), { armR: lerp(0.3, 1.5, clamp(act(t, T.spuren, 0.25, 0.15))), bendR: 10, propR: 'finger' }, life(t, 0.3)) });
      break;
    case 4: // die Familie am Tisch, auf „Schritte“ schauen alle zur Decke
      [[BAUER, -0.7, 0.2], [BAEUERIN, 0.05, 0.6], [TOCHTER, 0.75, 1.0]].forEach(([sp, x, ph], k) => out.push({ id: id('f' + k), pos: SP(x as number, 0, -0.75), facing: k === 0 ? 1 : -1, s: S,
        spec: mix(sp as never, beats(t, [[0, 'tired', { look: 0 }], [T.schritte + k * 0.12, 'shock', { look: 0.2, headRot: -0.2 }]]), {}, life(t, ph as number)) }));
      break;
    case 5: // der Bauer auf dem Dachboden, die Laterne erhoben
      if (t < T.niemand) out.push({ id: id('bau'), pos: DP(0, 0, 0.6), facing: -1, s: S, spec: mix(BAUER, beats(t, [[0, 'intent', { look: -0.4 }]]), { armR: 1.3, bendR: 50 }, life(t, 0.5)) });
      break;
    case 8: { // Herbst: die alte Magd geht mit ihrem Bündel, sie dreht sich auf „Dachboden“ um
      const p = maidOld(t);
      out.push({ id: id('magd'), pos: p, facing: 1, s: S, spec: mix(MAGD_ALT, beats(t, [[0, 'tired', { look: 0.2 }], [T.dachboden2 - 0.2, 'shock', { look: -0.6, headRot: -0.15 }]]), { propL: 'sack', armL: 0.5, bendL: 30 }, life(t, 0.4)) });
      break;
    }
    case 9: { // die neue Magd kommt mit dem Koffer, die Bäuerin steht in der Tür
      out.push({ id: id('neu'), pos: maidNew(t), facing: -1, s: S, spec: mix(MAGD_NEU, beats(t, [[0, 'deadpan', { look: -0.3, mouth: 'smile' }]]), { armR: 0.15, bendR: 10 }, life(t, 0.2)) });
      out.push({ id: id('bae'), pos: [-1.0, 0, 2.75], facing: 1, s: S, spec: mix(BAEUERIN, beats(t, [[0, 'deadpan', { look: 0.4 }]]), { armL: 0.9, bendL: 40 }, life(t, 0.8)) });
      break;
    }
    case 14: // ein Nachbar in der Nacht, er sieht zum Hof
      out.push({ id: id('nb'), pos: [-6.9, 0, 12.6], facing: 1, s: S, spec: mix(NACHBAR, beats(t, [[0, 'intent', { look: 0.7 }], [T.kamin, 'stern', { look: 0.8, headRot: -0.1 }]]), {}, life(t, 0.6)) });
      break;
    case 15: // Nachbarn gehen zum Hof, von hinten gesehen
      out.push({ id: id('n1'), pos: neighbours(t, 0), facing: -1, s: S, spec: mix(NACHBAR, { back: true }, life(t, 0.2)) });
      out.push({ id: id('n2'), pos: neighbours(t, 1), facing: -1, s: S, spec: mix(NACHBAR2, { back: true }, life(t, 0.7)) });
      out.push({ id: id('n3'), pos: neighbours(t, -1), facing: 1, s: S, spec: mix(NACHBAR2, { back: true, coat: '#2E3A30', hat: 'fedora' }, life(t, 1.1)) });
      break;
  }
  return out;
}
