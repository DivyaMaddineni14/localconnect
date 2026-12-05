import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { categories, locations } from '@/features/customer-services/catalog';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { colors, radius, spacing } from '@/theme';

type Category = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  tint: string;
  desc: string;
};

const CATEGORIES: Category[] = [
  { label: 'Plumbing', icon: 'water', tint: '#0ea5e9', desc: 'Leaks & fittings' },
  { label: 'Electrical', icon: 'flash', tint: '#f59e0b', desc: 'Wiring & repairs' },
  { label: 'Cleaning', icon: 'sparkles', tint: '#8b5cf6', desc: 'Home & office' },
  { label: 'Repairs', icon: 'construct', tint: '#64748b', desc: 'Doors & windows' },
  { label: 'Painting', icon: 'color-palette', tint: '#ec4899', desc: 'Interior & exterior' },
  { label: 'Carpentry', icon: 'hammer', tint: '#b45309', desc: 'Furniture & woodwork' },
  { label: 'Gardening', icon: 'leaf', tint: '#22c55e', desc: 'Lawn & plants' },
  { label: 'Beauty & Salon', icon: 'cut', tint: '#d946ef', desc: 'At-home care' },
  { label: 'Appliances', icon: 'tv', tint: '#3b82f6', desc: 'Install & repair' },
  { label: 'Pest Control', icon: 'bug', tint: '#84cc16', desc: 'Safe treatments' },
  { label: 'Tutoring', icon: 'school', tint: '#6366f1', desc: 'Learn a skill' },
  { label: 'Fitness', icon: 'barbell', tint: '#ef4444', desc: 'Personal training' },
];

type Provider = {
  name: string;
  category: string;
  distance: string;
  from: number;
  rating: number;
  tint: string;
};

const PROVIDERS: Provider[] = [
  {
    name: 'Bright Electrical',
    category: 'Electrician',
    distance: '1.2 km',
    from: 299,
    rating: 4.9,
    tint: '#dbeafe',
  },
  {
    name: 'CoolCare Services',
    category: 'AC repair',
    distance: '2.4 km',
    from: 499,
    rating: 4.8,
    tint: '#dcfce7',
  },
  {
    name: 'Spark Plumbing',
    category: 'Plumbing',
    distance: '3.1 km',
    from: 199,
    rating: 4.7,
    tint: '#ffedd5',
  },
];

export default function CustomerHomeScreen() {
  const router = useRouter();
  const location = locations[0];
  const { width } = useWindowDimensions();
  const cardWidth = (width - spacing.lg * 2 - spacing.md) / 2;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <Screen
      title="Find local services"
      subtitle="Welcome back — book trusted providers near you."
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.inactive} />
        <TextInput
          placeholder="Search services…"
          placeholderTextColor={colors.inactive}
          style={styles.searchInput}
          accessibilityLabel="Search services"
          returnKeyType="search"
          onSubmitEditing={({ nativeEvent }) => {
            const query = nativeEvent.text.trim();
            if (query) router.push({ pathname: '/customer-services/providers', params: { query, location } });
          }}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>Popular categories</Text>
        <Text style={styles.sectionCount}>{CATEGORIES.length} categories</Text>
      </View>

      <View style={styles.grid}>
        {CATEGORIES.map((category) => {
          const categoryId = categories.find(item => item.name === category.label)?.id;
          return (
            <Pressable
              key={category.label}
              accessibilityRole="button"
              disabled={!categoryId}
              style={{ width: cardWidth }}
              onPress={() => {
                if (categoryId) router.push({ pathname: '/customer-services/category', params: { categoryId, location } });
              }}
            >
              <Card style={styles.categoryCard}>
                <View style={[styles.categoryIcon, { backgroundColor: `${category.tint}1F` }]}>
                  <Ionicons name={category.icon} size={20} color={category.tint} />
                </View>
                <View style={styles.categoryText}>
                  <Text style={styles.categoryLabel} numberOfLines={1}>{category.label}</Text>
                  <Text style={styles.categoryDesc} numberOfLines={1}>{category.desc}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.blockTitle}>Recommended near you</Text>

      {PROVIDERS.map((provider) => (
        <Pressable
          key={provider.name}
          accessibilityRole="button"
          onPress={() => router.push({
            pathname: '/customer-services/providers',
            params: { query: provider.name, location },
          })}
        >
          <Card style={styles.providerCard}>
            <View style={[styles.providerThumb, { backgroundColor: provider.tint }]} />
            <View style={styles.providerBody}>
              <View style={styles.providerTop}>
                <Text style={styles.providerName} numberOfLines={1}>{provider.name}</Text>
                <View style={styles.rating}>
                  <Text style={styles.ratingValue}>{provider.rating.toFixed(1)}</Text>
                  <Ionicons name="star" size={11} color={colors.warning} />
                </View>
              </View>
              <Text style={styles.providerMeta} numberOfLines={1}>
                {provider.category} • {provider.distance}
              </Text>
              <Text style={styles.providerPrice}>From ₹{provider.from}</Text>
            </View>
          </Card>
        </Pressable>
      ))}

      <Text style={styles.blockTitle}>Quick tip</Text>
      <View style={styles.tipBox}>
        <Text style={styles.tipText}>
          Compare verified providers and reviews{'\n'}before confirming your booking.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  searchInput: { flex: 1, paddingVertical: spacing.md, fontSize: 15, color: colors.text },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionCount: { fontSize: 12, fontWeight: '600', color: colors.inactive },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: { flex: 1, gap: 2 },
  categoryLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  categoryDesc: { fontSize: 12, color: colors.textMuted },
  blockTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.2,
    marginTop: spacing.md,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  providerThumb: {
    width: 58,
    height: 58,
    borderRadius: radius.md,
  },
  providerBody: { flex: 1, gap: spacing.xs },
  providerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  providerName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingValue: { fontSize: 12, fontWeight: '700', color: colors.warning },
  providerMeta: { fontSize: 12, color: colors.textMuted },
  providerPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand,
    marginTop: spacing.xs / 2,
  },
  tipBox: {
    backgroundColor: '#eff6ff',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  tipText: { fontSize: 13, lineHeight: 20, color: colors.textMuted },
});

