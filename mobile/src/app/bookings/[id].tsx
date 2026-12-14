import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import type { Booking, BookingMessage } from '@/types/marketplace';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useTheme();
  const { user } = useAuth();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const [bRes, mRes] = await Promise.all([
        apiService.bookings.getById(id),
        apiService.bookings.messages(id).catch(() => ({ data: [] })),
      ]);
      setBooking(bRes.data?.booking ?? bRes.data);
      const mData = mRes.data?.messages ?? mRes.data ?? [];
      setMessages(Array.isArray(mData) ? mData : []);
    } catch {
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSendMessage = async () => {
    if (!id || !draft.trim()) return;
    setSending(true);
    try {
      await apiService.bookings.sendMessage(id, draft.trim());
      setDraft('');
      await loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleVendorRespond = async (action: 'accept' | 'decline') => {
    if (!id) return;
    try {
      await apiService.bookings.respond(id, { response_action: action });
      await loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not update booking.');
    }
  };

  const handleCancelBooking = async () => {
    if (!id) return;
    try {
      await apiService.bookings.cancel(id);
      await loadData();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not cancel booking.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.emptyText, { color: colors.text }]}>Booking not found.</Text>
      </View>
    );
  }

  const title =
    booking.service_name ||
    booking.service?.title ||
    booking.service?.name ||
    `Booking #${booking.id}`;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <View style={[styles.badge, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>{booking.status}</Text>
            </View>
          </View>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Date: {booking.event_date || booking.booking_date || 'TBD'}
          </Text>
          {!!booking.event_location && (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Location: {booking.event_location}
            </Text>
          )}
          {!!booking.notes && (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Notes: {booking.notes}
            </Text>
          )}

          {user?.role === 'vendor' && booking.status === 'pending' && (
            <View style={styles.vendorActions}>
              <TouchableOpacity
                onPress={() => handleVendorRespond('accept')}
                style={[styles.actionBtn, { backgroundColor: colors.success }]}>
                <Text style={styles.actionBtnText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleVendorRespond('decline')}
                style={[styles.actionBtn, { backgroundColor: colors.destructive }]}>
                <Text style={styles.actionBtnText}>Decline</Text>
              </TouchableOpacity>
            </View>
          )}

          {user?.role === 'customer' &&
            (booking.status === 'pending' || booking.status === 'confirmed') && (
              <TouchableOpacity
                onPress={handleCancelBooking}
                style={[
                  styles.cancelBtn,
                  { borderColor: colors.destructive, backgroundColor: colors.backgroundSelected },
                ]}>
                <Text style={[styles.cancelText, { color: colors.destructive }]}>
                  Cancel Booking
                </Text>
              </TouchableOpacity>
            )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Messages</Text>
        {messages.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No messages yet. Start a conversation below.
          </Text>
        ) : (
          messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.msgBubble,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Text style={[styles.msgSender, { color: colors.primary }]}>
                {msg.sender_name || 'Participant'}
              </Text>
              <Text style={[styles.msgBody, { color: colors.text }]}>
                {msg.content || msg.body || msg.message}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View
        style={[
          styles.composer,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TouchableOpacity
          onPress={handleSendMessage}
          disabled={sending}
          style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="send" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  card: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, gap: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.full },
  badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  meta: { fontSize: 13, lineHeight: 19 },
  vendorActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  cancelBtn: {
    marginTop: Spacing.sm,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelText: { fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: Spacing.sm },
  emptyText: { fontSize: 14 },
  msgBubble: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, gap: 4 },
  msgSender: { fontSize: 12, fontWeight: '700' },
  msgBody: { fontSize: 14, lineHeight: 20 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
