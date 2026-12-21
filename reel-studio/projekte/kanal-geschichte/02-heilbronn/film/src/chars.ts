// Besetzung Akte 02 – Heilbronn 2009. Das Phantom selbst ist keine Figur, nur eine Silhouette auf Papier (world.tsx).
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
// der Ermittler: grauer Anzug, gelockerte rote Krawatte, Seitenscheitel, Dreitagebart-Ton im Gesicht
export const ERMITTLER: CharSpec = { ...BASE, coat: '#4E4A48', trousers: '#2A2A2E', accent: '#7A7470', outfit: 'suit', tie: '#9A2A2A',
  hairStyle: 'side', hairCol: '#3A2E26', headShape: 'squircle', headTilt: 0.03, bodyShape: 'bean' } as CharSpec;
// die Laborantin: weißer Kittel, Dutt, Brille
export const LABORANTIN: CharSpec = { ...BASE, coat: '#E6EAEE', trousers: '#3A4250', accent: '#9AB0C8', outfit: 'doctor', hairStyle: 'bun', hairCol: '#6A4A30',
  glasses: true, headShape: 'egg', headTilt: -0.04, bodyShape: 'bell' } as CharSpec;
