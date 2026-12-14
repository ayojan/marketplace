import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AppThemeProvider, useThemePreference } from '@/context/ThemeContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoading } = useAuth();
  const { resolvedScheme, colors } = useThemePreference();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  const navTheme =
    resolvedScheme === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            primary: colors.primary,
            border: colors.border,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            primary: colors.primary,
            border: colors.border,
          },
        };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="auth/login"
          options={{
            title: 'Sign In',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="auth/register"
          options={{
            title: 'Create Account',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="vendor/[id]"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="booking/[serviceId]"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="bookings/[id]"
          options={{
            title: 'Booking Details',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            title: 'Notifications',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="customer/dashboard"
          options={{
            title: 'Celebration Passport',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="customer/favorites"
          options={{
            title: 'Saved Partners',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="customer/profile"
          options={{
            title: 'Edit Profile',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="vendor/dashboard"
          options={{
            title: 'Partner Studio',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="vendor/services"
          options={{
            title: 'Manage Services',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="vendor/portfolio"
          options={{
            title: 'Portfolio Gallery',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="vendor/calendar"
          options={{
            title: 'Availability Calendar',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="vendor/settings"
          options={{
            title: 'Business Settings',
            headerBackTitle: 'Back',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
