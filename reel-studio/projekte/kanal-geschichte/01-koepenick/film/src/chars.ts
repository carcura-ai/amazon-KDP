// Besetzung Akte 01 – Köpenick 1906 (ein Körperbau, nur Kostüme ändern sich).
// Heldenmerkmal: Voigts Offiziersmütze (rotes Band) – im Zivil der zerbeulte graue Hut.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const PBLAU = '#22304E';
// Wilhelm Voigt, 57, Schuhmacher: hageres Eigesicht, grauer Schnurrbart, abgetragener brauner Mantel, grauer Hut
export const VOIGT_CIV: CharSpec = { ...BASE, coat: '#5E4E3E', trousers: '#3A3430', accent: '#8A7A62', outfit: 'suit', tie: '#3A3430', hat: 'bowler', hatCol: '#4A4844',
  mustache: true, beard: '#9C968C', beardStyle: 'stache', headShape: 'egg', headTilt: 0.04, bodyShape: 'bean' } as CharSpec;
// Voigt als Hauptmann: Preußischblau, Schärpe, Epauletten, Offiziersmütze
export const VOIGT_OFF: CharSpec = { ...VOIGT_CIV, coat: PBLAU, trousers: '#1A1C24', outfit: 'prussOff', hat: 'offcap', hatCol: PBLAU, boots: true, bodyShape: 'bean' } as CharSpec;
// Grenadiere des 1. Garde-Regiments zu Fuß: Pickelhaube, blauer Waffenrock, Koppel mit Patronentaschen
export const SOLDAT = (i: number): CharSpec => ({ ...BASE, coat: PBLAU, trousers: '#1A1C24', accent: '#B8262E', outfit: 'prussian', hat: 'pickel', hatCol: '#16141A', boots: true,
  headShape: (['round', 'bean', 'squircle', 'egg'] as const)[i % 4], headTilt: [0.03, -0.04, 0.05, -0.02][i % 4], bodyShape: 'barrel',
  mustache: i % 2 === 0, beard: ['#3A2A1C', '#6A4A2A', '#2A2420', '#8A6A3A'][i % 4], beardStyle: 'stache' } as CharSpec);
// Bürgermeister Dr. Georg Langerhans: Gehrock, Weste, Brille, Vollbart
export const MAYOR: CharSpec = { ...BASE, coat: '#2A2632', trousers: '#2A2632', accent: '#6A5A7A', outfit: 'gent', glasses: true, beard: '#5A4A3A', beardStyle: 'full',
  headShape: 'squircle', headTilt: -0.05, bodyShape: 'stout' } as CharSpec;
// der Zellengenosse: Arbeitermütze, Jacke, Stoppeln
export const KUMPEL: CharSpec = { ...BASE, coat: '#4A5048', trousers: '#2E2E2A', accent: '#7A7A6A', outfit: 'worker', hat: 'workcap', hatCol: '#3A3A36',
  headShape: 'bean', headTilt: 0.06, bodyShape: 'barrel' } as CharSpec;
// der Archivar (Kanalfigur, Entwurf A): grüne Schirmmütze, Brille, Walross-Bart, Tweed, roter Schal
export const ARCHIVAR: CharSpec = { ...BASE, coat: '#5B4330', trousers: '#2E2A26', accent: '#B8322C', outfit: 'tweed', hat: 'peaked', hatCol: '#26382E',
  glasses: true, mustache: true, beard: '#B9B4AA', beardStyle: 'stache', walrus: true, headShape: 'egg', headTilt: -0.04, bodyShape: 'bean', scarf: '#B8322C' } as CharSpec;
