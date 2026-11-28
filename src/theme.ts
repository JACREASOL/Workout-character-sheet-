import { useColorScheme } from 'react-native';

export interface Palette {
  bg: string;
  card: string;
  cardAlt: string;
  border: string;
  ink: string;
  muted: string;
  accent: string; // gold / oxblood
  accentInk: string; // text on accent
  gold: string;
  danger: string;
  warnBg: string;
  warnInk: string;
  good: string;
  track: string;
}

export const LIGHT: Palette = {
  bg: '#efe2c2',
  card: '#f8eed6',
  cardAlt: '#f1e4c4',
  border: '#8b6b3e',
  ink: '#2b1d10',
  muted: '#6f5a3c',
  accent: '#7a1f1a',
  accentInk: '#fbf3df',
  gold: '#a8801f',
  danger: '#9b2418',
  warnBg: '#f2d3a6',
  warnInk: '#6b3507',
  good: '#3f6b2a',
  track: '#dccaa0',
};

export const DARK: Palette = {
  bg: '#1b120b',
  card: '#2a1d12',
  cardAlt: '#33241a',
  border: '#7c5f2c',
  ink: '#f1e3c2',
  muted: '#bfa77c',
  accent: '#c9a227',
  accentInk: '#1b120b',
  gold: '#e0bb48',
  danger: '#e0705c',
  warnBg: '#4a2c12',
  warnInk: '#f3c27a',
  good: '#9cc77a',
  track: '#3d2c1a',
};

export const FONTS = {
  body: 'EBGaramond_400Regular',
  bodyBold: 'EBGaramond_600SemiBold',
  italic: 'EBGaramond_400Regular_Italic',
  head: 'Cinzel_700Bold',
  headLight: 'Cinzel_400Regular',
};

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? DARK : LIGHT;
}
