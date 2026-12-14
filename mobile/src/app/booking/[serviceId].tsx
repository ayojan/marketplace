import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import type { Service } from '@/types/marketplace';

const OCCASION_TYPES = ['Wedding', 'Birthday', 'Engagement', 'Corporate', 'Sangeet', 'Other'];

export default function BookingCheckoutScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const colors = useTheme();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [occasionModalOpen, setOccasionModalOpen] = useState(false);

  const [occasionType, setOccasionType] = useState('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('16:00');
  const [eventLocation, setEventLocation] = useState('');
  const [guestCount, setGuestCount] = useState('60');
  const [coverage, setCoverage] = useState('4 hours');
  const [notes, setNotes] = useState('');

  const [submittedBookingId, setSubmittedBookingId] = useState<number | null>(null);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (!serviceId) return;
    apiService.services
      .getById(serviceId)
      .then((res) => {
        setService(res.data?.service ?? res.data);
      })
      .catch(() => setService(null))
      .finally(() => setLoading(false));
  }, [serviceId]);

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (!eventDate.trim() || !eventLocation.trim()) {
      setSubmitError('Please enter both an event date (YYYY-MM-DD) and venue/location.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const numPrice = Number(service?.base_price ?? service?.price ?? 0);
      const timePart = startTime.trim() || '16:00';
      const combinedDateTime = `${eventDate.trim()}T${timePart}:00`;
      const combinedRequirements = [
        `Occasion: ${occasionType}`,
        guestCount ? `Guests: ${guestCount}` : '',
        notes.trim(),
      ]
        .filter(Boolean)
        .join('\n');

      const res = await apiService.bookings.create({
        service_id: Number(serviceId),
        event_date: combinedDateTime,
        event_location: eventLocation.trim(),
        requirements: combinedRequirements || undefined,
        total_amount: numPrice,
        start_time: timePart,
        event_duration: coverage.trim() || '4 hours',
      });

      const createdId = res.data?.booking?.id ?? res.data?.id ?? null;
      setSubmittedBookingId(createdId);
      setIsSent(true);
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;
      const errMsg = Array.isArray(apiErrors)
        ? apiErrors.join(', ')
        : err?.extractedMessage || 'Could not create booking.';
      setSubmitError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const priceValue = Number(service?.base_price ?? service?.price ?? 0);
  const formattedPrice = `₹${priceValue.toLocaleString('en-IN')}`;
  const thumbUrl = service?.primary_image_url || service?.images?.[0]?.url;

  /* 05 · Request Sent Confirmation View */
  if (isSent) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
            style={[
              styles.circleBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="arrow-back" size={18} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topBarTitle, { color: colors.text }]}>Booking request</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView contentContainerStyle={styles.sentContent}>
          {/* Dark Confirmation Hero */}
          <View style={[styles.sentHero, { backgroundColor: '#221F1C' }]}>
            <View style={[styles.checkCircle, { backgroundColor: colors.primary }]}>
              <Ionicons name="checkmark" size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.sentEyebrow}>AWAITING PARTNER RESPONSE</Text>
            <Text style={[styles.sentTitle, { fontFamily: Fonts?.serif }]}>Request sent</Text>
            <Text style={styles.sentSub}>
              {service?.vendor_name || 'The partner'} will review your details and let you know if
              they&apos;re available.
            </Text>
          </View>

          {/* Your Request Card */}
          <Text style={[styles.yourReqHeading, { color: colors.text, fontFamily: Fonts?.serif }]}>
            Your request
          </Text>
          <View
            style={[
              styles.reqCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.reqTop}>
              <View style={[styles.reqThumb, { backgroundColor: colors.backgroundElement }]}>
                {thumbUrl ? (
                  <Image source={{ uri: thumbUrl }} style={styles.thumbImg} contentFit="cover" />
                ) : (
                  <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.reqVendor, { color: colors.text }]}>
                  {service?.vendor_name || service?.title || service?.name}
                </Text>
                <Text style={[styles.reqSub, { color: colors.textSecondary }]}>
                  {service?.title || service?.name} · {coverage}
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.reqLine}>
              <Ionicons name="sparkles-outline" size={15} color={colors.textSecondary} />
              <Text style={[styles.reqLineText, { color: colors.text }]}>
                {occasionType}
                {guestCount ? ` · ${guestCount} guests` : ''}
              </Text>
            </View>
            <View style={styles.reqLine}>
              <Ionicons name="calendar-outline" size={15} color={colors.textSecondary} />
              <Text style={[styles.reqLineText, { color: colors.text }]}>
                {eventDate} · {startTime}
              </Text>
            </View>
            <View style={styles.reqLine}>
              <Ionicons name="location-outline" size={15} color={colors.textSecondary} />
              <Text style={[styles.reqLineText, { color: colors.text }]}>{eventLocation}</Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
                Estimated total
              </Text>
              <Text style={[styles.totalValue, { color: colors.text }]}>{formattedPrice}</Text>
            </View>
          </View>

          <View
            style={[
              styles.infoBanner,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <Text style={[styles.infoBannerText, { color: colors.textSecondary }]}>
              Your booking isn&apos;t confirmed yet. You haven&apos;t been charged.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              submittedBookingId
                ? router.replace(`/bookings/${submittedBookingId}`)
                : router.replace('/(tabs)/bookings')
            }
            style={[styles.primaryFullBtn, { backgroundColor: '#221F1C' }]}>
            <Text style={styles.primaryFullBtnText}>View my bookings →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
            style={styles.keepExploringBtn}>
            <Text style={[styles.keepExploringText, { color: colors.text }]}>Keep exploring</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  /* 04 · Book Your Occasion Form View */
  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[
            styles.circleBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Ionicons name="arrow-back" size={18} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topBarTitle, { color: colors.text }]}>Booking request</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled">
          <Text style={[styles.eyebrow, { color: colors.textSecondary }]}>
            {(service?.vendor_name || 'AYOJ PARTNER').toUpperCase()}
          </Text>
          <Text style={[styles.pageTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
            Book your occasion
          </Text>
          <Text style={[styles.pageSub, { color: colors.textSecondary }]}>
            Share your event details so the partner can confirm availability.
          </Text>

          {/* Package Card */}
          {service && (
            <View
              style={[
                styles.packageCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <View style={[styles.pkgThumb, { backgroundColor: colors.backgroundElement }]}>
                {thumbUrl ? (
                  <Image source={{ uri: thumbUrl }} style={styles.thumbImg} contentFit="cover" />
                ) : (
                  <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.pkgTitle, { color: colors.text }]} numberOfLines={1}>
                  {service.title || service.name}
                </Text>
                <Text style={[styles.pkgSub, { color: colors.textSecondary }]}>
                  {coverage} package
                </Text>
              </View>
              <Text style={[styles.pkgPrice, { color: colors.text }]}>{formattedPrice}</Text>
            </View>
          )}

          <Text style={[styles.sectionHeading, { color: colors.text, fontFamily: Fonts?.serif }]}>
            Occasion details
          </Text>

          {!!submitError && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: colors.backgroundSelected, borderColor: colors.destructive },
              ]}>
              <Text style={[styles.errorText, { color: colors.destructive }]}>{submitError}</Text>
            </View>
          )}

          <Text style={[styles.fieldLabel, { color: colors.text }]}>Occasion type</Text>
          <TouchableOpacity
            onPress={() => setOccasionModalOpen(true)}
            style={[
              styles.iconInput,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="sparkles-outline" size={16} color={colors.primary} />
            <Text style={[styles.inputValueText, { color: colors.text, flex: 1 }]}>
              {occasionType}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.twoCol}>
            <View style={styles.flex}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Date</Text>
              <View
                style={[
                  styles.iconInput,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                <TextInput
                  value={eventDate}
                  onChangeText={setEventDate}
                  placeholder="2026-12-24"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.innerInput, { color: colors.text }]}
                />
              </View>
            </View>
            <View style={styles.flex}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Start time</Text>
              <View
                style={[
                  styles.iconInput,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="16:00"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.innerInput, { color: colors.text }]}
                />
              </View>
            </View>
          </View>

          <Text style={[styles.fieldLabel, { color: colors.text }]}>Venue or location</Text>
          <View
            style={[
              styles.iconInput,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <TextInput
              value={eventLocation}
              onChangeText={setEventLocation}
              placeholder="City or venue name"
              placeholderTextColor={colors.textSecondary}
              style={[styles.innerInput, { color: colors.text }]}
            />
          </View>

          <View style={styles.twoCol}>
            <View style={styles.flex}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Guest count</Text>
              <View
                style={[
                  styles.iconInput,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
                <TextInput
                  value={guestCount}
                  onChangeText={setGuestCount}
                  keyboardType="numeric"
                  placeholder="60"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.innerInput, { color: colors.text }]}
                />
              </View>
            </View>
            <View style={styles.flex}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Coverage</Text>
              <View
                style={[
                  styles.iconInput,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Ionicons name="hourglass-outline" size={16} color={colors.textSecondary} />
                <TextInput
                  value={coverage}
                  onChangeText={setCoverage}
                  placeholder="4 hours"
                  placeholderTextColor={colors.textSecondary}
                  style={[styles.innerInput, { color: colors.text }]}
                />
              </View>
            </View>
          </View>

          <Text style={[styles.fieldLabel, { color: colors.text }]}>
            Notes for the partner (optional)
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Share your vision, themes, or setup preferences..."
            placeholderTextColor={colors.textSecondary}
            multiline
            style={[
              styles.textarea,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />
        </ScrollView>

        {/* Sticky Bottom Submit Bar */}
        <View style={[styles.bottomBar, { backgroundColor: '#221F1C' }]}>
          <View style={styles.bottomTotalRow}>
            <Text style={styles.bottomTotalLabel}>Estimated total</Text>
            <Text style={styles.bottomTotalPrice}>{formattedPrice}</Text>
          </View>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}>
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>Send booking request →</Text>
            )}
          </TouchableOpacity>
          <Text style={styles.noChargeNote}>No payment is required to send a request.</Text>
        </View>
      </KeyboardAvoidingView>

      {/* Occasion Picker Modal */}
      <Modal
        visible={occasionModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setOccasionModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOccasionModalOpen(false)}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: Fonts?.serif }]}>
              Select Occasion
            </Text>
            {OCCASION_TYPES.map((type) => {
              const active = type === occasionType;
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => {
                    setOccasionType(type);
                    setOccasionModalOpen(false);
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
                    {type}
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
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: { fontSize: 15, fontWeight: '700' },
  formContent: { padding: Spacing.lg, paddingBottom: 155, gap: Spacing.sm },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  pageTitle: { fontSize: 28, lineHeight: 34 },
  pageSub: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginVertical: 4,
  },
  pkgThumb: {
    width: 48,
    height: 48,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: { width: '100%', height: '100%' },
  pkgTitle: { fontSize: 14, fontWeight: '700' },
  pkgSub: { fontSize: 12, marginTop: 2 },
  pkgPrice: { fontSize: 16, fontWeight: '700' },
  sectionHeading: { fontSize: 21, marginTop: Spacing.sm },
  errorBox: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1 },
  errorText: { fontSize: 13, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  twoCol: { flexDirection: 'row', gap: Spacing.sm },
  iconInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  inputValueText: { fontSize: 14, fontWeight: '500' },
  innerInput: { flex: 1, fontSize: 14 },
  textarea: {
    minHeight: 84,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 22,
    gap: 10,
  },
  bottomTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomTotalLabel: { color: '#D8CFC6', fontSize: 13 },
  bottomTotalPrice: { color: '#FFFFFF', fontSize: 19, fontWeight: '700' },
  submitBtn: {
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  noChargeNote: { color: '#B5ADA5', fontSize: 11, textAlign: 'center' },
  sentContent: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  sentHero: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  checkCircle: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  sentEyebrow: { color: '#F3EADF', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  sentTitle: { color: '#FFFFFF', fontSize: 30 },
  sentSub: { color: '#D8CFC6', fontSize: 13, textAlign: 'center', lineHeight: 19 },
  yourReqHeading: { fontSize: 22, marginTop: 4 },
  reqCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg, gap: Spacing.sm },
  reqTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  reqThumb: {
    width: 46,
    height: 46,
    borderRadius: Radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reqVendor: { fontSize: 15, fontWeight: '700' },
  reqSub: { fontSize: 12, marginTop: 2 },
  divider: { height: 1, marginVertical: 4 },
  reqLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  reqLineText: { fontSize: 13 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 13 },
  totalValue: { fontSize: 17, fontWeight: '700' },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  infoBannerText: { fontSize: 12, flex: 1, lineHeight: 17 },
  primaryFullBtn: {
    height: 50,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryFullBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  keepExploringBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  keepExploringText: { fontSize: 14, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalSheet: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg, gap: 4 },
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
