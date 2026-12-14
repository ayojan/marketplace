import { Ionicons } from '@expo/vector-icons';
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
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { AvailabilitySlot } from '@/types/marketplace';

export default function VendorCalendarScreen() {
  const colors = useTheme();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('21:00');

  const loadSlots = useCallback(async () => {
    try {
      const res = await apiService.availabilitySlots.getAll();
      const data = res.data?.availability_slots ?? res.data ?? [];
      setSlots(Array.isArray(data) ? data : []);
    } catch {
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const handleAddSlot = async () => {
    if (!date.trim()) {
      Alert.alert('Missing date', 'Enter a date in YYYY-MM-DD format.');
      return;
    }
    try {
      await apiService.availabilitySlots.create({
        availability_slot: {
          date: date.trim(),
          start_time: startTime.trim(),
          end_time: endTime.trim(),
          is_available: true,
        },
      });
      setDate('');
      loadSlots();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not add availability slot.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiService.availabilitySlots.delete(id);
      loadSlots();
    } catch {
      // ignore
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <View
        style={[
          styles.formCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.heading, { color: colors.text }]}>Add Availability Slot</Text>
        <TextInput
          value={date}
          onChangeText={setDate}
          placeholder="Date (YYYY-MM-DD)"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <View style={styles.row}>
          <TextInput
            value={startTime}
            onChangeText={setStartTime}
            placeholder="09:00"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              styles.flex,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <TextInput
            value={endTime}
            onChangeText={setEndTime}
            placeholder="21:00"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              styles.flex,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>
        <TouchableOpacity
          onPress={handleAddSlot}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>Save Slot</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Scheduled Slots</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : slots.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No availability slots configured.
        </Text>
      ) : (
        slots.map((slot) => (
          <View
            key={slot.id}
            style={[
              styles.rowCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {slot.date || 'Date'}
              </Text>
              <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                {slot.start_time || '09:00'} – {slot.end_time || '21:00'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(slot.id)}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  formCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, gap: Spacing.sm },
  heading: { fontSize: 17, fontWeight: '700' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  primaryBtn: {
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryText: { fontSize: 15, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: Spacing.xs },
  emptyText: { fontSize: 14 },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  itemTitle: { fontSize: 15, fontWeight: '700' },
  itemMeta: { fontSize: 13, marginTop: 2 },
});
