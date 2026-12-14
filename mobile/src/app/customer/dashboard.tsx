import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { ChecklistItem } from '@/types/marketplace';

export default function CustomerDashboardScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { user } = useAuth();

  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [bookingsCount, setBookingsCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [cRes, bRes, fRes] = await Promise.all([
        apiService.checklists.getAll().catch(() => ({ data: [] })),
        apiService.bookings.getAll().catch(() => ({ data: [] })),
        apiService.favorites.getAll().catch(() => ({ data: [] })),
      ]);
      const cData = cRes.data?.checklist_items ?? cRes.data ?? [];
      const bData = bRes.data?.bookings ?? bRes.data ?? [];
      const fData = fRes.data?.favorites ?? fRes.data?.customer_favorites ?? fRes.data ?? [];

      setChecklist(Array.isArray(cData) ? cData : []);
      setBookingsCount(Array.isArray(bData) ? bData.length : 0);
      setFavoritesCount(Array.isArray(fData) ? fData.length : 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAddTask = async () => {
    if (!newTask.trim()) return;
    try {
      await apiService.checklists.create({ title: newTask.trim() });
      setNewTask('');
      loadDashboard();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not add checklist item.');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await apiService.checklists.toggle(id);
      loadDashboard();
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiService.checklists.delete(id);
      loadDashboard();
    } catch {
      // ignore
    }
  };

  const completedCount = checklist.filter((item) => item.completed).length;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      {/* Passport Card */}
      <View
        style={[
          styles.passportCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>CELEBRATION PASSPORT</Text>
        <Text style={[styles.heading, { color: colors.text }]}>
          {user?.first_name ? `${user.first_name}'s Event Hub` : 'My Celebration Hub'}
        </Text>
        <View style={styles.statsRow}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/bookings')}
            style={[styles.statBox, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{bookingsCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/customer/favorites')}
            style={[styles.statBox, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{favoritesCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Saved</Text>
          </TouchableOpacity>
          <View style={[styles.statBox, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>
              {completedCount}/{checklist.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Tasks Done</Text>
          </View>
        </View>
      </View>

      {/* Checklist */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Planning Checklist</Text>
      <View style={styles.addRow}>
        <TextInput
          value={newTask}
          onChangeText={setNewTask}
          placeholder="Add a celebration task..."
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TouchableOpacity
          onPress={handleAddTask}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={22} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: Spacing.lg }} />
      ) : checklist.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No tasks yet. Add your first planning milestone above!
        </Text>
      ) : (
        checklist.map((item) => (
          <View
            key={item.id}
            style={[
              styles.taskRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <TouchableOpacity onPress={() => handleToggle(item.id)} style={styles.taskLeft}>
              <Ionicons
                name={item.completed ? 'checkbox' : 'square-outline'}
                size={22}
                color={item.completed ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.taskTitle,
                  {
                    color: item.completed ? colors.textSecondary : colors.text,
                    textDecorationLine: item.completed ? 'line-through' : 'none',
                  },
                ]}>
                {item.title}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash-outline" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  passportCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, gap: Spacing.sm },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  heading: { fontSize: 22, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs },
  statBox: { flex: 1, padding: Spacing.md, borderRadius: Radius.md, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: Spacing.sm },
  addRow: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    flex: 1,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  taskLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  taskTitle: { fontSize: 15, flex: 1 },
  emptyText: { fontSize: 14 },
});
