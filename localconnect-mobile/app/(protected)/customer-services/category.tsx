import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LocationPicker, { matchesCity, useServiceCity } from '@/features/customer-services/LocationPicker';
import {
  FlowCard,
  FlowPage,
  FlowSectionTitle,
  formatPrice,
} from '@/features/customer-services/DeepCleaningFlow';
import { getDemoCategories, type ServiceCategory } from '@/features/customer/home-catalog';
import { useHomeCatalog } from '@/features/customer/use-home-catalog';
import { findCatalogService, getLegacyCategoryIds, offerings } from '@/features/customer-services/catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

type CategoryParams = {
  id?: string;
  categoryId?: string;
  name?: string;
  description?: string;
  startingPrice?: string;
  rating?: string;
  reviews?: string;
  tint?: string;
  imageUrl?: string;
  services?: string;
  serviceName?: string;
  providerName?: string;
  location?: string;
};

function parseServices(value?: string) {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

export default function CategoryServicesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<CategoryParams>();
  const { categories } = useHomeCatalog();
  const location = useServiceCity(typeof params.location === 'string' ? params.location : undefined);
  const categoryId = typeof params.categoryId === 'string'
    ? params.categoryId
    : typeof params.id === 'string' ? params.id : '';
  const category = useMemo<ServiceCategory | null>(() => {
    const liveCategory = categories.find((item) => item.id === categoryId)
      ?? getDemoCategories().find((item) => item.id === categoryId);
    if (liveCategory) return liveCategory;
    if (!params.name) return null;

    const basePrice = Number(params.startingPrice);
    const rating = Number(params.rating);
    const reviews = Number(params.reviews);
    return {
      id: categoryId,
      name: params.name,
      description: params.description || `${params.name} services from trusted local professionals.`,
      icon: 'construct-outline',
      tint: params.tint || '#2563EB',
      startingPrice: Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 299,
      rating: Number.isFinite(rating) && rating > 0 ? rating : 4.7,
      reviews: Number.isFinite(reviews) && reviews >= 0 ? reviews : 0,
      services: parseServices(params.services),
      searchTerms: [],
      ...(params.imageUrl ? { imageUrl: params.imageUrl } : {}),
    };
  }, [categories, categoryId, params.description, params.imageUrl, params.name, params.rating, params.reviews, params.services, params.startingPrice, params.tint]);

  const providerCategoryIds = category ? getLegacyCategoryIds(category.id, category.name) : [];
  const visibleServices = useMemo(() => {
    if (!category || !params.providerName) return category?.services ?? [];
    return category.services.filter((serviceName) => {
      const service = findCatalogService(category.id, serviceName, category.name);
      return service && offerings.some((offering) =>
        offering.provider === params.providerName
        && offering.service.id === service.id
        && offering.locations.some((city) => matchesCity(city, location)),
      );
    });
  }, [category, location, params.providerName]);
  const providers = useMemo(() => {
    const unique = new Map<string, (typeof offerings)[number]>();
    for (const offering of offerings) {
      if (!providerCategoryIds.includes(offering.service.categoryId)) continue;
      if (!offering.locations.some((city) => matchesCity(city, location))) continue;
      if (params.providerName && offering.provider !== params.providerName) continue;
      if (!unique.has(offering.provider)) unique.set(offering.provider, offering);
    }
    return [...unique.values()];
  }, [location, params.providerName, providerCategoryIds.join('|')]);

  function openService(serviceName: string) {
    if (!category) return;
    const service = findCatalogService(category.id, serviceName, category.name);
    const serviceOffers = offerings.filter((offering) =>
      offering.service.id === service?.id
      && offering.locations.some((city) => matchesCity(city, location)),
    );
    const startingPrice = serviceOffers.length
      ? Math.min(...serviceOffers.map((offering) => offering.startingPrice))
      : category.startingPrice;
    router.push({
      pathname: serviceName.toLowerCase().includes('deep cleaning')
        ? '/(protected)/customer-services/deep-cleaning-providers'
        : '/(protected)/customer-services/providers',
      params: {
        ...(service ? { serviceId: service.id } : {}),
        categoryId: category.id,
        categoryName: category.name,
        serviceName,
        serviceDescription: service?.description ?? `${serviceName} services from trusted local professionals.`,
        startingPrice: String(startingPrice),
        location,
        ...(params.providerName ? { providerName: params.providerName } : {}),
      },
    });
  }

  function openProvider(offering: (typeof offerings)[number]) {
    if (!category) return;
    router.push({
      pathname: '/(protected)/customer-services/providers',
      params: {
        serviceId: offering.service.id,
        serviceName: offering.service.name,
        serviceDescription: offering.service.description,
        categoryId: category.id,
        categoryName: category.name,
        providerName: offering.provider,
        startingPrice: String(offering.startingPrice),
        rating: String(offering.rating),
        location,
      },
    });
  }

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(protected)/customer/home');
  }

  if (!category) {
    return (
      <FlowPage title="Category unavailable" onBack={goBack}>
        <FlowCard style={styles.empty}>
          <Ionicons name="grid-outline" size={27} color="#2563EB" />
          <Text style={styles.emptyTitle}>This category is unavailable</Text>
          <Text style={styles.emptyText}>Return to the catalog and choose an available category.</Text>
        </FlowCard>
      </FlowPage>
    );
  }

  return (
    <FlowPage title={category.name} onBack={goBack}>
      <View style={styles.intro}>
        <ServiceImage
          name={category.name}
          categoryId={category.id}
          imageUrl={category.imageUrl}
          style={styles.categoryIcon}
        />
        <View style={styles.introCopy}>
          <Text style={styles.introTitle}>{category.name}</Text>
          <Text style={styles.introDescription}>{category.description}</Text>
        </View>
      </View>

      <LocationPicker city={location} />

      {params.providerName ? (
        <View style={styles.selectedProvider}>
          <Ionicons name="checkmark-circle" size={17} color="#248653" />
          <Text style={styles.selectedProviderText}>Showing services from {params.providerName}</Text>
        </View>
      ) : null}

      <View style={styles.sectionHeading}>
        <FlowSectionTitle>Available Services</FlowSectionTitle>
        <Text style={styles.count}>{visibleServices.length}</Text>
      </View>
      {visibleServices.map((serviceName) => {
        const service = findCatalogService(category.id, serviceName, category.name);
        const serviceOffers = offerings.filter((offering) =>
          offering.service.id === service?.id
          && (!params.providerName || offering.provider === params.providerName)
          && offering.locations.some((city) => matchesCity(city, location)),
        );
        const price = serviceOffers.length
          ? Math.min(...serviceOffers.map((offering) => offering.startingPrice))
          : category.startingPrice;
        return (
          <Pressable key={serviceName} accessibilityRole="button" onPress={() => openService(serviceName)}>
            <FlowCard style={styles.serviceCard}>
              <ServiceImage
                name={serviceName}
                categoryId={category.id}
                imageUrl={category.imageUrl}
                style={styles.serviceIcon}
              />
              <View style={styles.serviceCopy}>
                <Text style={styles.serviceName}>{serviceName}</Text>
                <Text style={styles.servicePrice}>From {formatPrice(price)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </FlowCard>
          </Pressable>
        );
      })}

      <View style={styles.sectionHeading}>
        <FlowSectionTitle>{params.providerName ? 'Provider Services' : 'Verified Providers'}</FlowSectionTitle>
        <Text style={styles.count}>{providers.length}</Text>
      </View>
      {providers.map((offering) => (
        <Pressable key={offering.provider} onPress={() => openProvider(offering)}>
          <FlowCard style={styles.providerCard}>
            <ServiceImage name={offering.service.name} categoryId={category.id} style={styles.providerIcon} />
            <View style={styles.providerCopy}>
              <Text style={styles.providerName}>{offering.provider}</Text>
              <Text style={styles.providerService}>{offering.service.name}</Text>
              <View style={styles.providerRating}>
                <Ionicons name="star" size={13} color="#E5A121" />
                <Text style={styles.ratingText}>{offering.rating.toFixed(1)}</Text>
                <Text style={styles.providerService}>{offering.locations[0]}</Text>
              </View>
              <Text style={styles.servicePrice}>From {formatPrice(offering.startingPrice)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
          </FlowCard>
        </Pressable>
      ))}
      {!providers.length ? (
        <FlowCard style={styles.emptyProviders}>
          <Text style={styles.emptyTitle}>No provider details available yet</Text>
          <Text style={styles.emptyText}>Select a service to check providers in {location}.</Text>
        </FlowCard>
      ) : null}
      {params.providerName && !visibleServices.length ? (
        <FlowCard style={styles.emptyProviders}>
          <Text style={styles.emptyTitle}>No services available from this provider</Text>
          <Text style={styles.emptyText}>Browse other verified providers in {category.name}.</Text>
        </FlowCard>
      ) : null}
    </FlowPage>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  categoryIcon: { width: 54, height: 54, borderRadius: radius.lg },
  introCopy: { flex: 1, gap: 4 },
  introTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  introDescription: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  selectedProvider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, backgroundColor: '#EAF7EF' },
  selectedProviderText: { flex: 1, color: '#216E49', fontSize: 11, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  count: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  serviceCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  serviceIcon: { width: 42, height: 42, borderRadius: radius.md },
  serviceCopy: { flex: 1, gap: 4 },
  serviceName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  servicePrice: { color: '#2563EB', fontSize: 10, fontWeight: '700' },
  providerCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  providerIcon: { width: 42, height: 42, borderRadius: radius.md },
  providerCopy: { flex: 1, gap: 4 },
  providerName: { color: colors.text, fontSize: 12, fontWeight: '800' },
  providerService: { color: colors.textMuted, fontSize: 10 },
  providerRating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.text, fontSize: 10, fontWeight: '700' },
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  emptyProviders: { gap: spacing.xs, padding: spacing.md },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  emptyText: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
