import { useThemePreference } from '@/context/ThemeContext';

export function useTheme() {
  return useThemePreference().colors;
}
