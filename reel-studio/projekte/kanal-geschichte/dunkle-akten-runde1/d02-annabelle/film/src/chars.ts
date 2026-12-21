// Besetzung Dunkle Akte 02 – Annabelle. Rollen statt echter Personen: die Krankenschwester, das Medium, zwei Geisterjäger.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const SCHWESTER: CharSpec = { ...BASE, coat: '#E8EEF2', trousers: '#C8D0D8', accent: '#7AA0C8', outfit: 'lady', hat: 'pillbox', hatCol: '#FFFFFF',
  hairStyle: 'bun', hairCol: '#8A5A30', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
export const MEDIUM: CharSpec = { ...BASE, coat: '#4A2A5A', trousers: '#2A1A30', accent: '#C8A040', outfit: 'lady', hat: 'turban', hatCol: '#6A3A7A', earrings: true,
  hairStyle: 'curls', hairCol: '#2A1A14', headShape: 'round', bodyShape: 'bell' } as CharSpec;
export const JAEGER: CharSpec = { ...BASE, coat: '#4A4440', trousers: '#2A2826', accent: '#8A8070', outfit: 'suit', tie: '#5A2A1E', mustache: true,
  hairStyle: 'side', hairCol: '#3A3430', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
export const JAEGERIN: CharSpec = { ...BASE, coat: '#5A6A7A', trousers: '#2A2E34', accent: '#D8C8A8', outfit: 'lady', hairStyle: 'swept', hairCol: '#5A3A20',
  headShape: 'egg', bodyShape: 'bell' } as CharSpec;
