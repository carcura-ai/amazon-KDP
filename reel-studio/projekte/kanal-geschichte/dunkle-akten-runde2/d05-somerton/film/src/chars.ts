// Besetzung Dunkle Akte 05 – Somerton Man: nur eine Forscherin im Labor (Rolle). Der Tote wird nie gezeigt.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const FORSCHERIN: CharSpec = { ...BASE, coat: '#E8ECF0', trousers: '#2A2E36', accent: '#4A8A9A', outfit: 'lady', glasses: true,
  hairStyle: 'bun', hairCol: '#3A2A20', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
