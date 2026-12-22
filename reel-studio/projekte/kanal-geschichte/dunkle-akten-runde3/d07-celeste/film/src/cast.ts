// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Dunkle Akte 07: die Finder (3, 4, 5, 7, 11) und die Besatzung nur in der Vermutung (13).
import { CharSpec, FEET, PX } from './draw';
import { T, V3, shotNo, clamp, lerp, cutOf, DECK, LP, KP, boat3, boat13 } from './cues';
import { MAAT, SEEMANN, KAPITAEN, FRAU, MATROSE } from './chars';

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
  switch (n) {
    case 3: { // die Finder rudern heran, einer hält die Laterne, einer zeigt aufs Schiff
      const b = boat3(t);
      out.push({ id: id('maat'), pos: [b[0] + 0.25, 0.22, b[2]], facing: 1, s: 0.55, deck: 'boat', spec: mix(MAAT, beats(t, [[0, 'intent', { look: 0.6 }], [T.bord, 'stern', { look: 0.7 }]]), { armR: 1.6, bendR: 20, propR: 'finger' }, life(t, 0.2)) });
      out.push({ id: id('see'), pos: [b[0] - 0.3, 0.22, b[2] + 0.05], facing: 1, s: 0.55, deck: 'boat', spec: mix(SEEMANN, beats(t, [[0, 'intent', { look: 0.6 }]]), { armL: 0.9, bendL: 60, propL: 'none' }, life(t, 0.7)) });
      break;
    }
    case 4: // im Laderaum: der Maat mit der Laterne zwischen den Fässern
      out.push({ id: id('maat'), pos: LP(-0.45, 0, 0.55), facing: 1, s: 0.55, spec: mix(MAAT, beats(t, [[0, 'intent', { look: 0.3 }], [T.alkohol, 'stern', { look: 0.5 }]]), { armR: 1.1, bendR: 70, propR: 'none' }, life(t, 0.4)) });
      out.push({ id: id('see'), pos: LP(0.3, 0, 0.55), facing: -1, s: 0.55, spec: mix(SEEMANN, beats(t, [[0, 'intent', { look: 0.2 }], [T.alkohol, 'shock', { look: 0.3 }]]), { armR: 0.5, bendR: 30 }, life(t, 0.8)) });
      break;
    case 5: // in der Kajüte: der Seemann an der offenen Kiste
      if (t < T.sachen) out.push({ id: id('maat'), pos: KP(-2.15, 0, -0.4), facing: -1, s: 0.55, spec: mix(MAAT, beats(t, [[0, 'intent', { look: 0.2 }]]), { armL: 1.3, bendL: 40, propL: 'finger' }, life(t, 0.3)) });
      if (t >= T.sachen) out.push({ id: id('see'), pos: KP(1.3, 0, -0.1), facing: -1, s: 0.55, spec: mix(SEEMANN, beats(t, [[0, 'intent', { look: 0.2 }]]), { armL: 1.2, bendL: 70, armR: 0.5, bendR: 30 }, life(t, 0.6)) });
      break;
    case 7: // an Deck: der Maat zeigt auf die leeren Davits
      out.push({ id: id('maat'), pos: [-3.0, DECK + 0.05, -0.7], facing: 1, s: 0.55, spec: mix(MAAT, beats(t, [[0, 'intent', { look: 0.4 }], [T.fehlt, 'shock', { look: 0.5, eyes: 'ring' }]]), { armR: lerp(0.4, 1.7, clamp(act(t, T.boot, 0.25, 0.15))), bendR: 10, propR: 'finger' }, life(t, 0.3)) });
      break;
    case 8: // der Maat am Tisch über dem Logbuch, dann nah aufs Buch
      if (t < T.logbuch + 0.25) out.push({ id: id('maat'), pos: KP(-0.25, 0, 0.55), facing: -1, s: 0.55, spec: mix(MAAT, beats(t, [[0, 'intent', { look: 0.1 }]]), { armL: 0.9, bendL: 60 }, life(t, 0.2)) });
      break;
    case 10: // der Seemann zählt die leeren Fässer
      out.push({ id: id('see'), pos: LP(0.35, 0, 0.2), facing: 1, s: 0.55, spec: mix(SEEMANN, beats(t, [[0, 'intent', { look: 0.4 }], [T.leer, 'shock', { look: 0.4 }]]), { armR: lerp(0.4, 1.5, clamp(act(t, T.neun, 0.25, 0.15))), bendR: 10, propR: 'finger' }, life(t, 0.6)) });
      break;
    case 11: // im Laderaum: der Seemann an der zerlegten Pumpe
      out.push({ id: id('see'), pos: LP(-0.7, 0, 1.1), facing: -1, s: 0.55, spec: mix(SEEMANN, beats(t, [[0, 'intent', { look: 0.1 }], [T.wasser, 'shock', { look: 0.2 }]]), { armR: 0.9, bendR: 60, armL: 0.6, bendL: 40 }, life(t, 0.5)) });
      break;
    case 13: { // Vermutung: die Besatzung im Beiboot, rudert vom Schiff weg
      const b = boat13(t);
      out.push({ id: id('kap'), pos: [b[0] + 0.45, 0.22, b[2]], facing: -1, s: 0.55, deck: 'boat', spec: mix(KAPITAEN, beats(t, [[0, 'intent', { look: 0.7 }]]), { armR: 1.4, bendR: 20, propR: 'finger' }, life(t, 0.1)) });
      out.push({ id: id('frau'), pos: [b[0], 0.22, b[2] + 0.05], facing: -1, s: 0.55, deck: 'boat', spec: mix(FRAU, beats(t, [[0, 'intent', { look: 0.7 }]]), {}, life(t, 0.5)) });
      out.push({ id: id('mat'), pos: [b[0] - 0.45, 0.22, b[2]], facing: -1, s: 0.55, deck: 'boat', spec: mix(MATROSE, beats(t, [[0, 'intent', { look: 0.6 }]]), { armL: 0.9, bendL: 50, armR: 0.9, bendR: 50 }, life(t, 0.9)) });
      break;
    }
  }
  return out;
}
