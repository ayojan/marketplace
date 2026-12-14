import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AyojLogo } from '@/components/AyojLogo';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService, resolveMediaUrl } from '@/services/api';
import type { Vendor } from '@/types/marketplace';

const CITIES = ['All Cities', 'Mumbai', 'Delhi NCR', 'Bengaluru', 'Jaipur', 'Hyderabad', 'Pune'];

const SERVICE_TILES = [
  { label: 'Photo', query: 'Photographers', icon: 'camera-outline' as const, tint: '#F3EADF' },
  { label: 'Venues', query: 'Venues', icon: 'business-outline' as const, tint: '#EFE8E1' },
  { label: 'Planning', query: 'Event Planners', icon: 'sparkles-outline' as const, tint: '#F5ECE2' },
  { label: 'Catering', query: 'Caterers', icon: 'restaurant-outline' as const, tint: '#EAE3DA' },
];

const OCCASIONS = ['Weddings', 'Birthdays', 'Corporate', 'Engagements', 'Sangeet'];

export default function DiscoverScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [favoritedIds, setFavoritedIds] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);

  const loadFeatured = useCallback(async () => {
    try {
      const response = await apiService.vendors.getAll({
        per_page: 10,
        ...(selectedCity !== 'All Cities' ? { location: selectedCity } : {}),
      });
      const payload = response.data;
      const list: Vendor[] = Array.isArray(payload)
        ? payload
        : payload?.vendors ?? payload?.data ?? [];
      setVendors(list);
      setApiOffline(false);
    } catch {
      setApiOffline(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCity]);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  const toggleFavorite = async (vendorId: number) => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    const currentlyFav = !!favoritedIds[vendorId];
    setFavoritedIds((prev) => ({ ...prev, [vendorId]: !currentlyFav }));
    try {
      if (currentlyFav) {
        await apiService.favorites.removeByVendor(vendorId);
      } else {
        await apiService.favorites.add(vendorId);
      }
    } catch {
      setFavoritedIds((prev) => ({ ...prev, [vendorId]: currentlyFav }));
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadFeatured();
            }}
            tintColor={colors.primary}
          />
        }>
        {/* Top Bar: Brand + City Selector */}
        <View style={styles.topBar}>
          <AyojLogo size="md" />

          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={() => setCityModalOpen(true)}
              style={[
                styles.cityTrigger,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
              <Text style={[styles.cityTriggerText, { color: colors.text }]} numberOfLines={1}>
                {selectedCity}
              </Text>
              <Ionicons name="chevron-down" size={13} color={colors.textSecondary} />
            </TouchableOpacity>

            {user && (
              <TouchableOpacity
                onPress={() => router.push('/notifications')}
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="notifications-outline" size={18} color={colors.text} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Editorial Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: '#221F1C' }]}>
          <Text style={styles.heroEyebrow}>DISCOVER · TRUST · CELEBRATE</Text>
          <Text style={[styles.heroTitle, { fontFamily: Fonts?.serif }]}>
            Find the people{'\n'}behind your{' '}
            <Text style={styles.heroItalic}>best moments.</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Discover &amp; book trusted photographers, decorators, caterers, and venues — all in one
            place.
          </Text>
        </View>

        {/* Search + Filter Row */}
        <View style={styles.searchRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/(tabs)/explore')}
            style={[
              styles.searchBar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.searchPlaceholder, { color: colors.textSecondary }]}>
              Try &quot;wedding photographer&quot;
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/explore')}
            style={[styles.filterBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="options-outline" size={20} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>

        {/* Browse by Service */}
        <View style={styles.section}>
          <Text style={[styles.overline, { color: colors.textSecondary }]}>
            BROWSE BY SERVICE
          </Text>
          <View style={styles.tilesRow}>
            {SERVICE_TILES.map((tile) => (
              <TouchableOpacity
                key={tile.label}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/explore',
                    params: { category: tile.query },
                  })
                }
                style={[
                  styles.serviceTile,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <View style={[styles.tileIconWrap, { backgroundColor: colors.backgroundElement }]}>
                  <Ionicons name={tile.icon} size={20} color={colors.primary} />
                </View>
                <Text style={[styles.tileLabel, { color: colors.text }]}>{tile.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Offline Notice */}
        {apiOffline && (
          <View
            style={[
              styles.noticeCard,
              { backgroundColor: colors.backgroundSelected, borderColor: colors.border },
            ]}>
            <Ionicons name="cloud-offline-outline" size={18} color={colors.primary} />
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
              Backend offline — start Rails on port 3001 and pull down to refresh.
            </Text>
          </View>
        )}

        {/* Featured Partners (2-Column Grid) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
              Featured partners
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all →</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
          ) : vendors.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Ionicons name="sparkles-outline" size={26} color={colors.primary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No partners found in {selectedCity}. Try switching cities or pull to refresh.
              </Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {vendors.map((vendor, index) => {
                const numericRating = Number(vendor.average_rating);
                const rating =
                  !Number.isNaN(numericRating) && numericRating > 0
                    ? numericRating.toFixed(1)
                    : 'New';
                const category =
                  vendor.primary_category?.name ||
                  vendor.service_category ||
                  vendor.category ||
                  'Partner';
                const imageUri = resolveMediaUrl(
                  vendor.profile_image_url ||
                    vendor.image ||
                    vendor.cover_image_url ||
                    vendor.avatar_url
                );
                const isFav = !!favoritedIds[vendor.id];

                return (
                  <Pressable
                    key={vendor.id}
                    onPress={() => router.push(`/vendor/${vendor.id}`)}
                    style={[
                      styles.gridCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}>
                    <View style={[styles.gridCover, { backgroundColor: colors.backgroundElement }]}>
                      {imageUri ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.gridImage}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.gridPlaceholder}>
                          <Ionicons name="sparkles-outline" size={26} color={colors.primary} />
                        </View>
                      )}

                      {index === 0 && (
                        <View style={[styles.topBadge, { backgroundColor: colors.primary }]}>
                          <Text style={styles.topBadgeText}>TOP RATED</Text>
                        </View>
                      )}

                      <TouchableOpacity
                        onPress={() => toggleFavorite(vendor.id)}
                        style={[styles.heartBtn, { backgroundColor: colors.surface }]}>
                        <Ionicons
                          name={isFav ? 'heart' : 'heart-outline'}
                          size={15}
                          color={isFav ? colors.destructive : colors.text}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.gridBody}>
                      <View style={styles.gridMetaRow}>
                        <Text
                          style={[styles.gridCategory, { color: colors.textSecondary }]}
                          numberOfLines={1}>
                          {category}
                        </Text>
                        <View style={styles.ratingRow}>
                          <Ionicons name="star" size={11} color={colors.ratingGold} />
                          <Text style={[styles.ratingNum, { color: colors.text }]}>{rating}</Text>
                        </View>
                      </View>
                      <Text style={[styles.gridTitle, { color: colors.text }]} numberOfLines={1}>
                        {vendor.business_name}
                      </Text>
                      <Text
                        style={[styles.gridLocation, { color: colors.textSecondary }]}
                        numberOfLines={1}>
                        {vendor.location || 'India'}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Plan by Occasion */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
            Plan by occasion
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.occasionsRow}>
            {OCCASIONS.map((occasion) => (
              <TouchableOpacity
                key={occasion}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/explore',
                    params: { category: occasion },
                  })
                }
                style={[
                  styles.occasionChip,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <Text style={[styles.occasionText, { color: colors.text }]}>{occasion} ↗</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* City Picker Modal */}
      <Modal
        visible={cityModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCityModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setCityModalOpen(false)}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
              Select City
            </Text>
            {CITIES.map((city) => {
              const active = city === selectedCity;
              return (
                <TouchableOpacity
                  key={city}
                  onPress={() => {
                    setSelectedCity(city);
                    setCityModalOpen(false);
                  }}
                  style={[
                    styles.modalOption,
                    active && { backgroundColor: colors.backgroundElement },
                  ]}>
                  <Text
                    style={[
                      styles.modalOptionText,
                      { color: active ? colors.primary : colors.text },
                    ]}>
                    {city}
                  </Text>
                  {active && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cityTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    maxWidth: 150,
  },
  cityTriggerText: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  heroEyebrow: {
    color: '#F3EADF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: '#FBF8F4',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '400',
  },
  heroItalic: {
    color: '#E7B19B',
    fontStyle: 'italic',
  },
  heroSubtitle: {
    color: '#D8CFC6',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  searchPlaceholder: { fontSize: 14 },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: Spacing.sm },
  overline: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  tilesRow: { flexDirection: 'row', gap: Spacing.sm },
  serviceTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 6,
  },
  tileIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { fontSize: 12, fontWeight: '600' },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  noticeText: { fontSize: 12, flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 22, fontWeight: '400' },
  seeAll: { fontSize: 13, fontWeight: '600' },
  loader: { marginVertical: Spacing.xl },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  gridCard: {
    width: '48.5%',
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 4,
  },
  gridCover: { height: 120, position: 'relative' },
  gridImage: { width: '100%', height: '100%' },
  gridPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  topBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBody: { padding: Spacing.sm, gap: 3 },
  gridMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  gridCategory: { fontSize: 11, flexShrink: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingNum: { fontSize: 11, fontWeight: '700' },
  gridTitle: { fontSize: 14, fontWeight: '700' },
  gridLocation: { fontSize: 11 },
  occasionsRow: { gap: Spacing.sm, paddingVertical: 2 },
  occasionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  occasionText: { fontSize: 13, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalSheet: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  modalTitle: { fontSize: 20, marginBottom: Spacing.sm },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
  },
  modalOptionText: { fontSize: 15, fontWeight: '600' },
});
