import { useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { FeaturedProviderCard } from '@/features/customer/FeaturedProviderCard';
import { ServiceGroupCard } from '@/features/customer/ServiceGroupCard';
import { featuredProviders, getDemoCategories } from '@/features/customer/home-catalog';
import { useHomeCatalog } from '@/features/customer/use-home-catalog';
import { setServiceCity, useServiceCity } from '@/features/customer-services/LocationPicker';
import { locations } from '@/features/customer-services/catalog';
import { colors, radius, spacing } from '@/theme';

export default function CustomerHomeScreen() {
  const router = useRouter();
  const city = useServiceCity('Kurnool');
  const { categories, loading, usingDemoCatalog, error, retry } = useHomeCatalog();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'categories' | 'providers'>('all');
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleCategories = useMemo(
    () => categories.filter((category) => `${category.name} ${category.description} ${category.services.join(' ')} ${category.searchTerms.join(' ')}`.toLowerCase().includes(normalizedQuery)),
    [categories, normalizedQuery],
  );
  const visibleProviders = useMemo(
    () => featuredProviders.filter((provider) => `${provider.name} ${provider.category}`.toLowerCase().includes(normalizedQuery)),
    [normalizedQuery],
  );

  function openCategory(category: (typeof categories)[number], serviceName = category.name) {
    router.push({
      pathname: '/(protected)/customer-services/service-details',
      params: {
        id: category.id,
        categoryId: category.id,
        name: category.name,
        serviceName,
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
    <Screen>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change service location"
          onPress={() => setLocationPickerOpen(true)}
          style={styles.locationButton}
        >
          <View style={styles.locationPin}>
            <Ionicons name="location" size={17} color={ACCENT} />
          </View>
          <View style={styles.locationText}>
            <Text style={styles.eyebrow}>YOUR LOCATION</Text>
            <View style={styles.locationTitle}>
              <Text style={styles.city}>{city}, Andhra Pradesh</Text>
              <Ionicons name="chevron-down" size={15} color={colors.text} />
            </View>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications, one unread"
          onPress={() => Alert.alert('Notifications', 'You are all caught up on service updates.')}
          style={styles.bell}
        >
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
          <View style={styles.badge} />
        </Pressable>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.search}>
          <Ionicons name="search" size={19} color={colors.inactive} />
          <TextInput
            accessibilityLabel="Search services, categories and providers"
            placeholder="Search for services..."
            placeholderTextColor={colors.inactive}
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={19} color={colors.inactive} />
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
            <Ionicons name="options-outline" size={20} color={filter === 'all' ? colors.textMuted : ACCENT} />
          </Pressable>
        </View>
        {filterMenuOpen ? (
          <View style={styles.filterMenu}>
            {([
              ['all', 'All results'],
              ['categories', 'Services'],
              ['providers', 'Providers'],
            ] as const).map(([value, label]) => {
              const selected = filter === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setFilter(value);
                    setFilterMenuOpen(false);
                  }}
                  style={({ pressed }) => [styles.filterOption, pressed && styles.filterOptionPressed]}
                >
                  <Text style={[styles.filterOptionText, selected && styles.filterOptionSelected]}>{label}</Text>
                  {selected ? <Ionicons name="checkmark" size={17} color={ACCENT} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Claim the 25 percent welcome offer"
        onPress={() => router.push('/(protected)/customer-services/offer-details')}
        style={({ pressed }) => [styles.promo, pressed && styles.promoPressed]}
      >
        <View style={styles.promoCopy}>
          <View style={styles.offerTag}><Text style={styles.offerTagText}>WELCOME OFFER</Text></View>
          <Text style={styles.promoTitle}>Get 25% OFF</Text>
          <Text style={styles.promoSubtitle}>Enjoy your first booking</Text>
          <View style={styles.claimButton}>
            <Text style={styles.claimText}>Claim now</Text>
            <Ionicons name="arrow-forward" size={14} color={ACCENT} />
          </View>
        </View>
        <View style={styles.promoArt}>
          <View style={styles.discountCircle}>
            <Ionicons name="pricetag" size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.discountText}>25%</Text>
          <Text style={styles.offText}>OFF</Text>
        </View>
      </Pressable>

      {/* {usingDemoCatalog ? (
        <View style={styles.catalogNotice}>
          <Ionicons name="information-circle-outline" size={17} color="#A55B21" />
           <Text style={styles.catalogNoticeText}>
            Live catalog unavailable{error ? `: ${error}` : ''}. Showing sample services.
          </Text> 
          <Pressable accessibilityRole="button" onPress={retry}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null} */}

      {filter !== 'providers' ? (
        <>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Popular services</Text>
              <Text style={styles.sectionSubTitle}>What can we help you with?</Text>
            </View>
          </View>
          {loading ? <Text style={styles.loading}>Updating service catalog...</Text> : null}
          <View style={styles.serviceGroups}>
            {visibleCategories.map((category) => (
              <ServiceGroupCard
                key={category.id}
                category={category}
                expanded={expandedCategoryId === null ? category.id === categories[0]?.id : expandedCategoryId === category.id}
                onToggle={() => {
                  const currentlyExpanded = expandedCategoryId === null
                    ? category.id === categories[0]?.id
                    : expandedCategoryId === category.id;
                  setExpandedCategoryId(currentlyExpanded ? '' : category.id);
                }}
                onSelectService={(serviceName) => openCategory(category, serviceName)}
              />
            ))}
          </View>
          {!visibleCategories.length && query ? <Text style={styles.emptyText}>No services match “{query}”.</Text> : null}
        </>
      ) : null}

      {filter !== 'categories' ? (
        <>
          <View style={[styles.sectionHeader, styles.providersHeader]}>
            <View>
              <Text style={styles.sectionTitle}>Popular providers</Text>
              <Text style={styles.sectionSubTitle}>Trusted experts near you</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.providerList}>
            {visibleProviders.map((provider) => {
              const category = categories.find((item) => item.id === provider.categoryId)
                ?? getDemoCategories().find((item) => item.id === provider.categoryId);
              return (
                <FeaturedProviderCard
                  key={provider.id}
                  provider={provider}
                  onBook={() => category && openCategory(category, provider.category)}
                />
              );
            })}
          </ScrollView>
          {!visibleProviders.length && query ? <Text style={styles.emptyText}>No providers match “{query}”.</Text> : null}
        </>
      ) : null}

      <View style={styles.trustNote}>
        <Ionicons name="shield-checkmark-outline" size={19} color="#4F9B72" />
        <Text style={styles.trustText}>Local professionals, reliable service.</Text>
      </View>

      <Modal
        visible={locationPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationPickerOpen(false)}
      >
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
                onPress={() => {
                  setServiceCity(item);
                  setLocationPickerOpen(false);
                }}
                style={styles.locationOption}
              >
                <Ionicons name="location-outline" size={19} color={ACCENT} />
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

const ACCENT = '#EF741D';

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  locationButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  locationPin: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: '#FFF1E5', alignItems: 'center', justifyContent: 'center' },
  locationText: { gap: 2 },
  eyebrow: { color: colors.textMuted, fontSize: 9, fontWeight: '700', letterSpacing: 0.9 },
  locationTitle: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  city: { color: colors.text, fontSize: 14, fontWeight: '700' },
  bell: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#F6F7F8' },
  badge: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: radius.full, backgroundColor: '#EF5B4C', borderWidth: 1.5, borderColor: '#FFFFFF' },
  searchContainer: { position: 'relative', zIndex: 5, elevation: 5 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#F7F8F9',
    borderWidth: 1,
    borderColor: '#EEF0F2',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 52,
  },
  searchInput: { flex: 1, paddingVertical: spacing.md, fontSize: 14, color: colors.text },
  searchDivider: { width: 1, height: 22, backgroundColor: '#E4E6E8', marginHorizontal: 2 },
  filterButton: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  filterMenu: {
    position: 'absolute',
    top: 58,
    right: 0,
    width: 168,
    paddingVertical: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#EEF0F2',
    shadowColor: '#18212B',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  filterOption: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  filterOptionPressed: { backgroundColor: '#FFF5EC' },
  filterOptionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  filterOptionSelected: { color: ACCENT, fontWeight: '700' },
  promo: {
    minHeight: 166,
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: radius.xl,
    backgroundColor: '#FFF0E3',
    padding: spacing.lg,
    marginTop: spacing.xs,
  },
  promoCopy: { flex: 1, alignItems: 'flex-start', justifyContent: 'center', gap: 5, zIndex: 1 },
  offerTag: { backgroundColor: '#FFFFFFB8', borderRadius: radius.full, paddingHorizontal: 9, paddingVertical: 4 },
  offerTagText: { color: '#B95719', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  promoTitle: { color: '#412718', fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  promoSubtitle: { color: '#76533F', fontSize: 12, fontWeight: '500' },
  claimButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFFFFF', borderRadius: radius.full, paddingHorizontal: 13, paddingVertical: 8, marginTop: 4 },
  claimText: { color: '#D76116', fontSize: 11, fontWeight: '800' },
  promoArt: { width: 114, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-9deg' }] },
  discountCircle: { width: 76, height: 76, borderRadius: radius.full, backgroundColor: '#F28A39', alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: '#FFD4B2' },
  discountText: { position: 'absolute', top: 42, right: 5, color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  offText: { position: 'absolute', bottom: 26, right: 12, color: '#A74914', fontSize: 13, fontWeight: '900', letterSpacing: 1.4 },
  catalogNotice: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF8F0', borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: 7 },
  catalogNoticeText: { flex: 1, color: '#80562E', fontSize: 10, lineHeight: 14 },
  retryText: { color: '#C65A17', fontSize: 11, fontWeight: '800', paddingHorizontal: 3 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  providersHeader: { marginTop: spacing.lg },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text, letterSpacing: -0.2 },
  sectionSubTitle: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  viewAll: { fontSize: 12, color: ACCENT, fontWeight: '700', paddingVertical: spacing.xs },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  serviceGroups: { gap: spacing.sm },
  providerList: { gap: spacing.md, paddingVertical: 3, paddingRight: spacing.sm },
  trustNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: spacing.sm, marginBottom: spacing.md },
  trustText: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  emptyText: { color: colors.textMuted, fontSize: 13, paddingVertical: spacing.sm },
  loading: { color: colors.textMuted, fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  locationModal: { backgroundColor: '#FFFFFF', borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  modalHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: spacing.sm },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  locationOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  locationOptionText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  promoPressed: { opacity: 0.88 },
});


