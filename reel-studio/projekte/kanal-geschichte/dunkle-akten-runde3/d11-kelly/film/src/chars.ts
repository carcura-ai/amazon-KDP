// Besetzung Dunkle Akte 11 – Kelly, 1955. Eigene, generische Figuren ohne echte Gesichter und ohne Namen.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
const c = (o: object) => ({ ...BASE, ...o }) as CharSpec;
export const MANN = c({ coat: '#B8422E', trousers: '#34507A', accent: '#E8D8B0', outfit: 'worker', hat: 'none', hairStyle: 'slick', hairCol: '#2A1E16', headShape: 'squircle', bodyShape: 'barrel' });
export const MANN2 = c({ coat: '#4A7A4E', trousers: '#4A3E30', accent: '#E8D8B0', outfit: 'worker', hat: 'workcap', hatCol: '#6A5030', hairStyle: 'side', hairCol: '#8A5A2A', headShape: 'round', bodyShape: 'bean' });
export const MUTTER = c({ coat: '#5A7AA8', trousers: '#3A4458', accent: '#F0E8D8', outfit: 'apron', hat: 'none', hairStyle: 'bun', hairCol: '#A8A098', headShape: 'round', bodyShape: 'bell' });
export const FRAU = c({ coat: '#D8A03A', trousers: '#5A3A2A', accent: '#F0E8D8', outfit: 'lady', hat: 'none', hairStyle: 'curls', hairCol: '#6A3A1E', headShape: 'egg', bodyShape: 'bell' });
export const OPA = c({ coat: '#7A6A50', trousers: '#3A342C', accent: '#D8C8A0', outfit: 'worker', hat: 'none', hairStyle: 'side', hairCol: '#C8C0B8', mustache: true, headShape: 'round', bodyShape: 'stout' });
export const KIND = [
  c({ coat: '#D86A4A', trousers: '#3A5078', accent: '#F0E8D8', outfit: 'worker', hat: 'none', hairStyle: 'forelock', hairCol: '#8A5A2A', headShape: 'round', bodyShape: 'bean' }),
  c({ coat: '#6AA8B8', trousers: '#4A5A70', accent: '#F0E8D8', outfit: 'worker', hat: 'none', hairStyle: 'curls', hairCol: '#C89040', headShape: 'round', bodyShape: 'bean' }),
  c({ coat: '#E0C050', trousers: '#5A4A3A', accent: '#F0E8D8', outfit: 'worker', hat: 'none', hairStyle: 'side', hairCol: '#4A2E1A', headShape: 'round', bodyShape: 'bean' }),
];
export const COP = c({ coat: '#3A5488', trousers: '#24324E', accent: '#E8C850', outfit: 'worker', hat: 'peaked', hatCol: '#24324E', hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'squircle', bodyShape: 'barrel' });
export const COP2 = c({ coat: '#8A7A50', trousers: '#5A4E34', accent: '#E8C850', outfit: 'worker', hat: 'peaked', hatCol: '#5A4E34', hairStyle: 'side', hairCol: '#5A3A20', headShape: 'round', bodyShape: 'stout' });
