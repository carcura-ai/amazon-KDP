// Besetzung Dunkle Akte 04 – Djatlow-Pass: nur der Forscher (eine Rolle, keine echte Person). Die Wanderer werden nie gezeigt.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const FORSCHER: CharSpec = { ...BASE, coat: '#C8CCD4', trousers: '#2A2E36', accent: '#4A6A9A', outfit: 'doctor', glasses: true,
  hairStyle: 'swept', hairCol: '#5A4A3A', headShape: 'squircle', bodyShape: 'bean' } as CharSpec;
