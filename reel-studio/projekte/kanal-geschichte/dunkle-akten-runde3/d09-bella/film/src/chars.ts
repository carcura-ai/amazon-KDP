// Besetzung Dunkle Akte 09 – Bella in der Ulme, 1943. Eigene, generische Figuren ohne Namen.
// Die Jungen als Finder, zwei Polizisten, eine Gestalt in der Gasse (nur von hinten). Die Tote wird nie gezeigt.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
const JUNGE = { ...BASE, trousers: '#3A3430', outfit: 'worker', hat: 'cap', headShape: 'round', bodyShape: 'bean' } as const;
export const JUNGEN: CharSpec[] = [
  { ...JUNGE, coat: '#7A5A3A', accent: '#C8B890', hatCol: '#4A4038', scarf: '#3A5A7A', hairStyle: 'forelock', hairCol: '#8A6A3A' } as CharSpec,
  { ...JUNGE, coat: '#4A5A3A', accent: '#D8C8A0', hat: 'none', hairStyle: 'curls', hairCol: '#3A2A1E', headShape: 'squircle' } as CharSpec,
  { ...JUNGE, coat: '#5A4A6A', accent: '#C8B890', hatCol: '#2E2A26', hairStyle: 'side', hairCol: '#C8A060' } as CharSpec,
  { ...JUNGE, coat: '#8A4A2E', accent: '#E8E0D0', hat: 'none', scarf: '#2E3A2A', hairStyle: 'forelock', hairCol: '#5A3A20', headShape: 'egg' } as CharSpec,
];
export const POLIZIST: CharSpec = { ...BASE, coat: '#1E2838', trousers: '#1A202C', accent: '#C8C0A0', outfit: 'gent', hat: 'peaked', hatCol: '#161C28',
  mustache: true, hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
export const POLIZIST2: CharSpec = { ...POLIZIST, mustache: false, beard: undefined, hairCol: '#8A7A60', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
export const GESTALT: CharSpec = { ...BASE, coat: '#3A3A46', trousers: '#2A2A32', accent: '#5A5A66', outfit: 'gent', hat: 'fedora', hatCol: '#24242C',
  hairStyle: 'side', hairCol: '#1A1410', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
