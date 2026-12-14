import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ServiceCard } from '@/components/ServiceCard';
import { VendorCard } from '@/components/VendorCard';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { Service, Vendor } from '@/types/marketplace';

type TabMode = 'vendors' | 'services';

export default function ExploreScreen() {
  const colors = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();

  const [mode, setMode] = useState<TabMode>('vendors');
  const [query, setQuery] = useState(params.category ?? '');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.category) {
      setQuery(params.category);
    }
  }, [params.category]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === 'vendors') {
        const res = await apiService.vendors.getAll(
          query.trim() ? { search: query.trim() } : undefined
        );
        const payload = res.data;
        const list: Vendor[] = Array.isArray(payload)
          ? payload
          : payload?.vendors ?? payload?.data ?? [];
        setVendors(list);
      } else {
        const res = query.trim()
          ? await apiService.services.search({ q: query.trim() })
          : await apiService.services.getAll();
        const payload = res.data;
        const list: Service[] = Array.isArray(payload)
          ? payload
          : payload?.services ?? payload?.data ?? [];
        setServices(list);
      }
    } catch (err: any) {
      setError(err?.extractedMessage || 'Could not load results.');
    } finally {
      setLoading(false);
    }
  }, [mode, query]);

  useEffect(() => {
    const timer = setTimeout(fetchResults, 250);
    return () => clearTimeout(timer);
  }, [fetchResults]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Explore</Text>

        {/* Search Input */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name, city, or category"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text }]}
            returnKeyType="search"
            onSubmitEditing={fetchResults}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Mode Switcher */}
        <View style={[styles.segmented, { backgroundColor: colors.backgroundElement }]}>
          {(['vendors', 'services'] as TabMode[]).map((item) => {
            const active = mode === item;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => setMode(item)}
                style={[
                  styles.segmentButton,
                  active && { backgroundColor: colors.surface },
                ]}>
                <Text
                  style={[
                    styles.segmentLabel,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {item === 'vendors' ? 'Partners' : 'Services'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Results */}
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : error ? (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="alert-circle-outline" size={28} color={colors.destructive} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>{error}</Text>
            <TouchableOpacity
              onPress={fetchResults}
              style={[styles.retryButton, { backgroundColor: colors.primary }]}>
              <Text style={[styles.retryText, { color: colors.primaryForeground }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        ) : mode === 'vendors' ? (
          <FlatList
            data={vendors}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <VendorCard
                vendor={item}
                onPress={() => router.push(`/vendor/${item.id}`)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  No partners matched your search.
                </Text>
              </View>
            }
          />
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <ServiceCard
                service={item}
                onPress={
                  item.vendor_id
                    ? () => router.push(`/vendor/${item.vendor_id}`)
                    : undefined
                }
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  No services matched your search.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    height: 46,
    marginBottom: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  loader: {
    marginTop: Spacing.xxl,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    marginTop: Spacing.xs,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyWrap: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
  },
});
