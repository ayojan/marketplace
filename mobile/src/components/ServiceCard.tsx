import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Service } from '@/types/marketplace';

interface ServiceCardProps {
  service: Service;
  onPress?: () => void;
}

export function ServiceCard({ service, onPress }: ServiceCardProps) {
  const colors = useTheme();
  const title = service.title || service.name || 'Celebration Service';
  const priceValue = service.base_price ?? service.price;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed && onPress ? 0.9 : 1,
        },
      ]}>
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: colors.backgroundElement }]}>
          <Ionicons name="pricetag-outline" size={18} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {!!service.vendor_name && (
            <Text style={[styles.vendor, { color: colors.textSecondary }]} numberOfLines={1}>
              by {service.vendor_name}
            </Text>
          )}
        </View>
        {priceValue !== undefined && priceValue !== null && (
          <View style={[styles.pricePill, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.priceText, { color: colors.primary }]}>
              ₹{Number(priceValue).toLocaleString('en-IN')}
            </Text>
          </View>
        )}
      </View>

      {!!service.description && (
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {service.description}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  vendor: {
    fontSize: 12,
    marginTop: 2,
  },
  pricePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
});
