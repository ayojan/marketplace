import React, { useEffect, useState } from 'react';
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

export default function VendorSettingsScreen() {
  const colors = useTheme();
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiService.profiles
      .me()
      .then((res) => {
        const p = res.data?.vendor ?? res.data?.profile ?? res.data ?? {};
        setBusinessName(p.business_name ?? '');
        setLocation(p.location ?? '');
        setDescription(p.description ?? '');
        setPhone(p.phone ?? '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiService.profiles.updateMe({
        vendor: {
          business_name: businessName.trim(),
          location: location.trim(),
          description: description.trim(),
          phone: phone.trim(),
        },
      });
      Alert.alert('Saved', 'Your business profile has been updated.');
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestVerification = async () => {
    try {
      await apiService.profiles.requestVerification();
      Alert.alert('Requested', 'Verification request submitted for review.');
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not request verification.');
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
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <Text style={[styles.label, { color: colors.text }]}>Business Name</Text>
      <TextInput
        value={businessName}
        onChangeText={setBusinessName}
        placeholder="Studio Lumiere"
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>City / Location</Text>
      <TextInput
        value={location}
        onChangeText={setLocation}
        placeholder="Mumbai"
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>Phone</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        placeholder="+91 98765 43210"
        placeholderTextColor={colors.textSecondary}
        keyboardType="phone-pad"
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
        ]}
      />

      <Text style={[styles.label, { color: colors.text }]}>About Your Business</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Tell clients about your style and experience..."
        placeholderTextColor={colors.textSecondary}
        multiline
        style={[
          styles.textarea,
          { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
        ]}
      />

      <TouchableOpacity
        onPress={handleSave}
        disabled={saving}
        style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
        {saving ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
            Save Changes
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleRequestVerification}
        style={[
          styles.secondaryBtn,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Text style={[styles.secondaryText, { color: colors.primary }]}>
          Request Partner Verification
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.xxl },
  label: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  input: {
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  textarea: {
    minHeight: 100,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  primaryBtn: {
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
  },
  primaryText: { fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
  },
  secondaryText: { fontSize: 15, fontWeight: '700' },
});
