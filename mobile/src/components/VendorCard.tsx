import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { resolveMediaUrl } from '@/services/api';
import type { Vendor } from '@/types/marketplace';

interface VendorCardProps {
  vendor: Vendor;
  onPress: () => void;
}

export function VendorCard({ vendor, onPress }: VendorCardProps) {
  const colors = useTheme();
  const category =
    vendor.primary_category?.name ||
    vendor.service_category ||
    vendor.category ||
    'Event Partner';
  const numericRating = Number(vendor.average_rating);
  const rating =
    !Number.isNaN(numericRating) && numericRating > 0 ? numericRating.toFixed(1) : 'New';
  const imageUri = resolveMediaUrl(
    vendor.profile_image_url || vendor.image || vendor.cover_image_url || vendor.avatar_url
  );
  const isVerified = Boolean(vendor.verified ?? vendor.is_verified);
  const reviewTotal = vendor.reviews_count ?? vendor.total_reviews ?? 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View style={[styles.cover, { backgroundColor: colors.backgroundElement }]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.coverImage} contentFit="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="sparkles-outline" size={32} color={colors.primary} />
          </View>
        )}
        <View style={[styles.categoryBadge, { backgroundColor: colors.surface }]}>
          <Text style={[styles.categoryText, { color: colors.primary }]} numberOfLines={1}>
            {category}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {vendor.business_name}
          </Text>
          {isVerified && (
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
          )}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
              {vendor.location || 'India'}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="star" size={14} color={colors.ratingGold} />
            <Text style={[styles.ratingText, { color: colors.text }]}>{rating}</Text>
            {reviewTotal > 0 && (
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                ({reviewTotal})
              </Text>
            )}
          </View>
        </View>

        {!!vendor.description && (
          <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
            {vendor.description}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  cover: {
    height: 148,
    width: '100%',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  body: {
    padding: Spacing.lg,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    flexShrink: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  metaText: {
    fontSize: 13,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
