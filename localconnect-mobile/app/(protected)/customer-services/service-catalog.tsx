import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { getDemoCategories, type ServiceCategory } from '@/features/customer/home-catalog';
import { useHomeCatalog } from '@/features/customer/use-home-catalog';
import {
  categories as catalogCategories,
  findCatalogService,
  getHomeCategoryIdForLegacy,
  getLegacyCategoryIds,
  offerings,
} from '@/features/customer-services/catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { matchesCity, useServiceCity } from '@/features/customer-services/LocationPicker';
import { colors, radius, spacing } from '@/theme';

export default function ServiceCatalogScreen() {
  const router = useRouter();
  const location = useServiceCity('Kurnool');
  const { categories, loading, usingDemoCatalog, error, retry } = useHomeCatalog();
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const visibleCategories = useMemo(
    () => categories
      .map((category) => {
        const canonicalHomeCategory = getDemoCategories().some((demoCategory) => demoCategory.id === category.id);
        const legacyIds = getLegacyCategoryIds(category.id, category.name);
        const localServices = catalogCategories
          .filter((catalogCategory) => canonicalHomeCategory
            ? getHomeCategoryIdForLegacy(catalogCategory.id) === category.id
            : legacyIds.includes(catalogCategory.id))
          .flatMap((catalogCategory) => catalogCategory.jobs);
        const services = [...new Map(
          [...category.services, ...localServices]
            .map((service) => [service.trim().toLowerCase(), service] as const),
        ).values()];
        return {
          ...category,
          services: services.filter((service) =>
            !normalizedQuery
            || `${category.name} ${category.description} ${service} ${category.searchTerms.join(' ')}`
              .toLowerCase()
              .includes(normalizedQuery),
          ),
        };
      })
      .filter((category) => category.services.length > 0),
    [categories, normalizedQuery],
  );

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(protected)/customer/home');
  }

  function openService(category: ServiceCategory, serviceName: string) {
    const service = findCatalogService(category.id, serviceName, category.name);
    if (serviceName.toLowerCase().includes('deep cleaning')) {
      router.push({
        pathname: '/(protected)/customer-services/deep-cleaning-providers',
        params: {
          ...(service ? { serviceId: service.id } : {}),
          categoryId: service?.categoryId ?? category.id,
          categoryName: catalogCategories.find((item) => item.id === service?.categoryId)?.name ?? category.name,
          location,
          serviceName,
          serviceDescription: service?.description ?? `${serviceName} services from trusted local professionals.`,
        },
      });
      return;
    }
    router.push({
      pathname: '/(protected)/customer-services/providers',
      params: {
        ...(service ? { serviceId: service.id } : {}),
        categoryId: service?.categoryId ?? category.id,
        categoryName: catalogCategories.find((item) => item.id === service?.categoryId)?.name ?? category.name,
        serviceName,
        description: service?.description
          ?? `${serviceName} services from trusted local professionals.`,
        startingPrice: String(getStartingPrice(category, serviceName, location)),
        location,
      },
    });
  }

  return (
    <Screen title="All Services" subtitle="Browse every service available in your area." onBackPress={goBack}>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.inactive} />
        <TextInput
          accessibilityLabel="Search all services"
          value={query}
          onChangeText={setQuery}
          placeholder="Search services or categories"
          placeholderTextColor={colors.inactive}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.inactive} />
          </Pressable>
        ) : null}
      </View>

      {usingDemoCatalog ? (
        <View style={styles.notice}>
          <Ionicons name="information-circle-outline" size={17} color="#1E40AF" />
          <Text style={styles.noticeText}>
            {error || 'Showing the available local service catalog while the live catalog is unavailable.'}
          </Text>
          <Pressable accessibilityRole="button" onPress={retry}><Text style={styles.retry}>Retry</Text></Pressable>
        </View>
      ) : null}

      {loading ? <Text style={styles.muted}>Refreshing services…</Text> : null}
      {visibleCategories.map((category) => (
        <View key={category.id} style={styles.categorySection}>
          <View style={styles.categoryHeader}>
            <ServiceImage
              name={category.name}
              categoryId={category.id}
              imageUrl={category.imageUrl}
              style={styles.categoryIcon}
            />
            <View style={styles.categoryCopy}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryDescription} numberOfLines={2}>{category.description}</Text>
            </View>
          </View>
          <View style={styles.serviceList}>
            {category.services.map((serviceName) => (
              <Pressable
                key={`${category.id}-${serviceName}`}
                accessibilityRole="button"
                onPress={() => openService(category, serviceName)}
                style={({ pressed }) => [styles.serviceRow, pressed && styles.pressed]}
              >
                <ServiceImage
                  name={serviceName}
                  categoryId={category.id}
                  imageUrl={category.imageUrl}
                  style={styles.serviceImage}
                />
                <View style={styles.serviceNameWrap}>
                  <Text style={styles.serviceName}>{serviceName}</Text>
                  <Text style={styles.servicePrice}>From ₹{getStartingPrice(category, serviceName, location)}</Text>
                </View>
                <Ionicons name="arrow-forward-circle-outline" size={21} color="#2563EB" />
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      {!visibleCategories.length ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={28} color={colors.inactive} />
          <Text style={styles.emptyTitle}>No matching services</Text>
          <Text style={styles.muted}>Try a different service or category name.</Text>
        </View>
      ) : null}

      <Text style={styles.location}>Showing services in {location}</Text>
    </Screen>
  );
}

function getStartingPrice(category: ServiceCategory, serviceName: string, location: string) {
  const service = findCatalogService(category.id, serviceName, category.name);
  const prices = offerings
    .filter((offering) =>
      offering.service.id === service?.id
      && offering.locations.some((city) => matchesCity(city, location)),
    )
    .map((offering) => offering.startingPrice);
  return prices.length ? Math.min(...prices) : category.startingPrice;
}

const styles = StyleSheet.create({
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: '#FFFFFF' },
  searchInput: { flex: 1, color: colors.text, fontSize: 13 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, backgroundColor: '#EFF6FF' },
  noticeText: { flex: 1, color: '#1E40AF', fontSize: 10, lineHeight: 15 },
  retry: { color: '#1D4ED8', fontSize: 11, fontWeight: '800' },
  categorySection: { overflow: 'hidden', borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.lg, backgroundColor: '#FFFFFF' },
  categoryHeader: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  categoryIcon: { width: 43, height: 43, borderRadius: radius.md },
  categoryCopy: { flex: 1, gap: 3 },
  categoryName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  categoryDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 14 },
  serviceList: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  serviceRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingHorizontal: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EEF0F2' },
  serviceImage: { width: 38, height: 38, borderRadius: radius.sm },
  serviceNameWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingRight: spacing.sm },
  serviceName: { color: colors.text, fontSize: 12, fontWeight: '600' },
  servicePrice: { color: '#2563EB', fontSize: 10, fontWeight: '700' },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: 11 },
  location: { color: colors.textMuted, fontSize: 10, textAlign: 'center', marginTop: spacing.sm },
  pressed: { backgroundColor: '#F6F9FF' },
});
