// Besetzung Dunkle Akte 07 – Mary Celeste, 1872. Rollen: die Seeleute der Dei Gratia (Finder) und die Besatzung der
// Mary Celeste in der Vermutungs-Szene. Keine echten Gesichter, keine Namen; eigene, generische Figuren.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
// Finder
export const MAAT: CharSpec = { ...BASE, coat: '#2E3A52', trousers: '#2A2A30', accent: '#C8B890', outfit: 'oilskin', hat: 'souwester', hatCol: '#C8A040',
  beard: '#5A4030', beardStyle: 'full', hairStyle: 'curls', hairCol: '#5A4030', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
export const SEEMANN: CharSpec = { ...BASE, coat: '#5A3A2A', trousers: '#2E3440', accent: '#E8E0D0', outfit: 'worker', hat: 'beanie', hatCol: '#8A2A1E', scarf: '#3A4A6A',
  hairStyle: 'forelock', hairCol: '#8A6A3A', headShape: 'squircle', bodyShape: 'bean' } as CharSpec;
// Besatzung der Mary Celeste (nur in der Vermutung)
export const KAPITAEN: CharSpec = { ...BASE, coat: '#1E2436', trousers: '#1E2230', accent: '#C8A848', outfit: 'frock', hat: 'peaked', hatCol: '#1A1E2A',
  beard: '#3A2A1E', beardStyle: 'chin', hairStyle: 'side', hairCol: '#3A2A1E', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
export const FRAU: CharSpec = { ...BASE, coat: '#5A3A4A', trousers: '#2A2228', accent: '#E8E0D0', outfit: 'lady', hat: 'bonnet', hatCol: '#E8E0D0',
  hairStyle: 'bun', hairCol: '#5A3A20', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
export const MATROSE: CharSpec = { ...BASE, coat: '#3A4A5A', trousers: '#2A2E34', accent: '#E8E0D0', outfit: 'worker', hat: 'cap', hatCol: '#2A2E3A',
  hairStyle: 'forelock', hairCol: '#4A3A2A', headShape: 'round', bodyShape: 'bean' } as CharSpec;
