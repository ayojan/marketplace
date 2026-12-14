import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { Booking } from '@/types/marketplace';

export default function BookingsScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadBookings = useCallback(async () => {
    if (!isAuthenticated) {
      setBookings([]);
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.bookings.getAll();
      const payload = res.data;
      const list: Booking[] = Array.isArray(payload)
        ? payload
        : payload?.bookings ?? payload?.data ?? [];
      setBookings(list);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  if (!isAuthenticated) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.centered}>
          <View style={[styles.iconCircle, { backgroundColor: colors.backgroundElement }]}>
            <Ionicons name="calendar-outline" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Track your celebration bookings
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Sign in to view upcoming events, vendor confirmations, and messages.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/auth/login')}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
            <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
              Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Bookings</Text>

        {loading && !refreshing ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={bookings}
            keyExtractor={(item) => String(item.id)}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadBookings();
                }}
                tintColor={colors.primary}
              />
            }
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const title =
                item.service_name ||
                item.service?.title ||
                item.service?.name ||
                `Booking #${item.id}`;
              const vendorName = item.vendor_name || item.vendor?.business_name;
              const eventDate = item.event_date || item.booking_date || 'Date TBD';

              return (
                <TouchableOpacity
                  onPress={() => router.push(`/bookings/${item.id}`)}
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                      {title}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: colors.backgroundElement },
                      ]}>
                      <Text style={[styles.statusText, { color: colors.primary }]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>
                  {!!vendorName && (
                    <Text style={[styles.cardMeta, { color: colors.textSecondary }]}>
                      Partner: {vendorName}
                    </Text>
                  )}
                  <Text style={[styles.cardMeta, { color: colors.textSecondary }]}>
                    Date: {eventDate}
                  </Text>
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  No bookings yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                  Explore partners and request a booking for your next event.
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/explore')}
                  style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
                  <Text
                    style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
                    Explore Partners
                  </Text>
                </TouchableOpacity>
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: Radius.full,
    marginTop: Spacing.xs,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  loader: {
    marginTop: Spacing.xxl,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardMeta: {
    fontSize: 13,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
