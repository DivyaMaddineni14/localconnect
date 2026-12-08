import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { FeaturedProviderCard } from '@/features/customer/FeaturedProviderCard';
import { HomeCategoryCard } from '@/features/customer/HomeCategoryCard';
import { featuredProviders, getDemoCategories } from '@/features/customer/home-catalog';
import { useHomeCatalog } from '@/features/customer/use-home-catalog';
import { colors, radius, spacing } from '@/theme';

export default function CustomerSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ query?: string }>();
  const { width } = useWindowDimensions();
  const { categories, usingDemoCatalog } = useHomeCatalog();
  const [query, setQuery] = useState(params.query ?? '');
  const cardWidth = (width - spacing.lg * 2 - spacing.md * 2) / 3;
  const normalizedQuery = query.trim().toLowerCase();
  const matchingCategories = useMemo(
    () => categories.filter((category) => `${category.name} ${category.description} ${category.services.join(' ')} ${category.searchTerms.join(' ')}`.toLowerCase().includes(normalizedQuery)),
    [categories, normalizedQuery],
  );
  const matchingProviders = useMemo(
    () => featuredProviders.filter((provider) => `${provider.name} ${provider.category}`.toLowerCase().includes(normalizedQuery)),
    [normalizedQuery],
  );

  useEffect(() => {
    if (typeof params.query === 'string') setQuery(params.query);
  }, [params.query]);

  function openCategory(category: (typeof categories)[number]) {
    router.push({
      pathname: '/(protected)/customer-services/service-details',
      params: {
        id: category.id,
        categoryId: category.id,
        name: category.name,
        serviceName: category.services.find((service) => service.toLowerCase().includes(normalizedQuery)) ?? category.name,
        description: category.description,
        startingPrice: String(category.startingPrice),
        rating: String(category.rating),
        reviews: String(category.reviews),
        tint: category.tint,
        imageUrl: category.imageUrl ?? '',
      },
    });
  }

  return (
    <Screen title="Search" subtitle="Find services, categories and local providers.">
      <View style={styles.search}>
        <Ionicons name="search" size={19} color={colors.inactive} />
        <TextInput
          accessibilityLabel="Search services, categories and providers"
          placeholder="Search for services..."
          placeholderTextColor={colors.inactive}
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={19} color={colors.inactive} />
          </Pressable>
        ) : null}
      </View>

      {usingDemoCatalog ? (
        <View style={styles.notice}>
          <Ionicons name="information-circle-outline" size={17} color="#A55B21" />
          <Text style={styles.noticeText}>Using sample services until the live catalog is connected.</Text>
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Services</Text>
        <Text style={styles.resultCount}>{matchingCategories.length}</Text>
      </View>
      <View style={styles.grid}>
        {matchingCategories.map((category) => (
          <HomeCategoryCard
            key={category.id}
            category={category}
            width={cardWidth}
            onPress={() => openCategory(category)}
          />
        ))}
      </View>
      {!matchingCategories.length ? <Text style={styles.empty}>No services found. Try another search.</Text> : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Providers</Text>
        <Text style={styles.resultCount}>{matchingProviders.length}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.providerList}>
        {matchingProviders.map((provider) => {
          const category = categories.find((item) => item.id === provider.categoryId)
            ?? getDemoCategories().find((item) => item.id === provider.categoryId);
          return (
            <FeaturedProviderCard
              key={provider.id}
              provider={provider}
              onBook={() => category && openCategory(category)}
            />
          );
        })}
      </ScrollView>
      {!matchingProviders.length ? <Text style={styles.empty}>No providers found for this search.</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, backgroundColor: '#F7F8F9', borderWidth: 1, borderColor: '#EEF0F2', borderRadius: radius.md },
  input: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: spacing.md },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: '#FFF8F0', borderRadius: radius.md, padding: spacing.sm },
  noticeText: { flex: 1, color: '#80562E', fontSize: 11 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  resultCount: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  providerList: { gap: spacing.md, paddingVertical: 3, paddingRight: spacing.sm },
  empty: { color: colors.textMuted, fontSize: 13, paddingVertical: spacing.sm },
});