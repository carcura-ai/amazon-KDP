// Besetzung Dunkle Akte 10 – Lady Be Good, 1943. Eigene, generische Flieger ohne Namen und ohne echte Gesichter.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
const FL = { ...BASE, trousers: '#4A4434', outfit: 'worker', hat: 'forage', bodyShape: 'bean' } as const;
export const PILOT: CharSpec = { ...BASE, coat: '#5A3A22', trousers: '#4A4434', accent: '#C8B890', outfit: 'gent', hat: 'peaked', hatCol: '#4A4A34',
  hairStyle: 'side', hairCol: '#6A4A2A', headShape: 'squircle', bodyShape: 'stout', scarf: '#E8E0D0' } as CharSpec;
export const FLIEGER: CharSpec[] = [
  { ...FL, coat: '#5A3A22', accent: '#C8B890', hatCol: '#5A5A40', hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'squircle' } as CharSpec,
  { ...FL, coat: '#6A5A3A', accent: '#D8C8A0', hatCol: '#4A4A34', hairStyle: 'forelock', hairCol: '#8A6A3A', headShape: 'round' } as CharSpec,
  { ...FL, coat: '#4A4A34', accent: '#C8B890', hat: 'none', hairStyle: 'curls', hairCol: '#2A1E14', headShape: 'egg' } as CharSpec,
  { ...FL, coat: '#5A3A22', accent: '#E8E0D0', hatCol: '#5A5A40', hairStyle: 'side', hairCol: '#C8A060', headShape: 'round' } as CharSpec,
  { ...FL, coat: '#6A4A2E', accent: '#C8B890', hat: 'none', hairStyle: 'forelock', hairCol: '#5A3A20', headShape: 'squircle' } as CharSpec,
];
