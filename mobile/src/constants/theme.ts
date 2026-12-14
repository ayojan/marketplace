import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#221F1C',
    textSecondary: '#6B6560',
    background: '#FBF8F4',
    surface: '#FFFFFF',
    backgroundElement: '#F3EADF',
    backgroundSelected: '#F5ECE2',
    primary: '#9E5338',
    primaryPressed: '#86442B',
    primaryForeground: '#FFFFFF',
    border: '#E8E2D9',
    destructive: '#BE123C',
    ratingGold: '#D97706',
    success: '#15803D',
    tabBar: '#FFFFFF',
  },
  dark: {
    text: '#FBF8F4',
    textSecondary: '#B5ADA5',
    background: '#181512',
    surface: '#24201C',
    backgroundElement: '#2F2924',
    backgroundSelected: '#3A322B',
    primary: '#C46D4E',
    primaryPressed: '#9E5338',
    primaryForeground: '#FFFFFF',
    border: '#3A322B',
    destructive: '#F43F5E',
    ratingGold: '#F59E0B',
    success: '#22C55E',
    tabBar: '#1F1B17',
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;
