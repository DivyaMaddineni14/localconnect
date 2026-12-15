import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { featuredProviders, getDemoCategories, type ServiceCategory } from '@/features/customer/home-catalog';
import { useHomeCatalog } from '@/features/customer/use-home-catalog';
import { ProviderAvatar } from '@/features/customer-services/ProviderAvatar';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { matchesCity, setServiceCity, useServiceCity } from '@/features/customer-services/LocationPicker';
import { categories as serviceCategories, findCatalogService, locations, offerings } from '@/features/customer-services/catalog';
import { getProviderDirectoryEntry } from '@/features/customer-services/provider-directory';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#2563EB';

const popularServices = [
  { name: 'Deep Cleaning', categoryId: 'home-cleaning', price: 718, icon: 'sparkles-outline' as const, tint: '#E8F3EA' },
  { name: 'Salon at Home', categoryId: 'beauty-salon', price: 479, icon: 'cut-outline' as const, tint: '#EFF6FF' },
  { name: 'Plumbing', categoryId: 'plumbing-services', price: 199, icon: 'water-outline' as const, tint: '#EFF6FF' },
  { name: 'AC Repair', categoryId: 'ac-appliances', price: 499, icon: 'snow-outline' as const, tint: '#EFF6FF' },
  { name: 'Electrician', categoryId: 'electrical-services', price: 199, icon: 'flash-outline' as const, tint: '#EFF6FF' },
];

export default function CustomerHomeScreen() {
  const router = useRouter();
  const city = useServiceCity('Kurnool');
  const { categories, loading } = useHomeCatalog();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'services'>('all');
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();

  const matchingCategories = useMemo(
    () => categories.filter((category) => `${category.name} ${category.description} ${category.services.join(' ')} ${category.searchTerms.join(' ')}`.toLowerCase().includes(normalizedQuery)),
    [categories, normalizedQuery],
  );
  const matchingServices = popularServices.filter((service) => service.name.toLowerCase().includes(normalizedQuery));
  const verifiedProviders = useMemo(
    () => featuredProviders.flatMap((provider) => {
      const providerOfferings = offerings.filter((offering) =>
        offering.provider === provider.name
        && offering.locations.some((location) => matchesCity(location, city)),
      );
      const targetService = providerOfferings.find((item) =>
        item.service.name.toLowerCase() === provider.category.toLowerCase(),
      )?.service;
      const offering = (targetService
        ? providerOfferings.find((item) => item.service.id === targetService.id)
        : undefined)
        ?? providerOfferings[0];
      if (!offering) return [];

      const directoryEntry = getProviderDirectoryEntry(provider.name);
      return [{
        name: provider.name,
        serviceId: offering.service.id,
        serviceName: offering.service.name,
        serviceDescription: offering.service.description,
        categoryId: offering.service.categoryId,
        categoryName: serviceCategories.find((category) => category.id === offering.service.categoryId)?.name
          ?? provider.category,
        rating: directoryEntry?.rating ?? provider.rating,
        reviews: directoryEntry?.reviews ?? provider.reviews,
        distance: directoryEntry?.distance ?? provider.distance,
        startingPrice: offering.startingPrice,
        imageUrl: directoryEntry?.imageUrl ?? '',
      }];
    }),
    [city],
  );
  const matchingVerifiedProviders = verifiedProviders.filter((provider) =>
    `${provider.name} ${provider.serviceName} ${provider.categoryName}`.toLowerCase().includes(normalizedQuery),
  );

  function openVerifiedProvider(provider: (typeof verifiedProviders)[number]) {
    router.push({
      pathname: '/(protected)/customer-services/deep-cleaning-provider',
      params: {
        serviceId: provider.serviceId,
        serviceName: provider.serviceName,
        serviceDescription: provider.serviceDescription,
        categoryId: provider.categoryId,
        categoryName: provider.categoryName,
        providerName: provider.name,
        startingPrice: String(provider.startingPrice),
        rating: String(provider.rating),
        location: city,
      },
    });
  }

  function openDeepCleaning() {
    router.push({
      pathname: '/(protected)/customer-services/deep-cleaning-providers',
      params: { location: city },
    });
  }

  function openCategory(category: ServiceCategory, serviceName = category.name) {
    router.push({
      pathname: '/(protected)/customer-services/category',
      params: {
        categoryId: category.id,
        name: category.name,
        description: category.description,
        startingPrice: String(category.startingPrice),
        rating: String(category.rating),
        reviews: String(category.reviews),
        tint: category.tint,
        imageUrl: category.imageUrl ?? '',
        services: JSON.stringify(category.services),
        serviceName,
        location: city,
      },
    });
  }

  function openPopularService(service: (typeof popularServices)[number]) {
    if (service.name === 'Deep Cleaning') {
      openDeepCleaning();
      return;
    }
    const category = categories.find((item) => item.id === service.categoryId)
      ?? getDemoCategories().find((item) => item.id === service.categoryId);
    if (!category) return;
    const catalogService = findCatalogService(service.categoryId, service.name, category.name);
    const serviceOffers = offerings.filter((offering) =>
      offering.service.id === catalogService?.id
      && offering.locations.some((location) => matchesCity(location, city)),
    );
    router.push({
      pathname: '/(protected)/customer-services/providers',
      params: {
        ...(catalogService ? { serviceId: catalogService.id } : {}),
        serviceName: service.name,
        serviceDescription: catalogService?.description ?? category.description,
        categoryId: catalogService?.categoryId ?? service.categoryId,
        categoryName: serviceCategories.find((item) => item.id === catalogService?.categoryId)?.name ?? category.name,
        startingPrice: String(serviceOffers.length
          ? Math.min(...serviceOffers.map((offering) => offering.startingPrice))
          : service.price),
        location: city,
      },
    });
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Ionicons name="home" size={18} color="#FFFFFF" /></View>
          <Text style={styles.brandName}>LocalConnect</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => router.push('/(protected)/notifications')}
          style={styles.notificationButton}
        >
          <Ionicons name="notifications-outline" size={21} color={colors.text} />
          <View style={styles.notificationDot} />
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" onPress={() => setLocationPickerOpen(true)} style={styles.locationButton}>
        <Ionicons name="location" size={15} color={ACCENT} />
        <Text style={styles.locationEyebrow}>Your Location</Text>
        <Text style={styles.locationName}>{city}, Andhra Pradesh</Text>
        <Ionicons name="chevron-down" size={15} color={colors.textMuted} />
      </Pressable>

      <View style={styles.greeting}>
        <Text style={styles.greetingTitle}>Hi Priya</Text>
        <Text style={styles.greetingSubtitle}>Book trusted local services near you</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.search}>
          <Ionicons name="search" size={19} color={colors.inactive} />
          <TextInput
            accessibilityLabel="Search services and categories"
            placeholder="Search for services (e.g. cleaning, plumbing...)"
            placeholderTextColor={colors.inactive}
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.inactive} />
            </Pressable>
          ) : null}
          <View style={styles.searchDivider} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter search results"
            accessibilityState={{ expanded: filterMenuOpen }}
            onPress={() => setFilterMenuOpen((open) => !open)}
            style={styles.filterButton}
          >
            <Ionicons name="options-outline" size={19} color={filter === 'all' ? colors.textMuted : ACCENT} />
          </Pressable>
        </View>
        {filterMenuOpen ? (
          <View style={styles.filterMenu}>
            {([
              ['all', 'All results'],
              ['services', 'Services'],
            ] as const).map(([value, label]) => {
              const selected = filter === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => { setFilter(value); setFilterMenuOpen(false); }}
                  style={styles.filterOption}
                >
                  <Text style={[styles.filterOptionText, selected && styles.filterOptionSelected]}>{label}</Text>
                  {selected ? <Ionicons name="checkmark" size={16} color={ACCENT} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Book now and claim the welcome offer"
        onPress={() => router.push('/(protected)/customer-services/offer-details')}
        style={({ pressed }) => [styles.offer, pressed && styles.pressed]}
      >
        <View style={styles.offerCopy}>
          <View style={styles.offerTag}><Text style={styles.offerTagText}>WELCOME OFFER</Text></View>
          <Text style={styles.offerTitle}>Get 25% OFF</Text>
          <Text style={styles.offerSubtitle}>on your first booking</Text>
          <View style={styles.offerButton}>
            <Text style={styles.offerButtonText}>Book Now</Text>
            <Ionicons name="arrow-forward" size={13} color={ACCENT} />
          </View>
        </View>
        <View style={styles.offerArt}>
          <View style={styles.offerCircle}><Ionicons name="pricetag" size={29} color="#FFFFFF" /></View>
          <Text style={styles.offerPercent}>25%</Text>
        </View>
      </Pressable>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Popular Services</Text>
            <Text style={styles.sectionSubtitle}>Services loved by your neighbours</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(protected)/customer-services/service-catalog')}
          >
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
          {matchingServices.map((service) => (
            <Pressable
              key={service.name}
              accessibilityRole="button"
              onPress={() => openPopularService(service)}
              style={({ pressed }) => [styles.serviceCard, pressed && styles.cardPressed]}
            >
              <ServiceImage
                name={service.name}
                categoryId={service.categoryId}
                style={styles.serviceIcon}
              />
              <View style={styles.serviceCopy}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>From ₹{service.price}</Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={22} color={ACCENT} />
            </Pressable>
          ))}
        </ScrollView>
        {!matchingServices.length && query ? <Text style={styles.emptyText}>No popular services match “{query}”.</Text> : null}
      </View>

      {filter === 'all' ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Verified Providers</Text>
              <Text style={styles.sectionSubtitle}>Trusted professionals near you</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {matchingVerifiedProviders.map((provider) => (
              <View key={provider.name} style={styles.providerCard}>
                <View style={styles.providerTop}>
                  <ProviderAvatar
                    name={provider.name}
                    imageUrl={provider.imageUrl}
                    size={43}
                    style={styles.providerAvatar}
                  />
                  <View style={styles.providerRating}>
                    <Ionicons name="star" size={12} color="#E5A121" />
                    <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
                  </View>
                </View>
                <Text numberOfLines={1} style={styles.providerName}>{provider.name}</Text>
                <Text numberOfLines={1} style={styles.providerDetail}>{provider.serviceName} · {provider.distance}</Text>
                <View style={styles.providerPriceRow}>
                  <Text style={styles.providerPrice}>From ₹{provider.startingPrice}</Text>
                  <Ionicons name="shield-checkmark" size={15} color="#26855B" />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`View ${provider.name} details and book`}
                  onPress={() => openVerifiedProvider(provider)}
                  style={({ pressed }) => [styles.bookButton, pressed && styles.pressed]}
                >
                  <Text style={styles.bookButtonText}>View & Book</Text>
                  <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
                </Pressable>
              </View>
            ))}
          </ScrollView>
          {!matchingVerifiedProviders.length && query ? (
            <Text style={styles.emptyText}>No verified providers match “{query}”.</Text>
          ) : null}
        </View>
      ) : null}

      {filter === 'all' ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Explore by Category</Text>
              <Text style={styles.sectionSubtitle}>Find the right help for your home</Text>
            </View>
          </View>
          {loading ? <Text style={styles.loading}>Updating service catalog...</Text> : null}
          <View style={styles.categoryGrid}>
            {matchingCategories.map((category) => {
              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="button"
                  onPress={() => openCategory(category)}
                  style={({ pressed }) => [styles.categoryCard, pressed && styles.cardPressed]}
                >
                  <ServiceImage
                    name={category.name}
                    categoryId={category.id}
                    imageUrl={category.imageUrl}
                    style={styles.categoryIcon}
                  />
                  <View style={styles.categoryCopy}>
                    <Text style={styles.categoryName}>{category.name}</Text>
                    <Text style={styles.categoryPrice}>From ₹{category.startingPrice}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </Pressable>
              );
            })}
          </View>
          {!matchingCategories.length && query ? <Text style={styles.emptyText}>No categories match “{query}”.</Text> : null}
        </View>
      ) : null}

      <View style={styles.trustNote}>
        <Ionicons name="shield-checkmark-outline" size={17} color="#4F9B72" />
        <Text style={styles.trustText}>Secure bookings · Transparent pricing</Text>
      </View>

      <Modal visible={locationPickerOpen} transparent animationType="fade" onRequestClose={() => setLocationPickerOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.locationModal}>
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>Choose your location</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close location picker" onPress={() => setLocationPickerOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            {locations.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => { setServiceCity(item); setLocationPickerOpen(false); }}
                style={styles.locationOption}
              >
                <Ionicons name="location-outline" size={18} color={ACCENT} />
                <Text style={styles.locationOptionText}>{item}, Andhra Pradesh</Text>
                {item === city ? <Ionicons name="checkmark" size={18} color={ACCENT} /> : null}
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandMark: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: ACCENT },
  brandName: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  notificationButton: { width: 39, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#F4F6F8' },
  notificationDot: { position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: radius.full, backgroundColor: '#EF5B4C', borderWidth: 1, borderColor: '#FFFFFF' },
  locationButton: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -spacing.sm },
  locationEyebrow: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  locationName: { color: colors.text, fontSize: 11, fontWeight: '700' },
  greeting: { gap: 3, marginTop: spacing.xs },
  greetingTitle: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.4 },
  greetingSubtitle: { color: colors.textMuted, fontSize: 12 },
  searchContainer: { position: 'relative', zIndex: 5, elevation: 5, marginTop: spacing.xs },
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  searchInput: { flex: 1, paddingVertical: spacing.sm, color: colors.text, fontSize: 11 },
  searchDivider: { width: 1, height: 20, backgroundColor: '#E4E6E8' },
  filterButton: { width: 30, height: 36, alignItems: 'center', justifyContent: 'center' },
  filterMenu: { position: 'absolute', top: 53, right: 0, width: 155, paddingVertical: 5, borderWidth: 1, borderColor: '#EEF0F2', borderRadius: radius.md, backgroundColor: '#FFFFFF', shadowColor: '#18212B', shadowOpacity: 0.14, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  filterOption: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  filterOptionText: { color: colors.text, fontSize: 11, fontWeight: '600' },
  filterOptionSelected: { color: ACCENT, fontWeight: '800' },
  offer: { minHeight: 137, flexDirection: 'row', justifyContent: 'space-between', overflow: 'hidden', padding: spacing.md, borderRadius: radius.lg, backgroundColor: '#EAF2FF' },
  offerCopy: { flex: 1, alignItems: 'flex-start', justifyContent: 'center', gap: 3, zIndex: 1 },
  offerTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.full, backgroundColor: '#FFFFFFC9', marginBottom: 2 },
  offerTagText: { color: '#1D4ED8', fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  offerTitle: { color: '#172554', fontSize: 22, fontWeight: '900' },
  offerSubtitle: { color: '#1E40AF', fontSize: 11 },
  offerButton: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.full, backgroundColor: '#FFFFFF' },
  offerButtonText: { color: '#1D4ED8', fontSize: 10, fontWeight: '800' },
  offerArt: { width: 100, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-9deg' }] },
  offerCircle: { width: 69, height: 69, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: '#BFDBFE', borderRadius: radius.full, backgroundColor: '#3B82F6' },
  offerPercent: { position: 'absolute', right: 3, bottom: 20, color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  sectionSubtitle: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  viewAll: { color: ACCENT, fontSize: 10, fontWeight: '700' },
  horizontalList: { gap: spacing.sm, paddingVertical: 2, paddingRight: spacing.sm },
  serviceCard: { width: 235, minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderWidth: 1, borderColor: '#EEF0F2', borderRadius: radius.lg, backgroundColor: '#FFFFFF' },
  serviceIcon: { width: 45, height: 45, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  serviceCopy: { flex: 1, gap: 5 },
  serviceName: { color: colors.text, fontSize: 12, fontWeight: '800' },
  servicePrice: { color: ACCENT, fontSize: 10, fontWeight: '700' },
  providerCard: { width: 190, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: '#EEF0F2', borderRadius: radius.lg, backgroundColor: '#FFFFFF' },
  providerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  providerAvatar: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  providerRating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { color: colors.text, fontSize: 10, fontWeight: '800' },
  ratingReviews: { color: colors.textMuted, fontSize: 9 },
  providerName: { color: colors.text, fontSize: 11, fontWeight: '800' },
  providerDetail: { color: colors.textMuted, fontSize: 9 },
  providerPriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  providerPrice: { color: ACCENT, fontSize: 10, fontWeight: '700' },
  bookButton: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, borderRadius: radius.md, backgroundColor: ACCENT },
  bookButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryCard: { width: '48%', minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderWidth: 1, borderColor: '#EEF0F2', borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  categoryIcon: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  categoryCopy: { flex: 1, gap: 4 },
  categoryName: { color: colors.text, fontSize: 10, fontWeight: '800' },
  categoryPrice: { color: colors.textMuted, fontSize: 9 },
  trustNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginVertical: spacing.xs },
  trustText: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  emptyText: { color: colors.textMuted, fontSize: 11, paddingVertical: spacing.xs },
  loading: { color: colors.textMuted, fontSize: 10 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  locationModal: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.xxl, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: '#FFFFFF' },
  modalHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: spacing.sm },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  locationOption: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  locationOptionText: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  cardPressed: { opacity: 0.8 },
  pressed: { opacity: 0.88 },
});
