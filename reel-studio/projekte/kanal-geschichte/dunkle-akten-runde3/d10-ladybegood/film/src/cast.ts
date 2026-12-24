// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 10: der Pilot im Cockpit (2, 5), Fallschirmspringer klein in der Nacht (6), die Männer auf dem Marsch (13, 14). Keine Toten im Bild.
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, CP, paraAt, paraOpen, walker, cutOf, clamp } from './cues';
const paraStart = (k: number) => cutOf(6) + 0.5 + k * 0.28;
import { PILOT, FLIEGER } from './chars';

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
  const walk = (ph: number, k = 1): F => ({ legL: 0.3 * k * Math.sin(t * 5 + ph), legR: -0.3 * k * Math.sin(t * 5 + ph), armL: 0.3 - 0.2 * k * Math.sin(t * 5 + ph), armR: 0.3 + 0.2 * k * Math.sin(t * 5 + ph) });
  switch (n) {
    case 2: // der Pilot sucht den Weg
      out.push({ id: id('pi'), pos: CP(0.55, 0.5, 0.25), facing: -1, s: 0.5, spec: mix(PILOT, beats(t, [[0, 'intent', { look: -0.6 }], [T.kaputt, 'stern', { look: -0.7, headRot: -0.15 }]]), { armL: 1.2, bendL: 60 }, life(t, 0.3)) });
      break;
    case 5: // der Blick auf die Tankanzeige
      out.push({ id: id('pi'), pos: CP(0.62, 0.5, 0.0), facing: -1, s: 0.5, spec: mix(PILOT, beats(t, [[0, 'intent', { look: -0.7 }], [T.leer, 'shock', { look: -0.7 }]]), life(t, 0.3)) });
      break;
    case 6: // neun Männer springen ab
      for (let k = 0; k < 9; k++) { if (t < cutOfSafe(k)) continue; const p = paraAt(t, k), o = paraOpen(t, k);
        out.push({ id: id('pa' + k), pos: [p[0], p[1] - 1.05 * o - 0.4, p[2]], facing: k % 2 ? 1 : -1, s: 0.34, air: true, spec: mix(FLIEGER[k % 5], face('shock', { look: 0 }), { armL: 2.4 - o * 0.6, armR: 2.4 - o * 0.6, bendL: 30, bendR: 30, legL: 0.2, legR: -0.2 }) }); }
      break;
    case 13: case 14: // die Männer laufen durch die Dünen
      FLIEGER.forEach((sp, k) => out.push({ id: id('w' + k), pos: walker(t, k), facing: 1, s: 0.5, spec: mix(sp, face('tired', { look: 0.3, headDY: 6 }), walk(k * 1.1, 0.7), { bodyY: 3 } as F) }));
      break;
  }
  return out;
}
const cutOfSafe = (k: number) => paraStart(k);
