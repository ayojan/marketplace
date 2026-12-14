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
import type { PortfolioItem } from '@/types/marketplace';

export default function VendorPortfolioScreen() {
  const colors = useTheme();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const loadPortfolio = useCallback(async () => {
    try {
      const res = await apiService.portfolioItems.getAll();
      const data = res.data?.portfolio_items ?? res.data ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const handleAdd = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Enter a title for this portfolio project.');
      return;
    }
    try {
      await apiService.portfolioItems.create({
        portfolio_item: { title: title.trim(), description: description.trim() },
      });
      setTitle('');
      setDescription('');
      loadPortfolio();
    } catch (err: any) {
      Alert.alert('Error', err?.extractedMessage || 'Could not add portfolio item.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiService.portfolioItems.delete(id);
      loadPortfolio();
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
        <Text style={[styles.heading, { color: colors.text }]}>New Portfolio Project</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Project title (e.g. Udaipur Palace Wedding)"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Brief description..."
          placeholderTextColor={colors.textSecondary}
          multiline
          style={[
            styles.textarea,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TouchableOpacity
          onPress={handleAdd}
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}>
          <Text style={[styles.primaryText, { color: colors.primaryForeground }]}>
            Add to Portfolio
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Portfolio Items</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : items.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No portfolio items yet.
        </Text>
      ) : (
        items.map((item) => (
          <View
            key={item.id}
            style={[
              styles.rowCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>{item.title}</Text>
              {!!item.description && (
                <Text style={[styles.itemDesc, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              )}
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
  itemDesc: { fontSize: 13, marginTop: 2 },
});
