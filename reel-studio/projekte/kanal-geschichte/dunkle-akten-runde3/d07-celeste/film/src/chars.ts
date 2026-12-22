// Besetzung Dunkle Akte 03 – Teufelsspuren von Devon, 1855. Rollen: Bauer, Bäuerin, Junge, ein Forscher.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const BAUER: CharSpec = { ...BASE, coat: '#5A4632', trousers: '#3A3228', accent: '#8A2A1E', outfit: 'worker', hat: 'workcap', hatCol: '#3A3430', scarf: '#8A2A1E',
  beard: '#6A4A30', beardStyle: 'full', hairStyle: 'curls', hairCol: '#6A4A30', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
export const BAEUERIN: CharSpec = { ...BASE, coat: '#4A5A6A', trousers: '#2A2E34', accent: '#E8E0D0', outfit: 'lady', hat: 'bonnet', hatCol: '#E8E0D0',
  hairStyle: 'bun', hairCol: '#5A3A20', headShape: 'egg', bodyShape: 'bell' } as CharSpec;
export const JUNGE: CharSpec = { ...BASE, coat: '#7A5A3A', trousers: '#3A3430', accent: '#C8B890', outfit: 'worker', hat: 'cap', hatCol: '#4A4038', scarf: '#3A5A7A',
  hairStyle: 'forelock', hairCol: '#8A6A3A', headShape: 'round', bodyShape: 'bean' } as CharSpec;
export const FORSCHER: CharSpec = { ...BASE, coat: '#2E2A30', trousers: '#2A2626', accent: '#C8B88A', outfit: 'gent', glasses: true, mustache: true,
  hairStyle: 'side', hairCol: '#8A8A8A', headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
