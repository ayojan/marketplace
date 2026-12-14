import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform, useColorScheme as useSystemColorScheme } from 'react-native';

import { Colors, type ThemeColors } from '@/constants/theme';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedScheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'ayoj_theme_preference';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedScheme: ResolvedScheme;
  colors: ThemeColors;
  setPreference: (pref: ThemePreference) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

async function loadThemePreference(): Promise<ThemePreference | null> {
  try {
    const raw =
      Platform.OS === 'web'
        ? typeof localStorage !== 'undefined'
          ? localStorage.getItem(THEME_STORAGE_KEY)
          : null
        : await SecureStore.getItemAsync(THEME_STORAGE_KEY);

    if (raw === 'system' || raw === 'light' || raw === 'dark') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveThemePreference(pref: ThemePreference): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
      return;
    }
    await SecureStore.setItemAsync(THEME_STORAGE_KEY, pref);
  } catch {
    // Ignore storage errors
  }
}

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    loadThemePreference().then((saved) => {
      if (saved) {
        setPreferenceState(saved);
      }
    });
  }, []);

  const setPreference = useCallback(async (pref: ThemePreference) => {
    setPreferenceState(pref);
    await saveThemePreference(pref);
  }, []);

  const resolvedScheme: ResolvedScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  return (
    <ThemeContext.Provider
      value={{
        preference,
        resolvedScheme,
        colors: Colors[resolvedScheme],
        setPreference,
      }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemePreference() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemePreference must be used within AppThemeProvider');
  }
  return ctx;
}
