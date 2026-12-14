import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { type ThemePreference, useThemePreference } from '@/context/ThemeContext';
import { useTheme } from '@/hooks/use-theme';
import { API_BASE_URL } from '@/services/api';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export default function ProfileScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { preference, setPreference } = useThemePreference();

  const fullName =
    user?.full_name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    'Guest User';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>

        {/* User Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={[styles.avatar, { backgroundColor: colors.backgroundElement }]}>
            <Ionicons name="person" size={28} color={colors.primary} />
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{fullName}</Text>
            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
              {user?.email || 'Not signed in'}
            </Text>
            {user?.role && (
              <View style={[styles.roleBadge, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.roleText, { color: colors.primary }]}>{user.role}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Portal Links */}
        {isAuthenticated && (
          <View
            style={[
              styles.infoCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.infoHeading, { color: colors.text }]}>
              {user?.role === 'vendor' ? 'Partner Studio' : 'Celebration Portal'}
            </Text>
            {(user?.role === 'vendor'
              ? [
                  { label: 'Vendor Dashboard', icon: 'stats-chart-outline' as const, route: '/vendor/dashboard' as const },
                  { label: 'Manage Services', icon: 'pricetag-outline' as const, route: '/vendor/services' as const },
                  { label: 'Portfolio Gallery', icon: 'images-outline' as const, route: '/vendor/portfolio' as const },
                  { label: 'Availability Calendar', icon: 'calendar-outline' as const, route: '/vendor/calendar' as const },
                  { label: 'Business Settings', icon: 'settings-outline' as const, route: '/vendor/settings' as const },
                  { label: 'Edit Account Info', icon: 'create-outline' as const, route: '/customer/profile' as const },
                  { label: 'Notifications', icon: 'notifications-outline' as const, route: '/notifications' as const },
                ]
              : [
                  { label: 'Edit Profile & Preferences', icon: 'create-outline' as const, route: '/customer/profile' as const },
                  { label: 'Celebration Passport & Checklist', icon: 'checkmark-done-outline' as const, route: '/customer/dashboard' as const },
                  { label: 'Saved Partners', icon: 'heart-outline' as const, route: '/customer/favorites' as const },
                  { label: 'Notifications', icon: 'notifications-outline' as const, route: '/notifications' as const },
                ]
            ).map((item) => (
              <TouchableOpacity
                key={item.label}
                onPress={() => router.push(item.route)}
                style={styles.menuRow}>
                <View style={styles.menuLeft}>
                  <Ionicons name={item.icon} size={18} color={colors.primary} />
                  <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Auth Actions */}
        {isAuthenticated ? (
          <TouchableOpacity
            onPress={logout}
            style={[
              styles.actionButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Ionicons name="log-out-outline" size={20} color={colors.destructive} />
            <Text style={[styles.actionText, { color: colors.destructive }]}>Sign Out</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.authButtons}>
            <TouchableOpacity
              onPress={() => router.push('/auth/login')}
              style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
              <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/auth/register')}
              style={[
                styles.secondaryButton,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Text style={[styles.secondaryText, { color: colors.text }]}>
                Create Account
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Appearance Toggle */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Text style={[styles.infoHeading, { color: colors.text }]}>Appearance</Text>
          <View style={[styles.themeRow, { backgroundColor: colors.backgroundElement }]}>
            {THEME_OPTIONS.map((option) => {
              const active = preference === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setPreference(option.value)}
                  style={[
                    styles.themeOption,
                    active && { backgroundColor: colors.surface },
                  ]}>
                  <Ionicons
                    name={option.icon}
                    size={16}
                    color={active ? colors.primary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeOptionText,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Environment Diagnostics for Expo Go */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Text style={[styles.infoHeading, { color: colors.text }]}>
            Developer Environment
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Platform</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{Platform.OS}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>API URL</Text>
            <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
              {API_BASE_URL}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 13,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginTop: 2,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  authButtons: {
    gap: Spacing.sm,
  },
  primaryButton: {
    paddingVertical: 14,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '700',
  },
  infoCard: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  infoHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  themeRow: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.md,
    gap: 4,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: Radius.sm,
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
