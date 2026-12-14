import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';

interface AnalyticsSummary {
  total_bookings?: number;
  pending_bookings?: number;
  total_revenue?: number;
  average_rating?: number;
}

const WORKSPACE_LINKS = [
  { label: 'Manage Services & Packages', icon: 'pricetag-outline' as const, route: '/vendor/services' as const },
  { label: 'Portfolio Gallery', icon: 'images-outline' as const, route: '/vendor/portfolio' as const },
  { label: 'Availability Calendar', icon: 'calendar-outline' as const, route: '/vendor/calendar' as const },
  { label: 'Booking Requests', icon: 'briefcase-outline' as const, route: '/(tabs)/bookings' as const },
  { label: 'Business Settings', icon: 'settings-outline' as const, route: '/vendor/settings' as const },
];

export default function VendorDashboardScreen() {
  const colors = useTheme();
  const router = useRouter();
  const [stats, setStats] = useState<AnalyticsSummary>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService.analytics
      .dashboard()
      .then((res) => {
        setStats(res.data?.analytics ?? res.data ?? {});
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>PARTNER STUDIO</Text>
        <Text style={[styles.heading, { color: colors.text }]}>Business Overview</Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: Spacing.md }} />
        ) : (
          <View style={styles.grid}>
            <View style={[styles.metricBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>
                {stats.total_bookings ?? 0}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total Bookings</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>
                {stats.pending_bookings ?? 0}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Pending</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>
                ₹{Number(stats.total_revenue ?? 0).toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Revenue</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>
                {stats.average_rating ?? '—'}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Avg Rating</Text>
            </View>
          </View>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Workspace Tools</Text>
      {WORKSPACE_LINKS.map((item) => (
        <TouchableOpacity
          key={item.label}
          onPress={() => router.push(item.route)}
          style={[
            styles.linkRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.linkLeft}>
            <Ionicons name={item.icon} size={20} color={colors.primary} />
            <Text style={[styles.linkLabel, { color: colors.text }]}>{item.label}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  heroCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, gap: Spacing.sm },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  heading: { fontSize: 22, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xs },
  metricBox: {
    width: '48%',
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  metricVal: { fontSize: 20, fontWeight: '700' },
  metricLabel: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: Spacing.xs },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  linkLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  linkLabel: { fontSize: 15, fontWeight: '600' },
});
