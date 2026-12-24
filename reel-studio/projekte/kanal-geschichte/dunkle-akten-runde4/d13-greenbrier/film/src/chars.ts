// Besetzung Dunkle Akte 13 – West Virginia, 1897. Eigene, generische Figuren ohne echte Gesichter und ohne Namen.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
const c = (o: object) => ({ ...BASE, ...o }) as CharSpec;
export const MUTTER = c({ coat: '#5A4A78', trousers: '#2E2840', accent: '#E8E0D0', outfit: 'lady', hat: 'none', hairStyle: 'bun', hairCol: '#A8A098', headShape: 'round', bodyShape: 'bell' });
export const EHEMANN = c({ coat: '#A03828', trousers: '#2E2A28', accent: '#D8C8A0', outfit: 'worker', hat: 'none', hairStyle: 'slick', hairCol: '#1E1612', mustache: true, headShape: 'squircle', bodyShape: 'barrel' });
export const ARZT = c({ coat: '#3A5A6A', trousers: '#26303A', accent: '#E8D8B0', outfit: 'gent', hat: 'bowler', hatCol: '#26303A', hairStyle: 'side', hairCol: '#8A8078', specs: true, headShape: 'egg', bodyShape: 'bean' });
export const ANWALT = c({ coat: '#4A3A2A', trousers: '#2A221A', accent: '#C89A40', outfit: 'gent', hat: 'none', hairStyle: 'side', hairCol: '#5A3A20', mustache: true, headShape: 'squircle', bodyShape: 'stout' });
export const HELFER = c({ coat: '#C8803A', trousers: '#4A3E30', accent: '#E8D8B0', outfit: 'worker', hat: 'workcap', hatCol: '#5A4630', hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'round', bodyShape: 'stout' });
export const HELFER2 = c({ coat: '#5A7A5A', trousers: '#3A342C', accent: '#E8D8B0', outfit: 'worker', hat: 'fedora', hatCol: '#4A3A2A', hairStyle: 'curls', hairCol: '#8A5A2A', headShape: 'egg', bodyShape: 'bean' });
