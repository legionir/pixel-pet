import type { PetPalette } from './types';

export const INK = '#2A2433';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 179, 199];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

/** Darken/lighten while keeping colors rich and candy-like (negative percent = darker). */
export function shadeHex(hex: string, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const nl = percent < 0 ? l * (1 + percent / 100) : l + (100 - l) * (percent / 100);
  const ns = percent < 0 ? Math.min(100, s * 1.08 + 3) : s;
  const [nr, ng, nb] = hslToRgb(h, ns, nl);
  return rgbToHex(nr, ng, nb);
}

export function shiftHue(hex: string, deg: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [nr, ng, nb] = hslToRgb(h + deg, s, l);
  return rgbToHex(nr, ng, nb);
}

/** Token table. Pet palette tokens (B, D, H, L, A, C) plus fixed accent/material tokens. */
export const FIXED_TOKENS: Record<string, string> = {
  O: INK,
  E: INK,
  W: '#FFFFFF',
  S: '#2E2940',
  G: '#D6DAEA',
  g: '#9EA4C2',
  Y: '#FFD43B',
  y: '#F0A02E',
  R: '#FF5D73',
  r: '#D93D55',
  T: '#63C7FF',
  P: '#B794F6',
  F: '#52C77A',
  N: '#B97C4C',
};

export function buildTokenMap(palette: PetPalette): Record<string, string> {
  return {
    ...FIXED_TOKENS,
    B: palette.body,
    D: shadeHex(palette.body, -18),
    H: shadeHex(palette.body, 38),
    L: palette.belly,
    A: palette.accent,
    C: palette.cheek,
  };
}

export function resolveColor(token: string | null | undefined, map: Record<string, string>): string | null {
  if (!token) return null;
  if (token.startsWith('#')) return token.toUpperCase();
  return map[token] ?? token;
}

export interface ThemeSwatch {
  name: string;
  body: string;
  belly: string;
  accent: string;
  cheek: string;
}

export const PALETTE_THEMES: ThemeSwatch[] = [
  { name: 'Strawberry Milk', body: '#FFB3C7', belly: '#FFF6F0', accent: '#FF5D8F', cheek: '#FF7A9E' },
  { name: 'Cyber Mint', body: '#7CE8C4', belly: '#F2FFF9', accent: '#FF6B9D', cheek: '#FF94B8' },
  { name: 'Sunny Butter', body: '#FFE066', belly: '#FFF6CC', accent: '#FF8A3D', cheek: '#FF9E7D' },
  { name: 'Cloud Nine', body: '#A8D8FF', belly: '#EAF7FF', accent: '#8B7CF6', cheek: '#FF9EBB' },
  { name: 'Grape Soda', body: '#C4B5FD', belly: '#8EF9D2', accent: '#FF6B6B', cheek: '#FF8FA3' },
  { name: 'Peach Fuzz', body: '#FFC59E', belly: '#FFF8EE', accent: '#E8567F', cheek: '#FF8E6E' },
  { name: 'Matcha Mochi', body: '#B8E986', belly: '#F6FFE9', accent: '#FF8FAB', cheek: '#F08CAE' },
  { name: 'Lavender Milk', body: '#D6C7FF', belly: '#F9F4FF', accent: '#6C63FF', cheek: '#FF9EC4' },
  { name: 'Berry Sorbet', body: '#E879A9', belly: '#FFEAF3', accent: '#FFF1D0', cheek: '#FFB3C7' },
  { name: 'Taro Boba', body: '#9C82D4', belly: '#F3EAFF', accent: '#FFD166', cheek: '#FF9BB3' },
  { name: 'Midnight Vapor', body: '#5D6B9E', belly: '#7CF7D4', accent: '#FF7AC6', cheek: '#FF7AC6' },
  { name: 'Choco Milk', body: '#C49A7C', belly: '#FFF3E4', accent: '#6B4C3B', cheek: '#FF9E9E' },
];

export const BRUSH_SWATCHES = [
  '#FFB3C7',
  '#FF6B93',
  '#FF8A3D',
  '#FFD43B',
  '#B8E986',
  '#52C77A',
  '#5EEAD4',
  '#63C7FF',
  '#A8D8FF',
  '#8B7CF6',
  '#C4B5FD',
  '#B97C4C',
  '#C49A7C',
  '#2A2433',
  '#9EA4C2',
  '#FFFFFF',
];
