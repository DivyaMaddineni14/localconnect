import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FlowCard,
  FlowPage,
  FlowSectionTitle,
  formatPrice,
} from './DeepCleaningFlow';
import { ProviderAvatar } from './ProviderAvatar';
import { ServiceImage } from './ServiceImage';
import {
  getServiceFlowProviders,
  resolveServiceFlow,
  type ServiceFlowParams,
  type ServiceFlowProvider,
} from './service-flow-catalog';
import { colors, radius, spacing } from '@/theme';

type FilterKey = 'sort' | 'rating' | 'price' | 'availability';
type ProviderFilterState = {
  sort: 'recommended' | 'rating' | 'price-asc' | 'price-desc';
  rating: 'any' | '4.8' | '4.5' | '4.0';
  price: 'any' | 'under-500' | '500-1000' | 'over-1000';
  availability: 'any' | 'today' | 'tomorrow' | 'week';
};

const FILTER_CONTROLS: { key: FilterKey; title: string; icon: 'swap-vertical' | 'star-outline' | 'cash-outline' | 'calendar-outline' }[] = [
  { key: 'sort', title: 'Sort By', icon: 'swap-vertical' },
  { key: 'rating', title: 'Rating', icon: 'star-outline' },
  { key: 'price', title: 'Price', icon: 'cash-outline' },
  { key: 'availability', title: 'Availability', icon: 'calendar-outline' },
];

const FILTER_OPTIONS: Record<FilterKey, { value: string; label: string }[]> = {
  sort: [
    { value: 'recommended', label: 'Recommended' },
    { value: 'rating', label: 'Top rated' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
  ],
  rating: [
    { value: 'any', label: 'Any rating' },
    { value: '4.8', label: '4.8 and above' },
    { value: '4.5', label: '4.5 and above' },
    { value: '4.0', label: '4.0 and above' },
  ],
  price: [
    { value: 'any', label: 'Any price' },
    { value: 'under-500', label: 'Under ₹500' },
    { value: '500-1000', label: '₹500 - ₹1,000' },
    { value: 'over-1000', label: '₹1,000 and above' },
  ],
  availability: [
    { value: 'any', label: 'Any availability' },
    { value: 'today', label: 'Available today' },
    { value: 'tomorrow', label: 'Available tomorrow' },
    { value: 'week', label: 'Available this week' },
  ],
};

const INITIAL_FILTERS: ProviderFilterState = {
  sort: 'recommended',
  rating: 'any',
  price: 'any',
  availability: 'any',
};

export default function ServiceProvidersScreen({ deepCleaningDefault = false }: { deepCleaningDefault?: boolean }) {
  const router = useRouter();
  const routeParams = useLocalSearchParams<ServiceFlowParams>();
  const params = deepCleaningDefault
    ? {
      categoryId: 'home-cleaning',
      categoryName: 'Home Cleaning',
      serviceName: 'Deep Cleaning',
      ...routeParams,
    }
    : routeParams;
  const selection = resolveServiceFlow(params);
  const providerName = typeof params.providerName === 'string' ? params.providerName : '';
  const [filters, setFilters] = useState<ProviderFilterState>(INITIAL_FILTERS);
  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);
  const providers = useMemo(() => {
    const matches = getServiceFlowProviders(selection, providerName).filter((provider) => {
      const minimumRating = filters.rating === 'any' ? 0 : Number(filters.rating);
      if (provider.rating < minimumRating) return false;
      if (filters.price === 'under-500' && provider.startingPrice >= 500) return false;
      if (filters.price === '500-1000' && (provider.startingPrice < 500 || provider.startingPrice > 1000)) return false;
      if (filters.price === 'over-1000' && provider.startingPrice < 1000) return false;

      const availability = provider.availability.toLowerCase();
      if (filters.availability === 'today' && !availability.includes('today')) return false;
      if (filters.availability === 'tomorrow' && !availability.includes('tomorrow')) return false;
      if (filters.availability === 'week'
        && !availability.includes('today')
        && !availability.includes('tomorrow')
        && !availability.includes('this week')) return false;
      return true;
    });

    if (filters.sort === 'rating') {
      return matches.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }
    if (filters.sort === 'price-asc') return matches.sort((a, b) => a.startingPrice - b.startingPrice);
    if (filters.sort === 'price-desc') return matches.sort((a, b) => b.startingPrice - a.startingPrice);
    return matches;
  }, [filters, providerName, selection]);

  function getProviderParams(provider: ServiceFlowProvider) {
    const hasSelectedCategory = Boolean(selection.categoryId);
    return {
      serviceId: provider.serviceId,
      serviceName: hasSelectedCategory ? selection.serviceName : provider.serviceName,
      serviceDescription: hasSelectedCategory ? selection.serviceDescription : provider.serviceDescription,
      categoryId: selection.categoryId,
      categoryName: selection.categoryName,
      providerName: provider.name,
      startingPrice: String(provider.startingPrice),
      rating: String(provider.rating),
      location: selection.location,
      ...(typeof params.cartItemId === 'string' ? { cartItemId: params.cartItemId } : {}),
    };
  }

  function openProvider(provider: ServiceFlowProvider, route: 'profile' | 'booking') {
    router.push({
      pathname: route === 'profile'
        ? '/(protected)/customer-services/deep-cleaning-provider'
        : '/(protected)/customer-services/deep-cleaning-booking',
      params: getProviderParams(provider),
    });
  }

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(protected)/customer/home');
  }

  function filterLabel(key: FilterKey) {
    return FILTER_OPTIONS[key].find((option) => option.value === filters[key])?.label;
  }

  const allProviders = getServiceFlowProviders(selection, providerName);
  const hasActiveFilters = filters.rating !== 'any' || filters.price !== 'any' || filters.availability !== 'any';

  return (
    <>
      <FlowPage title="Service Providers" onBack={goBack}>
        <View style={styles.serviceHeader}>
          <ServiceImage
            name={selection.serviceName}
            categoryId={selection.categoryId}
            style={styles.serviceIcon}
          />
          <View style={styles.serviceCopy}>
            <Text style={styles.serviceName}>{selection.serviceName}</Text>
            <Text style={styles.serviceDescription} numberOfLines={2}>{selection.serviceDescription}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(protected)/customer-services/service-catalog')}
            style={styles.changeService}
          >
            <Ionicons name="swap-horizontal" size={16} color={colors.brand} />
            <Text style={styles.changeServiceText}>Change Service</Text>
          </Pressable>
        </View>

        <View style={styles.heading}>
          <FlowSectionTitle>Available Service Providers</FlowSectionTitle>
          <Text style={styles.subtitle}>Choose a trusted provider for your {selection.serviceName.toLowerCase()} service.</Text>
          <Text style={styles.resultCount}>{providers.length} providers in {selection.location}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          {FILTER_CONTROLS.map((control) => {
            const selectedValue = filters[control.key] !== INITIAL_FILTERS[control.key];
            return (
              <Pressable
                key={control.key}
                accessibilityRole="button"
                accessibilityLabel={`${control.title}: ${filterLabel(control.key)}`}
                accessibilityState={{ selected: selectedValue }}
                onPress={() => setOpenFilter(control.key)}
                style={[styles.filterButton, selectedValue && styles.activeFilterButton]}
              >
                <Ionicons name={control.icon} size={15} color={selectedValue ? colors.brand : colors.textMuted} />
                <Text style={[styles.filterButtonText, selectedValue && styles.activeFilterText]}>
                  {selectedValue ? `${control.title}: ${filterLabel(control.key)}` : control.title}
                </Text>
                <Ionicons name="chevron-down" size={13} color={colors.textMuted} />
              </Pressable>
            );
          })}
        </ScrollView>

        {providers.map((provider, index) => (
          <FlowCard key={`${provider.name}-${provider.serviceId}`} style={styles.providerCard}>
            {filters.sort === 'recommended' && index === 0 ? (
              <View style={styles.recommended}>
                <Ionicons name="star" size={12} color="#B45309" />
                <Text style={styles.recommendedText}>Recommended</Text>
              </View>
            ) : null}
            <View style={styles.providerMain}>
              <ProviderAvatar name={provider.name} imageUrl={provider.imageUrl} size={82} style={styles.providerImage} />
              <View style={styles.providerDetails}>
                <View style={styles.nameAndPrice}>
                  <View style={styles.providerHeading}>
                    <Text numberOfLines={1} style={styles.providerName}>{provider.name}</Text>
                    <Ionicons name="checkmark-circle" size={16} color="#26855B" />
                  </View>
                  <View style={styles.priceBlock}>
                    <Text style={styles.startingAt}>Starting at</Text>
                    <Text style={styles.price}>{formatPrice(provider.startingPrice)}</Text>
                  </View>
                </View>
                <View style={styles.rating}>
                  <Ionicons name="star" size={13} color="#F5A623" />
                  <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
                  <Text style={styles.reviewText}>({provider.reviews} reviews)</Text>
                </View>
                <Text style={styles.description} numberOfLines={2}>{provider.description}</Text>
                <View style={styles.metaRow}>
                  <View style={[styles.metaPill, styles.availabilityPill]}>
                    <Ionicons name="calendar-outline" size={13} color="#248653" />
                    <Text numberOfLines={1} style={styles.availabilityText}>{provider.availability}</Text>
                  </View>
                  <View style={styles.metaPill}>
                    <Ionicons name="location-outline" size={13} color={colors.brand} />
                    <Text style={styles.distance}>{provider.distance}</Text>
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => openProvider(provider, 'profile')}
                style={({ pressed }) => [styles.detailsButton, pressed && styles.pressed]}
              >
                <Text style={styles.detailsText}>View Details</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => openProvider(provider, 'booking')}
                style={({ pressed }) => [styles.selectButton, pressed && styles.pressed]}
              >
                <Text style={styles.selectText}>Select Provider</Text>
              </Pressable>
            </View>
          </FlowCard>
        ))}

        {!providers.length ? (
          <FlowCard style={styles.emptyCard}>
            <Ionicons name="people-outline" size={28} color={colors.brand} />
            <Text style={styles.emptyTitle}>{allProviders.length ? 'No providers match these filters' : 'No providers available'}</Text>
            <Text style={styles.description}>
              {allProviders.length
                ? `Try changing the filters to see more ${selection.serviceName.toLowerCase()} providers.`
                : `There are no matching ${selection.serviceName.toLowerCase()} providers in ${selection.location}.`}
            </Text>
            {hasActiveFilters ? (
              <Pressable accessibilityRole="button" onPress={() => setFilters(INITIAL_FILTERS)} style={styles.clearFilters}>
                <Text style={styles.clearFiltersText}>Clear filters</Text>
              </Pressable>
            ) : null}
          </FlowCard>
        ) : null}
      </FlowPage>

      <Modal
        visible={openFilter !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpenFilter(null)}
      >
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close filter options" style={styles.modalBackdrop} onPress={() => setOpenFilter(null)} />
          <View style={styles.filterSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeading}>
              <Text style={styles.sheetTitle}>{openFilter ? FILTER_CONTROLS.find((filter) => filter.key === openFilter)?.title : ''}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close filter options" onPress={() => setOpenFilter(null)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            {openFilter ? FILTER_OPTIONS[openFilter].map((option) => {
              const selected = filters[openFilter] === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setFilters((current) => ({ ...current, [openFilter]: option.value }));
                    setOpenFilter(null);
                  }}
                  style={[styles.filterOption, selected && styles.selectedFilterOption]}
                >
                  <Text style={[styles.filterOptionText, selected && styles.selectedFilterOptionText]}>{option.label}</Text>
                  {selected ? <Ionicons name="checkmark" size={18} color={colors.brand} /> : null}
                </Pressable>
              );
            }) : null}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  serviceHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  serviceIcon: { width: 52, height: 52, borderRadius: radius.md },
  serviceCopy: { flex: 1, gap: 3 },
  serviceName: { color: colors.text, fontSize: 18, fontWeight: '800' },
  serviceDescription: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  changeService: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: '#BFDBFE' },
  changeServiceText: { color: colors.brand, fontSize: 10, fontWeight: '700' },
  heading: { gap: 4 },
  subtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  resultCount: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  filterList: { gap: spacing.sm, paddingRight: spacing.md },
  filterButton: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: '#FFFFFF' },
  activeFilterButton: { borderColor: '#93C5FD', backgroundColor: '#EFF6FF' },
  filterButtonText: { color: colors.text, fontSize: 11, fontWeight: '600' },
  activeFilterText: { color: colors.brand },
  providerCard: { padding: spacing.md, gap: spacing.sm, shadowColor: '#18212B', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  recommended: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: radius.full, backgroundColor: '#EFF6FF' },
  recommendedText: { color: colors.brand, fontSize: 10, fontWeight: '700' },
  providerMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  providerImage: { borderRadius: radius.md },
  providerDetails: { flex: 1, gap: 5 },
  nameAndPrice: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.xs },
  providerHeading: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  providerName: { flexShrink: 1, color: colors.text, fontSize: 13, fontWeight: '800' },
  priceBlock: { alignItems: 'flex-end' },
  startingAt: { color: colors.textMuted, fontSize: 9 },
  price: { color: colors.brand, fontSize: 16, fontWeight: '800' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.text, fontSize: 11, fontWeight: '800' },
  reviewText: { color: colors.textMuted, fontSize: 10 },
  description: { color: colors.textMuted, fontSize: 10, lineHeight: 15 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  metaPill: { minHeight: 27, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, borderRadius: radius.full, backgroundColor: '#EFF6FF' },
  availabilityPill: { backgroundColor: '#EAF7EF' },
  availabilityText: { maxWidth: 125, color: '#216E49', fontSize: 9, fontWeight: '700' },
  distance: { color: colors.textMuted, fontSize: 9 },
  actions: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  detailsButton: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: '#93C5FD', backgroundColor: '#FFFFFF' },
  detailsText: { color: colors.brand, fontSize: 11, fontWeight: '800' },
  selectButton: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.brand },
  selectText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  emptyCard: { alignItems: 'center', padding: spacing.lg },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  clearFilters: { minHeight: 38, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: '#EFF6FF' },
  clearFiltersText: { color: colors.brand, fontSize: 11, fontWeight: '800' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: '#10182880' },
  filterSheet: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xl, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, backgroundColor: '#FFFFFF' },
  sheetHandle: { width: 38, height: 4, alignSelf: 'center', marginBottom: spacing.md, borderRadius: radius.full, backgroundColor: '#D0D5DD' },
  sheetHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  sheetTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  filterOption: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  selectedFilterOption: { backgroundColor: '#EFF6FF' },
  filterOptionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  selectedFilterOptionText: { color: colors.brand, fontWeight: '800' },
});
