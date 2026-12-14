import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ServiceCard } from '@/components/ServiceCard';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService, resolveMediaUrl } from '@/services/api';
import type { PortfolioItem, Review, Service, Vendor } from '@/types/marketplace';

type SectionTab = 'portfolio' | 'services' | 'reviews';

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useTheme();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<SectionTab>('portfolio');
  const [reviewFilter, setReviewFilter] = useState<'recent' | 'highest'>('recent');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadVendor() {
      try {
        const [vendorRes, servicesRes, portfolioRes, reviewsRes] = await Promise.all([
          apiService.vendors.getById(id),
          apiService.vendors.getServices(id).catch(() => ({ data: [] })),
          apiService.vendors.getPortfolio(id).catch(() => ({ data: [] })),
          apiService.vendors.getReviews(id).catch(() => ({ data: [] })),
        ]);

        if (!active) return;
        setVendor(vendorRes.data?.vendor ?? vendorRes.data);

        const sData = servicesRes.data?.services ?? servicesRes.data ?? [];
        const pData =
          portfolioRes.data?.portfolio_items ??
          portfolioRes.data?.portfolio ??
          portfolioRes.data ??
          [];
        const rData = reviewsRes.data?.reviews ?? reviewsRes.data ?? [];

        setServices(Array.isArray(sData) ? sData : []);
        setPortfolio(Array.isArray(pData) ? pData : []);
        setReviews(Array.isArray(rData) ? rData : []);

        if (isAuthenticated) {
          apiService.favorites
            .check(Number(id))
            .then((fRes) => {
              if (active) setIsFavorite(Boolean(fRes.data?.is_favorite ?? fRes.data?.favorited));
            })
            .catch(() => {});
        }
      } catch {
        if (active) setVendor(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadVendor();
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    const vendorId = Number(id);
    try {
      if (isFavorite) {
        await apiService.favorites.removeByVendor(vendorId);
        setIsFavorite(false);
      } else {
        await apiService.favorites.add(vendorId);
        setIsFavorite(true);
      }
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not update favorites.');
    }
  };

  const handleShare = async () => {
    if (!vendor) return;
    try {
      await Share.share({
        message: `Check out ${vendor.business_name} on Ayoj Marketplace!`,
      });
    } catch {
      // ignore
    }
  };

  const handleBookService = (serviceId?: number) => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    const targetId = serviceId ?? services[0]?.id;
    if (!targetId) {
      Alert.alert('No packages', 'This partner has not listed bookable packages yet.');
      return;
    }
    router.push(`/booking/${targetId}`);
  };

  const startingPrice = useMemo(() => {
    const prices = services
      .map((s) => Number(s.base_price ?? s.price))
      .filter((n) => !Number.isNaN(n) && n > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  }, [services]);

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (reviewFilter === 'highest') {
      return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }
    return copy;
  }, [reviews, reviewFilter]);

  const ratingBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
      counts[star] = (counts[star] ?? 0) + 1;
    });
    const total = reviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      ratio: counts[star] / total,
    }));
  }, [reviews]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!vendor) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.text }]}>Partner not found</Text>
      </View>
    );
  }

  const numericRating = Number(vendor.average_rating);
  const avgRating =
    !Number.isNaN(numericRating) && numericRating > 0 ? numericRating.toFixed(1) : 'New';
  const reviewCount = vendor.reviews_count ?? vendor.total_reviews ?? reviews.length;
  const isVerified = Boolean(vendor.verified ?? vendor.is_verified);
  const heroImage = resolveMediaUrl(
    vendor.profile_image_url ||
      vendor.image ||
      vendor.cover_image_url ||
      vendor.avatar_url ||
      portfolio[0]?.primary_image_url ||
      portfolio[0]?.cover_image_url ||
      portfolio[0]?.images?.[0]?.url
  );
  const totalPhotos = portfolio.reduce(
    (sum, item) => sum + (item.images?.length || (item.primary_image_url ? 1 : 0)),
    0
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Custom Top Bar (02 / 03) */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[
            styles.circleBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Ionicons name="arrow-back" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topBarTitle, { color: colors.text }]}>
          {activeTab === 'reviews' ? 'Partner reviews' : 'Partner profile'}
        </Text>
        <View style={styles.topRight}>
          <TouchableOpacity
            onPress={toggleFavorite}
            style={[
              styles.circleBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={18}
              color={isFavorite ? colors.destructive : colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleShare}
            style={[
              styles.circleBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="share-outline" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab !== 'reviews' ? (
          <>
            {/* Hero Image */}
            <View style={[styles.heroImageWrap, { backgroundColor: colors.backgroundElement }]}>
              {heroImage ? (
                <Image source={{ uri: heroImage }} style={styles.heroImage} contentFit="cover" />
              ) : (
                <View style={styles.heroPlaceholder}>
                  <Ionicons name="sparkles-outline" size={38} color={colors.primary} />
                </View>
              )}
              {totalPhotos > 0 && (
                <View style={styles.photoCountBadge}>
                  <Ionicons name="images-outline" size={12} color="#221F1C" />
                  <Text style={styles.photoCountText}>1 / {totalPhotos}</Text>
                </View>
              )}
            </View>

            {/* Category + Verified Pill */}
            <View style={styles.badgeRow}>
              <Text style={[styles.categoryEyebrow, { color: colors.textSecondary }]}>
                {(
                  vendor.primary_category?.name ||
                  vendor.service_category ||
                  vendor.category ||
                  'CREATIVE PARTNER'
                ).toUpperCase()}
              </Text>
              {isVerified && (
                <View style={[styles.verifiedPill, { backgroundColor: colors.backgroundElement }]}>
                  <Ionicons name="checkmark" size={12} color={colors.primary} />
                  <Text style={[styles.verifiedText, { color: colors.primary }]}>
                    Verified partner
                  </Text>
                </View>
              )}
            </View>

            {/* Business Name & Meta */}
            <Text style={[styles.vendorName, { color: colors.text, fontFamily: Fonts?.serif }]}>
              {vendor.business_name}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {vendor.location || 'India'} ·
              </Text>
              <Ionicons name="star" size={14} color={colors.ratingGold} />
              <Text style={[styles.metaBold, { color: colors.text }]}>
                {avgRating} ({reviewCount} reviews)
              </Text>
            </View>
            {!!vendor.description && (
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {vendor.description}
              </Text>
            )}
          </>
        ) : (
          /* 03 · Reviews Header & Rating Summary Card */
          <View style={styles.reviewsHero}>
            <Text style={[styles.categoryEyebrow, { color: colors.textSecondary }]}>
              {vendor.business_name.toUpperCase()}
            </Text>
            <Text style={[styles.vendorName, { color: colors.text, fontFamily: Fonts?.serif }]}>
              Client reviews
            </Text>

            <View style={[styles.ratingCard, { backgroundColor: '#221F1C' }]}>
              <View style={styles.ratingLeft}>
                <Text style={[styles.bigScore, { fontFamily: Fonts?.serif }]}>{avgRating}</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons key={s} name="star" size={13} color={colors.ratingGold} />
                  ))}
                </View>
                <Text style={styles.reviewCountLabel}>{reviewCount} reviews</Text>
              </View>

              <View style={styles.barsCol}>
                {ratingBreakdown.map((item) => (
                  <View key={item.star} style={styles.barRow}>
                    <Text style={styles.barLabel}>{item.star}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.max(item.ratio * 100, item.ratio > 0 ? 8 : 0)}%`,
                            backgroundColor: colors.primary,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Underline Tabs */}
        <View style={[styles.tabsBar, { borderBottomColor: colors.border }]}>
          {(['portfolio', 'services', 'reviews'] as SectionTab[]).map((tab) => {
            const active = activeTab === tab;
            const label =
              tab === 'portfolio'
                ? 'Portfolio'
                : tab === 'services'
                  ? `Packages (${services.length})`
                  : `Reviews (${reviewCount})`;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabItem,
                  active && { borderBottomColor: colors.text, borderBottomWidth: 2 },
                ]}>
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? colors.text : colors.textSecondary },
                  ]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Content */}
        {activeTab === 'portfolio' && (
          <View style={styles.tabBody}>
            <View style={styles.selectedHeader}>
              <Text
                style={[styles.selectedTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
                Selected work
              </Text>
              <Text style={[styles.photoTotal, { color: colors.textSecondary }]}>
                {portfolio.length} items
              </Text>
            </View>
            {portfolio.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No portfolio items uploaded yet.
              </Text>
            ) : (
              <View style={styles.portfolioGrid}>
                {portfolio.map((item) => {
                  const img = resolveMediaUrl(
                    item.primary_image_url || item.cover_image_url || item.images?.[0]?.url
                  );
                  return (
                    <View key={item.id} style={styles.portfolioTile}>
                      <View
                        style={[
                          styles.portfolioImgBox,
                          { backgroundColor: colors.backgroundElement },
                        ]}>
                        {img ? (
                          <Image
                            source={{ uri: img }}
                            style={styles.portfolioImage}
                            contentFit="cover"
                          />
                        ) : (
                          <Ionicons name="image-outline" size={26} color={colors.primary} />
                        )}
                      </View>
                      <Text style={[styles.portfolioTitle, { color: colors.text }]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {!!item.category && (
                        <Text
                          style={[styles.portfolioSub, { color: colors.textSecondary }]}
                          numberOfLines={1}>
                          {item.category}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {activeTab === 'services' && (
          <View style={styles.tabBody}>
            {services.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No packages listed yet.
              </Text>
            ) : (
              services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onPress={() => handleBookService(service.id)}
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'reviews' && (
          <View style={styles.tabBody}>
            <View style={styles.filterRow}>
              {(['recent', 'highest'] as const).map((f) => {
                const active = reviewFilter === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setReviewFilter(f)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.filterText,
                        { color: active ? colors.primaryForeground : colors.text },
                      ]}>
                      {f === 'recent' ? 'Most recent' : 'Highest rated'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {sortedReviews.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No reviews yet.
              </Text>
            ) : (
              sortedReviews.map((rev) => (
                <View
                  key={rev.id}
                  style={[
                    styles.reviewCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}>
                  <View style={styles.reviewHeader}>
                    <Text style={[styles.reviewerName, { color: colors.text }]}>
                      {rev.reviewer_name || rev.user_name || 'Verified Client'}
                    </Text>
                    {!!rev.created_at && (
                      <Text style={[styles.reviewDate, { color: colors.textSecondary }]}>
                        {rev.created_at.slice(0, 10)}
                      </Text>
                    )}
                  </View>
                  <View style={styles.starsRow}>
                    {Array.from({ length: Math.round(rev.rating || 5) }).map((_, i) => (
                      <Ionicons key={i} name="star" size={12} color={colors.ratingGold} />
                    ))}
                  </View>
                  {!!rev.comment && (
                    <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>
                      {rev.comment}
                    </Text>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Sticky Bottom CTA Bar */}
      <View style={[styles.bottomBar, { backgroundColor: '#221F1C' }]}>
        <View>
          <Text style={styles.bottomLabel}>PACKAGES FROM</Text>
          <Text style={styles.bottomPrice}>
            {startingPrice ? `₹${startingPrice.toLocaleString('en-IN')}` : 'On request'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => handleBookService()}
          style={[styles.bookCta, { backgroundColor: colors.primary }]}>
          <Text style={styles.bookCtaText}>Request to book →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  topRight: { flexDirection: 'row', gap: 8 },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: { fontSize: 15, fontWeight: '700' },
  scrollContent: { paddingHorizontal: Spacing.lg, paddingBottom: 110, gap: Spacing.md },
  heroImageWrap: {
    height: 230,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoCountBadge: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  photoCountText: { fontSize: 11, fontWeight: '700', color: '#221F1C' },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1 },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  verifiedText: { fontSize: 11, fontWeight: '700' },
  vendorName: { fontSize: 28, fontWeight: '400', lineHeight: 34 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 13 },
  metaBold: { fontSize: 13, fontWeight: '700' },
  description: { fontSize: 14, lineHeight: 20 },
  reviewsHero: { gap: Spacing.sm },
  ratingCard: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginTop: 4,
  },
  ratingLeft: { alignItems: 'flex-start', gap: 4 },
  bigScore: { color: '#FBF8F4', fontSize: 40, lineHeight: 44 },
  starsRow: { flexDirection: 'row', gap: 2 },
  reviewCountLabel: { color: '#D8CFC6', fontSize: 12 },
  barsCol: { flex: 1, gap: 5 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { color: '#D8CFC6', fontSize: 11, width: 10 },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: Radius.full },
  tabsBar: { flexDirection: 'row', borderBottomWidth: 1, marginTop: Spacing.xs },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabText: { fontSize: 13, fontWeight: '700' },
  tabBody: { gap: Spacing.md, paddingTop: 4 },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  selectedTitle: { fontSize: 21 },
  photoTotal: { fontSize: 12 },
  portfolioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  portfolioTile: { width: '48.5%', gap: 4, marginBottom: Spacing.sm },
  portfolioImgBox: {
    height: 128,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portfolioImage: { width: '100%', height: '100%' },
  portfolioTitle: { fontSize: 13, fontWeight: '700' },
  portfolioSub: { fontSize: 11 },
  filterRow: { flexDirection: 'row', gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: '700' },
  reviewCard: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, gap: 6 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewerName: { fontSize: 14, fontWeight: '700' },
  reviewDate: { fontSize: 12 },
  reviewComment: { fontSize: 13, lineHeight: 19 },
  emptyText: { fontSize: 14 },
  errorTitle: { fontSize: 16, fontWeight: '700' },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingBottom: 24,
  },
  bottomLabel: { color: '#D8CFC6', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  bottomPrice: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  bookCta: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: 14,
    borderRadius: Radius.md,
  },
  bookCtaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
