import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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

export default function RegisterScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { register } = useAuth();

  const [role, setRole] = useState<'customer' | 'vendor'>('customer');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (role === 'vendor' && !businessName.trim()) {
      setError('Please enter your business name.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await register({
        email: email.trim(),
        password,
        password_confirmation: password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        role,
        business_name: role === 'vendor' ? businessName.trim() : undefined,
      });
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err?.extractedMessage || err?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <Text style={[styles.heading, { color: colors.text }]}>Join Ayoj</Text>
        <Text style={[styles.subheading, { color: colors.textSecondary }]}>
          Create an account to book creative partners or showcase your services.
        </Text>

        {/* Role Selector */}
        <View style={[styles.segmented, { backgroundColor: colors.backgroundElement }]}>
          {(['customer', 'vendor'] as const).map((item) => {
            const active = role === item;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => setRole(item)}
                style={[styles.segmentBtn, active && { backgroundColor: colors.surface }]}>
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {item === 'customer' ? 'Customer' : 'Creative Partner'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!!error && (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: colors.backgroundSelected, borderColor: colors.destructive },
            ]}>
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          </View>
        )}

        <View style={styles.row}>
          <View style={[styles.field, styles.flex]}>
            <Text style={[styles.label, { color: colors.text }]}>First Name</Text>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Aarav"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />
          </View>
          <View style={[styles.field, styles.flex]}>
            <Text style={[styles.label, { color: colors.text }]}>Last Name</Text>
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Sharma"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />
          </View>
        </View>

        {role === 'vendor' && (
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Business Name</Text>
            <TextInput
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="Studio Lumiere"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />
          </View>
        )}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 characters"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>

        <TouchableOpacity
          onPress={handleRegister}
          disabled={loading}
          style={[styles.button, { backgroundColor: colors.primary }]}>
          {loading ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.primaryForeground }]}>
              Create Account
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.replace('/auth/login')}
          style={styles.switchLink}>
          <Text style={[styles.switchText, { color: colors.textSecondary }]}>
            Already have an account?{' '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
  },
  subheading: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.md,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  errorBox: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  button: {
    height: 50,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  switchText: {
    fontSize: 14,
  },
});
