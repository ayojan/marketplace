import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface AyojLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function AyojLogo({ size = 'md', showTagline = false }: AyojLogoProps) {
  const colors = useTheme();
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const fontSize = size === 'sm' ? 20 : size === 'lg' ? 26 : 22;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Image
          source={require('@/assets/images/ayoj-icon.png')}
          style={[styles.icon, { width: iconSize, height: iconSize }]}
          contentFit="contain"
        />
        <Text
          style={[
            styles.wordmark,
            { color: colors.text, fontFamily: Fonts?.serif, fontSize },
          ]}>
          Ayoj
        </Text>
      </View>
      {showTagline && (
        <Text style={[styles.tagline, { color: colors.primary }]}>
          DISCOVER · TRUST · CELEBRATE
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    borderRadius: Radius.sm,
  },
  wordmark: {
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  tagline: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 2,
  },
});
