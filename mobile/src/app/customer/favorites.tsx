import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { VendorCard } from '@/components/VendorCard';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { FavoriteItem, Vendor } from '@/types/marketplace';

export default function FavoritesScreen() {
  const colors = useTheme();
  const router = useRouter();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    try {
      const res = await apiService.favorites.getAll();
      const raw: (FavoriteItem | Vendor)[] =
        res.data?.favorites ?? res.data?.customer_favorites ?? res.data ?? [];
      const extracted = (Array.isArray(raw) ? raw : [])
        .map((entry) => ('vendor' in entry && entry.vendor ? entry.vendor : (entry as Vendor)))
        .filter((v) => v && v.id);
      setVendors(extracted);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={vendors}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View>
            <VendorCard vendor={item} onPress={() => router.push(`/vendor/${item.id}`)} />
            <TouchableOpacity
              onPress={async () => {
                await apiService.favorites.removeByVendor(item.id).catch(() => {});
                loadFavorites();
              }}
              style={styles.removeBtn}>
              <Ionicons name="heart-dislike-outline" size={16} color={colors.destructive} />
              <Text style={[styles.removeText, { color: colors.destructive }]}>
                Remove from Saved
              </Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={32} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No saved partners yet. Tap the heart icon on any partner profile!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: -6,
    marginBottom: Spacing.md,
  },
  removeText: { fontSize: 12, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl, paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
