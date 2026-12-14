import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { InAppNotification } from '@/types/marketplace';

export default function NotificationsScreen() {
  const colors = useTheme();
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await apiService.notifications.getAll();
      const data = res.data?.notifications ?? res.data ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkAll = async () => {
    try {
      await apiService.notifications.markAllRead();
      await load();
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {items.length > 0 && (
        <TouchableOpacity onPress={handleMarkAll} style={styles.markAllBtn}>
          <Text style={[styles.markAllText, { color: colors.primary }]}>Mark all as read</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isRead = Boolean(item.read || item.read_at);
          return (
            <TouchableOpacity
              onPress={async () => {
                if (!isRead) {
                  await apiService.notifications.markAsRead(item.id).catch(() => {});
                  load();
                }
              }}
              style={[
                styles.card,
                {
                  backgroundColor: isRead ? colors.surface : colors.backgroundSelected,
                  borderColor: colors.border,
                },
              ]}>
              <Ionicons
                name={isRead ? 'notifications-outline' : 'notifications'}
                size={20}
                color={colors.primary}
              />
              <View style={styles.body}>
                {!!item.title && (
                  <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                )}
                <Text style={[styles.message, { color: colors.textSecondary }]}>
                  {item.message || item.body}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={32} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              You're all caught up!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  markAllBtn: { alignSelf: 'flex-end', marginBottom: Spacing.sm },
  markAllText: { fontSize: 13, fontWeight: '700' },
  list: { gap: Spacing.sm, paddingBottom: Spacing.xxl },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 14, fontWeight: '700' },
  message: { fontSize: 13, lineHeight: 18 },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.sm },
  emptyText: { fontSize: 14 },
});
