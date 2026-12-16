import { AccentId, ThemePresetId } from '../types/planner';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  subtitle: string;
  bgGradient: string;
  orb1: string;
  orb2: string;
  orb3: string;
  cardTint: string;
  sidebarBg: string;
  previewColors: [string, string, string];
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  amethyst: {
    id: 'amethyst',
    name: 'Amethyst Dusk',
    subtitle: 'Project You • Lavender Plum',
    bgGradient: 'linear-gradient(135deg, #2a1e3d 0%, #3d2c56 42%, #1d152b 100%)',
    orb1: 'rgba(186, 148, 255, 0.34)',
    orb2: 'rgba(244, 198, 128, 0.20)',
    orb3: 'rgba(125, 168, 255, 0.22)',
    cardTint: 'rgba(255, 255, 255, 0.08)',
    sidebarBg: 'rgba(28, 20, 44, 0.55)',
    previewColors: ['#3d2c56', '#ba94ff', '#f4c680'],
  },
  sapphire: {
    id: 'sapphire',
    name: 'Midnight Sapphire',
    subtitle: 'Yanny • Deep Indigo',
    bgGradient: 'linear-gradient(135deg, #070d24 0%, #162257 48%, #090e26 100%)',
    orb1: 'rgba(99, 132, 255, 0.35)',
    orb2: 'rgba(167, 139, 250, 0.25)',
    orb3: 'rgba(56, 189, 248, 0.20)',
    cardTint: 'rgba(255, 255, 255, 0.08)',
    sidebarBg: 'rgba(10, 16, 44, 0.62)',
    previewColors: ['#162257', '#6384ff', '#38bdf8'],
  },
  ruby: {
    id: 'ruby',
    name: 'Ruby Velvet',
    subtitle: 'Burgundy • Rose Glass',
    bgGradient: 'linear-gradient(135deg, #2c0b1a 0%, #5b1433 46%, #1f0813 100%)',
    orb1: 'rgba(244, 114, 182, 0.32)',
    orb2: 'rgba(251, 146, 60, 0.18)',
    orb3: 'rgba(192, 132, 252, 0.22)',
    cardTint: 'rgba(255, 255, 255, 0.08)',
    sidebarBg: 'rgba(42, 10, 24, 0.60)',
    previewColors: ['#5b1433', '#f472b6', '#fb923c'],
  },
  espresso: {
    id: 'espresso',
    name: 'Warm Espresso',
    subtitle: 'OnCue • Dark Cocoa',
    bgGradient: 'linear-gradient(135deg, #1b1412 0%, #332520 48%, #140f0d 100%)',
    orb1: 'rgba(217, 164, 120, 0.28)',
    orb2: 'rgba(168, 124, 96, 0.22)',
    orb3: 'rgba(245, 208, 169, 0.14)',
    cardTint: 'rgba(255, 248, 240, 0.07)',
    sidebarBg: 'rgba(28, 20, 17, 0.64)',
    previewColors: ['#332520', '#d9a478', '#f5d0a9'],
  },
  sky: {
    id: 'sky',
    name: 'Twilight Sky',
    subtitle: 'Airy • Slate Blue',
    bgGradient: 'linear-gradient(135deg, #132338 0%, #244062 46%, #0f1b2c 100%)',
    orb1: 'rgba(125, 211, 252, 0.32)',
    orb2: 'rgba(196, 181, 253, 0.22)',
    orb3: 'rgba(110, 231, 183, 0.18)',
    cardTint: 'rgba(255, 255, 255, 0.09)',
    sidebarBg: 'rgba(16, 30, 48, 0.58)',
    previewColors: ['#244062', '#7dd3fc', '#6ee7b7'],
  },
};

export interface AccentPreset {
  id: AccentId;
  name: string;
  primary: string;
  secondary: string;
  glow: string;
}

export const ACCENT_PRESETS: Record<AccentId, AccentPreset> = {
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    primary: '#c4b5fd',
    secondary: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.45)',
  },
  gold: {
    id: 'gold',
    name: 'Champagne',
    primary: '#fde68a',
    secondary: '#f59e0b',
    glow: 'rgba(251, 191, 36, 0.42)',
  },
  rose: {
    id: 'rose',
    name: 'Rose',
    primary: '#fbcfe8',
    secondary: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.45)',
  },
  cyan: {
    id: 'cyan',
    name: 'Ice Cyan',
    primary: '#a5f3fc',
    secondary: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
  },
  emerald: {
    id: 'emerald',
    name: 'Sage Mint',
    primary: '#a7f3d0',
    secondary: '#34d399',
    glow: 'rgba(52, 211, 153, 0.42)',
  },
  coral: {
    id: 'coral',
    name: 'Sunset Coral',
    primary: '#fed7aa',
    secondary: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.45)',
  },
};
