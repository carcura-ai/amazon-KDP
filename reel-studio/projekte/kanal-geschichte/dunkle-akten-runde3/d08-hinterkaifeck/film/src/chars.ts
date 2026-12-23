// Besetzung Dunkle Akte 08 – Hinterkaifeck, 1922. Eigene, generische Figuren ohne echte Gesichter und ohne Namen.
// Gezeigt werden nur Erwachsene: der Bauer, die Bäuerin, die Tochter, die alte und die neue Magd, Nachbarn.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const BAUER: CharSpec = { ...BASE, coat: '#4A3A2A', trousers: '#2E2820', accent: '#7A2A1E', outfit: 'worker', hat: 'workcap', hatCol: '#2E2A26', scarf: '#5A2A1E',
  beard: '#8A8070', beardStyle: 'full', hairStyle: 'curls', hairCol: '#8A8070', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
export const BAEUERIN: CharSpec = { ...BASE, coat: '#3A4450', trousers: '#22262C', accent: '#D8D0C0', outfit: 'apron', hat: 'kerchief', hatCol: '#5A4A3A',
  hairStyle: 'bun', hairCol: '#7A7068', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
export const TOCHTER: CharSpec = { ...BASE, coat: '#5A3A3A', trousers: '#2A2224', accent: '#E8E0D0', outfit: 'lady', hat: 'none',
  hairStyle: 'bun', hairCol: '#4A2E1A', headShape: 'squircle', bodyShape: 'bell' } as CharSpec;
export const MAGD_ALT: CharSpec = { ...BASE, coat: '#5A5040', trousers: '#2E2A24', accent: '#C8B890', outfit: 'apron', hat: 'kerchief', hatCol: '#3A4A5A',
  hairStyle: 'bun', hairCol: '#6A4A2A', headShape: 'round', bodyShape: 'bean' } as CharSpec;
export const MAGD_NEU: CharSpec = { ...BASE, coat: '#2E3A4A', trousers: '#22262E', accent: '#E8E0D0', outfit: 'lady', hat: 'bonnet', hatCol: '#5A4A3A',
  hairStyle: 'bun', hairCol: '#2A1E14', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
export const NACHBAR: CharSpec = { ...BASE, coat: '#3A3A30', trousers: '#2A2824', accent: '#8A7A5A', outfit: 'worker', hat: 'fedora', hatCol: '#2A2620',
  mustache: true, hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
export const NACHBAR2: CharSpec = { ...BASE, coat: '#4A3226', trousers: '#2A2420', accent: '#C8B890', outfit: 'worker', hat: 'workcap', hatCol: '#3A3026',
  beard: '#3A2A1E', beardStyle: 'chin', hairStyle: 'forelock', hairCol: '#3A2A1E', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
