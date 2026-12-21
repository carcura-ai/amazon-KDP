// Wer steht wo, mit welchem Gesicht, zur Zeit t. Ein starkes Gesicht pro Satz, auf dem Wort gewechselt und gehalten.
// Bewegung: ruhig zwischen Akzenten, jede Handlung = Ausholen, kurze schnelle Bewegung, Halten (act()). Niemand spricht im Bild.
import { CharSpec, FEET, PX } from './draw';
import { VOIGT_CIV, VOIGT_OFF, SOLDAT, MAYOR, KUMPEL, ARCHIVAR } from './chars';
import { T, V3, shotNo, clamp, lerp, cutOf, TROEDEL_Z, RATHAUS_Z, ARCHIV, KASSE, LITFASS } from './cues';

export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; noShadow?: boolean; lie?: boolean; air?: boolean; ground?: boolean; pivot?: number; deck?: 'boat' | 'gallery' };

type F = Partial<CharSpec>;
const MOOD: Record<string, F> = {
  deadpan: { eyes: 'half', mouth: 'line', brow: 0.05, headRot: 0.12, headDY: 2, look: 0 },
  intent: { eyes: 'half', mouth: 'line', brow: 0.5, headRot: 0.05, headDY: 3, look: 0.6 },
  tired: { eyes: 'line', mouth: 'line', brow: -0.2, headRot: 0.1, headDY: 5, look: 0 },
  smug: { eyes: 'half', mouth: 'smirk', brow: 0.25, headRot: -0.16, headDY: -2, look: 0.45 },
  grin: { eyes: 'arc', mouth: 'grin', brow: -0.3, headRot: -0.14, headDY: -3, look: 0 },
  stern: { eyes: 'half', mouth: 'line', brow: 0.7, headRot: -0.05, headDY: -2, look: 0 },
  shock: { eyes: 'ring', mouth: 'o', brow: -0.7, headRot: 0.08, headDY: -4, look: 0 },
  greedy: { eyes: 'sparkle', mouth: 'grin', brow: -0.2, headRot: 0.1, headDY: 2, look: 0.5 },
  laugh: { eyes: 'shut', mouth: 'open', brow: -0.4, headRot: -0.2, headDY: -3, look: 0 },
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
const act = (t: number, at: number, wind = 0.3, hit = 0.14) => t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3);

export const handWorld = (a: Actor, cam: V3, side: 'L' | 'R', fwd = 0.03): V3 => {
  const sp = a.spec as unknown as { armL: number; armR: number; bodyY?: number };
  const [hx, hy] = side === 'L' ? [90 + Math.sin(-sp.armL) * 80, 220 + Math.cos(-sp.armL) * 80 + (sp.bodyY ?? 0)] : [166 + Math.sin(sp.armR) * 80, 220 + Math.cos(sp.armR) * 80 + (sp.bodyY ?? 0)];
  const yaw = Math.atan2(cam[0] - a.pos[0], cam[2] - a.pos[2]); const s = a.s ?? 1;
  const right = ((hx - 128) / PX) * s, up = ((FEET - hy) / PX) * s;
  return [a.pos[0] + Math.cos(yaw) * right + Math.sin(yaw) * fwd, a.pos[1] + up, a.pos[2] - Math.sin(yaw) * right + Math.cos(yaw) * fwd];
};

// Marschschritt: Beine im Gleichschritt, Gewehr geschultert, kleiner Hüpfer
const MARCH = (t: number, ph = 0): F => { const w = Math.sin(t * 7.2 + ph); return { legL: 0.32 * w, legR: -0.32 * w, bodyY: -Math.abs(w) * 3, propR: 'musket', propAng: -0.35, armR: 0.5, bendR: 70, armL: 0.15 * -w }; };
const AT_REST = (): F => ({ propR: 'musket', propAng: 0.02, armR: 0.25, bendR: 10, armL: 0.12, legL: 0.04, legR: -0.04 });
const SALUTE = (u: number): F => ({ armR: lerp(0.25, 2.55, u), bendR: lerp(10, 125, u), propL: 'musket', propR: 'none', armL: 0.15 });
const HIPS: F = { armL: -0.55, bendL: -95, armR: 0.55, bendR: 95 };   // Fäuste in die Hüften
const A = (x: number, z: number): V3 => [ARCHIV[0] + x, 0, ARCHIV[2] + z];
const K = (x: number, z: number): V3 => [KASSE[0] + x, 0, KASSE[2] + z];

export function castAt(t: number, _cam: V3): Actor[] {
  const n = shotNo(t), t0 = cutOf(n), dt = t - t0;
  const out: Actor[] = [];
  const id = (s: string) => s + n;
  const sold = (i: number, pos: V3, f: F[], facing: 1 | -1 = 1) => out.push({ id: id('s' + i), pos, facing, spec: mix(SOLDAT(i), ...f, life(t, i * 1.3)) });
  switch (n) {
    case 1: { // der Archivar hinter dem Tisch, schlägt die Akte auf (er sieht hinab, ernst)
      const op = act(t, 0.35, 0.25, 0.3);
      out.push({ id: id('arch'), pos: A(0, -0.62), facing: 1, spec: mix(ARCHIVAR, beats(t, [[0, 'intent', { look: 0, headDY: 6 }]]),
        { armR: lerp(0.5, 1.4, op), bendR: 40, armL: 0.6, bendL: 40, propR: 'none', lean: 0.06 }, life(t, 0.2)) });
      break;
    }
    case 2: { // vor dem Rathaus: Voigt vorn, zehn Mann dahinter (klein im Bild)
      out.push({ id: id('voigt'), pos: [0, 0, RATHAUS_Z + 8], facing: 1, spec: mix(VOIGT_OFF, face('stern'), HIPS, life(t, 0.4)) });
      for (let i = 0; i < 6; i++) sold(i, [-2.2 + (i % 3) * 1.1 + (i > 2 ? 0.5 : 0), 0, RATHAUS_Z + 10 + (i > 2 ? 1.2 : 0)], [face('deadpan'), AT_REST()]);
      break;
    }
    case 3: { // Berlin 1906: Voigt im Zivil, klein auf dem Gehweg, geht die Straße hinab
      const z = lerp(-1, -4, dt / 2.2), w = Math.sin(t * 6);
      out.push({ id: id('voigt'), pos: [5.6, 0, z], facing: -1, spec: mix(VOIGT_CIV, face('tired'), { legL: 0.25 * w, legR: -0.25 * w, armL: -0.15 * w, armR: 0.15 * w }) });
      break;
    }
    case 4: { // „Wilhelm Voigt, 57. Schuster. 25 Jahre seines Lebens saß er hinter Gittern.“ müde, Blick auf „Gittern“ gesenkt
      out.push({ id: id('voigt'), pos: [5.6, 0, -3], facing: -1, spec: mix(VOIGT_CIV,
        beats(t, [[0, 'deadpan', {}], [cutOf(4) + 1.3, 'tired', { headDY: 7, look: -0.2 }]]), { armL: 0.1, armR: -0.1 }, life(t, 0.4)) });
      break;
    }
    case 5: { // „Also kauft er Laden für Laden“: vor dem Schaufenster, Blick ins Fenster, die Hand ans Kinn
      const hand = act(t, t0 + 0.7, 0.3, 0.2);
      out.push({ id: id('voigt'), pos: [6.1, 0, TROEDEL_Z + 1.3], facing: 1, spec: mix(VOIGT_CIV, beats(t, [[0, 'intent', { look: 0.8 }], [T.laden2, 'sly', { look: 0.8 }]]),
        { armR: lerp(0.1, 2.2, hand), bendR: lerp(10, 140, hand), armL: 0.1 }, life(t, 0.4)) });
      break;
    }
    case 6: { // „die Uniform eines Hauptmanns zusammen“: die Enthüllung, Fäuste in den Hüften, Brust raus
      const pop = act(t, t0 + 0.12, 0.1, 0.18);
      out.push({ id: id('voigt'), pos: [5.4, 0, TROEDEL_Z + 0.8], facing: -1, spec: mix(VOIGT_OFF, face('stern', { headDY: -4 }), HIPS, { sq: 0.06 * pop, lean: -0.03 }, life(t, 0.4)) });
      break;
    }
    case 7: { // „probiert er sie aus“: er grinst, zupft am Kragen
      const tug = act(t, T.probiert, 0.25, 0.16);
      out.push({ id: id('voigt'), pos: [5.4, 0, TROEDEL_Z + 0.8], facing: -1, spec: mix(VOIGT_OFF, beats(t, [[0, 'smug'], [T.probiert, 'grin']]),
        { armR: lerp(0.4, 2.6, tug), bendR: lerp(20, 150, tug), armL: -0.55, bendL: -95 }, life(t, 0.4)) });
      break;
    }
    case 8: { // vier Grenadiere marschieren heran und halten; Voigt tritt seitlich vor sie (bei „vier“ angekommen)
      const stopAt = T.vier - 0.3, marching = t < stopAt;
      const zf = lerp(-21, -17.6, ease((t - t0) / (stopAt - t0)));
      for (let i = 0; i < 4; i++) sold(i, [(i % 2) * 0.85 - 0.1, 0, zf - Math.floor(i / 2) * 1.0], [face('deadpan'), marching ? MARCH(t, i % 2 ? 0 : 0.2) : AT_REST()]);
      const vin = ease((t - (T.vier - 1.2)) / 1.0);
      out.push({ id: id('voigt'), pos: [lerp(3.4, 0.4, vin), 0, -16.2], facing: -1, spec: mix(VOIGT_OFF, face('stern'), { legL: 0.25 * Math.sin(t * 7) * (1 - vin), legR: -0.25 * Math.sin(t * 7) * (1 - vin) }, life(t, 0.4)) });
      break;
    }
    case 9: { // „Auf Befehl, mir folgen!“ der Arm schießt nach vorn auf „Befehl“
      const p = act(t, T.befehl, 0.3, 0.12);
      out.push({ id: id('voigt'), pos: [0.4, 0, -16.2], facing: 1, spec: mix(VOIGT_OFF, beats(t, [[0, 'stern'], [T.befehl, 'stern', { mouth: 'open', brow: 0.9 }]]),
        { armR: lerp(0.3, 1.75, p), bendR: lerp(15, 0, p), armL: -0.55, bendL: -95, lean: 0.05 * p }, life(t, 0.4)) });
      for (let i = 0; i < 2; i++) sold(i, [(i % 2) * 0.85 - 0.1, 0, -17.6], [face('deadpan'), AT_REST()]);
      break;
    }
    case 10: { // „Und sie gehorchen.“ alle vier grüßen zugleich, gestaffelt um 2 Bilder
      for (let i = 0; i < 4; i++) { const s = act(t, T.gehorchen + i * 0.07, 0.2, 0.14); sold(i, [(i % 2) * 0.85 - 0.1, 0, -17.6 - Math.floor(i / 2) * 1.0], [face('stern'), SALUTE(clamp(s))]); }
      out.push({ id: id('voigt'), pos: [0.4, 0, -16.0], facing: -1, spec: mix(VOIGT_OFF, face('smug', { look: -0.5 }), HIPS, life(t, 0.4)) });
      break;
    }
    case 11: { // Marsch über den Platz auf das Rathaus zu
      const z = lerp(RATHAUS_Z + 20, RATHAUS_Z + 15, dt / 1.8);
      out.push({ id: id('voigt'), pos: [0, 0, z], facing: 1, spec: mix(VOIGT_OFF, face('stern'), { legL: 0.3 * Math.sin(t * 7.2), legR: -0.3 * Math.sin(t * 7.2) }) });
      for (let i = 0; i < 6; i++) sold(i, [(i % 2) * 0.9 - 0.45, 0, z + 1.2 + Math.floor(i / 2) * 0.9], [face('deadpan'), MARCH(t, i % 2 ? 0 : 0.2)]);
      break;
    }
    case 12: { // „Ausgänge besetzen“: zwei Grenadiere links und rechts vom Portal, Gewehr bei Fuß
      sold(0, [-1.7, 0, RATHAUS_Z + 1.4], [face('stern'), AT_REST()], 1);
      sold(1, [1.7, 0, RATHAUS_Z + 1.4], [face('stern'), AT_REST()], -1);
      break;
    }
    case 13: { // „Bürgermeister verhaften“: der Bürgermeister fährt hoch, Hände halb erhoben; ein Grenadier daneben
      const up = act(t, T.verhaften, 0.2, 0.16);
      out.push({ id: id('mayor'), pos: K(-0.6, -0.4), facing: 1, spec: mix(MAYOR, beats(t, [[0, 'deadpan'], [T.verhaften, 'shock']]),
        { armL: lerp(0.1, -2.3, up), bendL: lerp(0, -60, up), armR: lerp(0.1, 2.3, up), bendR: lerp(0, 60, up), sq: 0.05 * up }, life(t, 0.9)) });
      sold(0, K(0.5, -0.2), [face('stern'), AT_REST()], -1);
      break;
    }
    case 14: { // „dann die Stadtkasse. Über 4.000 Mark“: vor dem offenen Tresor; auf „Mark“ hebt er das Geldbündel
      const lift = act(t, T.mark, 0.3, 0.16);
      out.push({ id: id('voigt'), pos: K(0.5, -1.5), facing: -1, spec: mix(VOIGT_OFF, beats(t, [[0, 'intent', { look: 0.6 }], [T.mark, 'greedy']]),
        { propR: lift > 0.2 ? 'cash' : 'none', armR: lerp(0.4, 2.0, lift), bendR: lerp(20, 70, lift), armL: 0.3 }, life(t, 0.4)) });
      break;
    }
    case 15: { // „Er schreibt sogar eine Quittung.“ am Zahltisch, Feder in der Hand, zufrieden
      const w = Math.sin(t * 11) * 0.06;
      out.push({ id: id('voigt'), pos: K(-0.6, -1.25), facing: 1, spec: mix(VOIGT_OFF, beats(t, [[0, 'intent', { headDY: 6, look: 0.2 }], [T.quittung, 'smug', { headDY: 4 }]]),
        { propR: 'quill', armR: 1.05 + w, bendR: 60, armL: 0.9, bendL: 50, lean: 0.08 }, life(t, 0.4)) });
      break;
    }
    case 16: { // Nacht: der alte Zellengenosse unter der Laterne, er verrät ihn (schiefer Blick, Grinsen)
      out.push({ id: id('kumpel'), pos: [5.2, 0, -30.6], facing: -1, spec: mix(KUMPEL, beats(t, [[0, 'sly'], [T.zelle, 'sly', { mouth: 'grin' }]]),
        { armR: 2.3, bendR: 150, armL: 0.2 }, life(t, 0.7)) });
      break;
    }
    case 17: { // „doch ganz Europa spottet“: ein Bürger mit Zeitung vor der Litfaßsäule, lacht
      const lol = Math.sin(t * 14) * 2;
      out.push({ id: id('buerger'), pos: [LITFASS[0] + 1.3, 0, LITFASS[2] + 1.0], facing: -1, spec: mix({ ...MAYOR, coat: '#4A3A2E', beard: '#7A6A5A', beardStyle: 'stache', glasses: false } as CharSpec,
        beats(t, [[0, 'deadpan', { look: -0.5 }], [T.spottet, 'laugh']]), { propR: 'newspaper', paperHead: 'KÖPENICK!', armR: 1.2, bendR: 60, armL: -1.2, bendL: -60, headDY: lol * (t > T.spottet ? 1 : 0) }) });
      break;
    }
    case 18: { // „über Preußens blinden Gehorsam“: Reihe marschierender Grenadiere quer durchs Bild
      for (let i = 0; i < 5; i++) sold(i, [2.6 - i * 1.15 - dt * 1.1, 0, -30], [face('deadpan', { eyes: 'line' }), MARCH(t, 0)], -1);
      break;
    }
    case 19: { // „Die Uniform war echt. Der Hauptmann nicht.“ der Archivar klappt die Akte zu und sieht in die Kamera
      const shut = act(t, T.echt, 0.3, 0.14);
      out.push({ id: id('arch'), pos: A(0, -0.5), facing: 1, spec: mix(ARCHIVAR, beats(t, [[0, 'intent', { headDY: 6 }], [T.echt, 'deadpan'], [T.nicht, 'smug', { look: 0 }]]),
        { armR: lerp(1.4, 0.6, shut), bendR: 40, armL: 0.6, bendL: 40, propR: 'none' }, life(t, 0.2)) });
      break;
    }
  }
  return out;
}
