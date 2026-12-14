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
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks/use-theme';
import { apiService } from '@/services/api';
import { tokenStorage } from '@/services/tokenStorage';

export default function CustomerProfileEditScreen() {
  const colors = useTheme();
  const { user, refreshUser } = useAuth();

  const [firstName, setFirstName] = useState(user?.first_name ?? '');
  const [lastName, setLastName] = useState(user?.last_name ?? '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [preferences, setPreferences] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    apiService.customer
      .get()
      .then((res) => {
        const c = res.data?.customer ?? res.data ?? {};
        setFirstName(c.first_name ?? user?.first_name ?? '');
        setLastName(c.last_name ?? user?.last_name ?? '');
        setPhone(c.phone ?? '');
        setLocation(c.location ?? '');
        setBudgetRange(c.budget_range ?? '');
        setCompanyName(c.company_name ?? '');
        setPreferences(typeof c.preferences === 'string' ? c.preferences : '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.first_name, user?.last_name]);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      if (user?.id) {
        const userRes = await apiService.users.update(user.id, {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        });
        if (userRes.data?.user) {
          await tokenStorage.setUser(userRes.data.user);
        }
      }

      if (user?.role === 'customer') {
        await apiService.customer.update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
          location: location.trim(),
          budget_range: budgetRange.trim(),
          company_name: companyName.trim(),
          preferences: preferences.trim(),
        });
      }

      await refreshUser();
      setStatusMsg('Profile updated successfully.');
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err: any) {
      const msg = err?.extractedMessage || 'Could not update profile.';
      setStatusMsg(msg);
      Alert.alert('Error', msg);
    } finally {
      setSaving(false);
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
      {!!statusMsg && (
        <View
          style={[
            styles.banner,
            { backgroundColor: colors.backgroundSelected, borderColor: colors.border },
          ]}>
          <Text style={[styles.bannerText, { color: colors.text }]}>{statusMsg}</Text>
        </View>
      )}

      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={[styles.label, { color: colors.text }]}>First Name</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="First name"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />
        </View>
        <View style={styles.flex}>
          <Text style={[styles.label, { color: colors.text }]}>Last Name</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Last name"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />
        </View>
      </View>

      {user?.role === 'customer' && (
        <>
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

          <Text style={[styles.label, { color: colors.text }]}>Budget Range</Text>
          <TextInput
            value={budgetRange}
            onChangeText={setBudgetRange}
            placeholder="e.g. ₹1,00,000 - ₹3,00,000"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />

          <Text style={[styles.label, { color: colors.text }]}>Company / Family Name</Text>
          <TextInput
            value={companyName}
            onChangeText={setCompanyName}
            placeholder="Optional"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />

          <Text style={[styles.label, { color: colors.text }]}>Event Preferences</Text>
          <TextInput
            value={preferences}
            onChangeText={setPreferences}
            placeholder="Preferred styles, themes, or notes..."
            placeholderTextColor={colors.textSecondary}
            multiline
            style={[
              styles.textarea,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />
        </>
      )}

      <TouchableOpacity
        onPress={handleSave}
        disabled={saving}
        style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
        {saving ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
            Save Profile
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.xxl },
  banner: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, marginBottom: 4 },
  bannerText: { fontSize: 13, fontWeight: '600' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  label: { fontSize: 13, fontWeight: '600', marginTop: 4 },
  input: {
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  textarea: {
    minHeight: 88,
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
});
