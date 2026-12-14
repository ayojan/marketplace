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
import type { Service } from '@/types/marketplace';

export default function VendorServicesScreen() {
  const colors = useTheme();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  const loadServices = useCallback(async () => {
    try {
      const res = await apiService.services.getAll({ mine: 1 });
      const data = res.data?.services ?? res.data ?? [];
      setServices(Array.isArray(data) ? data : []);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleCreate = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Missing fields', 'Enter both a package title and price.');
      return;
    }
    try {
      await apiService.services.create({
        service: {
          title: title.trim(),
          name: title.trim(),
          base_price: Number(price),
          price: Number(price),
          description: description.trim(),
        },
      });
      setTitle('');
      setPrice('');
      setDescription('');
      loadServices();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not create service.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiService.services.delete(id);
      loadServices();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not delete service.');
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
        <Text style={[styles.heading, { color: colors.text }]}>Add New Package</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Package title (e.g. Full-Day Wedding Film)"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="Price (INR)"
          placeholderTextColor={colors.textSecondary}
          keyboardType="numeric"
          style={[
            styles.input,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What's included..."
          placeholderTextColor={colors.textSecondary}
          multiline
          style={[
            styles.textarea,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TouchableOpacity
          onPress={handleCreate}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
            Create Package
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Packages</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : services.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No packages created yet.
        </Text>
      ) : (
        services.map((item) => (
          <View
            key={item.id}
            style={[
              styles.rowCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>
                {item.title || item.name}
              </Text>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>
                ₹{Number(item.base_price ?? item.price ?? 0).toLocaleString('en-IN')}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  formCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, gap: Spacing.sm },
  heading: { fontSize: 17, fontWeight: '700' },
  input: {
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
  },
  textarea: {
    minHeight: 72,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    fontSize: 14,
    textAlignVertical: 'top',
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
  itemPrice: { fontSize: 13, fontWeight: '600', marginTop: 2 },
});
