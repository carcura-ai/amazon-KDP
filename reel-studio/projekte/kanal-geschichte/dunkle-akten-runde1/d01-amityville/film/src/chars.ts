// Besetzung Dunkle Akte 01 – Amityville. Keine echten Gesichter: Rollen statt Personen (Familie, spätere Besitzer, Anwalt).
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
// die Familie 1975: Vater mit Vollbart und Strickjacke, Mutter im Mantel, ein Kind
export const VATER: CharSpec = { ...BASE, coat: '#6A4A32', trousers: '#2E3440', accent: '#A07A50', outfit: 'worker', beard: '#3A2A1E', beardStyle: 'full',
  hairStyle: 'curls', hairCol: '#3A2A1E', headShape: 'round', bodyShape: 'barrel' } as CharSpec;
export const MUTTER: CharSpec = { ...BASE, coat: '#7A3A3A', trousers: '#2A2228', accent: '#C08A70', outfit: 'lady', hairStyle: 'side', hairCol: '#5A3A24',
  headShape: 'egg', headTilt: -0.03, bodyShape: 'bell' } as CharSpec;
export const KIND: CharSpec = { ...BASE, coat: '#3A6A8A', trousers: '#2A3040', accent: '#E0C060', outfit: 'sport', hairStyle: 'forelock', hairCol: '#6A4A2A',
  headShape: 'round', bodyShape: 'bean' } as CharSpec;
// die späteren Besitzer: ein älteres Paar im Sommer
export const NACHBAR: CharSpec = { ...BASE, coat: '#4A7A9A', trousers: '#8A7A5A', accent: '#E8E0C8', outfit: 'gent', hairStyle: 'swept', hairCol: '#C8C8C8', glasses: true,
  headShape: 'squircle', bodyShape: 'stout' } as CharSpec;
export const NACHBARIN: CharSpec = { ...BASE, coat: '#D88A6A', trousers: '#4A4A50', accent: '#F4E8D0', outfit: 'lady', hairStyle: 'curls', hairCol: '#D0D0D4',
  headShape: 'round', bodyShape: 'bell' } as CharSpec;
// der Anwalt: Nadelstreifen-Grau, breite Krawatte (70er), Schnurrbart, zurückgekämmtes Haar
export const ANWALT: CharSpec = { ...BASE, coat: '#3A3A44', trousers: '#24242A', accent: '#8A8A96', outfit: 'suit', tie: '#8A5A1E', mustache: true,
  hairStyle: 'slick', hairCol: '#1E1A18', headShape: 'squircle', headTilt: 0.04, bodyShape: 'bean' } as CharSpec;
