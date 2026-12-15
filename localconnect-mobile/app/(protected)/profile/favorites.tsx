import { useMemo, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { LocalOnlyNotice, ProfilePage, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { featuredProviders, getDemoCategories, type FeaturedProvider, type ServiceCategory } from '@/features/customer/home-catalog';
import { useServiceCity } from '@/features/customer-services/LocationPicker';
import { useProfileData } from '@/features/customer/profile-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

type FavoritesTab = 'providers' | 'services';

export default function CustomerFavoritesScreen() {
  const router = useRouter();
  const location = useServiceCity('Kurnool');
  const providerIds = useProfileData((state) => state.favoriteProviderIds);
  const serviceIds = useProfileData((state) => state.favoriteServiceIds);
  const removeProvider = useProfileData((state) => state.removeFavoriteProvider);
  const removeService = useProfileData((state) => state.removeFavoriteService);
  const [tab, setTab] = useState<FavoritesTab>('providers');
  const [selectedProvider, setSelectedProvider] = useState<FeaturedProvider | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceCategory | null>(null);

  const providers = useMemo(
    () => featuredProviders.filter((provider) => providerIds.includes(provider.id)),
    [providerIds],
  );
  const services = useMemo(
    () => getDemoCategories().filter((category) => serviceIds.includes(category.id)),
    [serviceIds],
  );

  function openService(category: ServiceCategory, provider?: FeaturedProvider) {
    router.push({
      pathname: '/(protected)/customer-services/category',
      params: {
        categoryId: category.id,
        name: category.name,
        description: category.description,
        startingPrice: String(provider?.startingPrice ?? category.startingPrice),
        rating: String(provider?.rating ?? category.rating),
        reviews: String(provider?.reviews ?? category.reviews),
        tint: category.tint,
        services: JSON.stringify(category.services),
        location,
        ...(provider ? { providerName: provider.name } : {}),
        ...(category.imageUrl ? { imageUrl: category.imageUrl } : {}),
      },
    });
  }

  function openProviderService(provider: FeaturedProvider) {
    if (provider.id === 'cleanpro') {
      router.push({
        pathname: '/(protected)/customer-services/deep-cleaning-providers',
        params: { providerName: provider.name, location },
      });
      return;
    }
    const category = getDemoCategories().find((item) => item.id === provider.categoryId);
    if (!category) {
      toast.info('There is no booking route for this provider yet.');
      return;
    }

    openService(category, provider);
  }

  return (
    <ProfilePage title="Favorites">
      <LocalOnlyNotice>
        Favorite lists are sample data stored only for this app session; they are not saved to the server.
      </LocalOnlyNotice>
      <View style={styles.tabs}>
        <TabButton label="Saved Providers" selected={tab === 'providers'} onPress={() => setTab('providers')} />
        <TabButton label="Saved Services" selected={tab === 'services'} onPress={() => setTab('services')} />
      </View>

      {tab === 'providers' ? (
        providers.length ? (
          <View style={styles.list}>
            {providers.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onPress={() => setSelectedProvider(provider)}
                onBook={() => openProviderService(provider)}
                onRemove={() => {
                  removeProvider(provider.id);
                  toast.info('Provider removed from session favorites.');
                }}
              />
            ))}
          </View>
        ) : (
          <EmptyState icon="heart-outline" title="No saved providers" message="Providers you save will appear here." accentColor={PROFILE_ACCENT} accentSoftColor="#EFF6FF" />
        )
      ) : services.length ? (
        <View style={styles.list}>
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onPress={() => setSelectedService(service)}
              onBook={() => openService(service)}
              onRemove={() => {
                removeService(service.id);
                toast.info('Service removed from session favorites.');
              }}
            />
          ))}
        </View>
      ) : (
        <EmptyState icon="heart-outline" title="No saved services" message="Services you save will appear here." accentColor={PROFILE_ACCENT} accentSoftColor="#EFF6FF" />
      )}

      <Modal
        visible={selectedProvider !== null || selectedService !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setSelectedProvider(null);
          setSelectedService(null);
        }}
      >
        {selectedProvider ? (
          <ProviderDetailsModal
            provider={selectedProvider}
            category={getDemoCategories().find((item) => item.id === selectedProvider.categoryId)}
            onClose={() => setSelectedProvider(null)}
          />
        ) : selectedService ? (
          <ServiceDetailsModal
            service={selectedService}
            onClose={() => setSelectedService(null)}
          />
        ) : null}
      </Modal>
    </ProfilePage>
  );
}

function TabButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected }} onPress={onPress} style={[styles.tab, selected && styles.selectedTab]}>
      <Text style={[styles.tabText, selected && styles.selectedTabText]}>{label}</Text>
    </Pressable>
  );
}

function ProviderDetailsModal({
  provider,
  category,
  onClose,
}: {
  provider: FeaturedProvider;
  category?: ServiceCategory;
  onClose: () => void;
}) {
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.detailsModal}>
        <ModalCloseButton onPress={onClose} label="Close provider details" />
        <ScrollView contentContainerStyle={styles.detailsContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.providerAvatarLarge, { backgroundColor: provider.tint }]}>
            <Ionicons name={provider.icon} size={34} color="#FFFFFF" />
          </View>
          <Text style={styles.modalName}>{provider.name}</Text>
          <Text style={styles.providerCategory}>{provider.category}</Text>
          <DetailSection title="What this provider is" text={`${provider.name} offers ${provider.category.toLowerCase()} services on LocalConnect.`} />
          <DetailSection title="Purpose" text={category?.description ?? `Provides ${provider.category.toLowerCase()} services.`} />
          <View style={styles.providerHighlights}>
            <Text style={styles.detailSectionTitle}>Other relevant information</Text>
            <View style={styles.providerStats}>
              <Text style={styles.stat}>★ {provider.rating.toFixed(1)} rating · {provider.reviews} reviews</Text>
              <Text style={styles.stat}><Ionicons name="location-outline" size={14} color={PROFILE_ACCENT} /> About {provider.distance} away</Text>
              <Text style={styles.price}>Starting at ₹{provider.startingPrice}</Text>
            </View>
          </View>
          {category ? <OfferingList title="What this provider offers" items={category.services} /> : null}
          <DetailBulletList
            title="Key features and benefits"
            items={[
              `Compare a ${provider.rating.toFixed(1)} rating and ${provider.reviews} reviews before booking.`,
              `See the starting price and approximate distance up front.`,
              'Choose a service package and appointment time before adding a booking to your cart.',
            ]}
          />
          <PackageList startingPrice={provider.startingPrice} />
          <Text style={styles.modalNote}>Provider-specific details and contact options are not available from the current backend.</Text>
        </ScrollView>
      </View>
    </View>
  );
}

function ServiceDetailsModal({
  service,
  onClose,
}: {
  service: ServiceCategory;
  onClose: () => void;
}) {
  return (
    <View style={styles.modalBackdrop}>
      <View style={styles.detailsModal}>
        <ModalCloseButton onPress={onClose} label="Close service details" />
        <ScrollView contentContainerStyle={styles.detailsContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.serviceDetailImage, { backgroundColor: `${service.tint}22` }]}>
            {service.imageUrl ? (
              <Image source={{ uri: service.imageUrl }} style={styles.serviceImageContent} resizeMode="cover" />
            ) : (
              <Ionicons name={service.icon} size={34} color={service.tint} />
            )}
          </View>
          <Text style={styles.modalName}>{service.name}</Text>
          <DetailSection title="What this service is" text={`${service.name} is a home service category available for booking through LocalConnect.`} />
          <DetailSection title="Purpose" text={service.description} />
          <OfferingList title="What this service offers" items={service.services} />
          <DetailBulletList
            title="Key features and benefits"
            items={[
              'Compare package options and prices before you choose.',
              'Select an available date and time that suits your schedule.',
              'Review the selected package total before adding it to your cart.',
            ]}
          />
          <PackageList startingPrice={service.startingPrice} />
          <DetailSection
            title="Other relevant information"
            text={`Starting at ₹${service.startingPrice}. Rated ${service.rating.toFixed(1)} from ${service.reviews} reviews.`}
          />
        </ScrollView>
      </View>
    </View>
  );
}

function ModalCloseButton({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.closeButton}>
      <Ionicons name="close" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

function DetailSection({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailSectionTitle}>{title}</Text>
      <Text style={styles.detailSectionText}>{text}</Text>
    </View>
  );
}

function OfferingList({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailSectionTitle}>{title}</Text>
      <View style={styles.offeringList}>
        {items.map((item) => (
          <View key={item} style={styles.offeringItem}>
            <Ionicons name="checkmark-circle-outline" size={16} color={PROFILE_ACCENT} />
            <Text style={styles.offeringText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function DetailBulletList({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailSectionTitle}>{title}</Text>
      <View style={styles.offeringList}>
        {items.map((item) => (
          <View key={item} style={styles.offeringItem}>
            <Ionicons name="checkmark-circle-outline" size={16} color={PROFILE_ACCENT} />
            <Text style={styles.offeringText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function PackageList({ startingPrice }: { startingPrice: number }) {
  const packages = [
    { name: 'Standard service', price: startingPrice },
    { name: 'Deep service', price: Math.round(startingPrice * 1.8) },
    { name: 'Full maintenance', price: Math.round(startingPrice * 3) },
  ];

  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailSectionTitle}>Available packages</Text>
      {packages.map((item) => (
        <View key={item.name} style={styles.packageRow}>
          <Text style={styles.offeringText}>{item.name}</Text>
          <Text style={styles.packagePrice}>₹{item.price}</Text>
        </View>
      ))}
    </View>
  );
}

function ProviderCard({ provider, onPress, onBook, onRemove }: {
  provider: FeaturedProvider;
  onPress: () => void;
  onBook: () => void;
  onRemove: () => void;
}) {
  return (
    <Card style={styles.card}>
      <View style={styles.providerCardTop}>
        <Pressable accessibilityRole="button" accessibilityLabel={`View ${provider.name} details`} onPress={onPress} style={styles.cardContent}>
          <View style={[styles.providerAvatar, { backgroundColor: provider.tint }]}>
            <Ionicons name={provider.icon} size={24} color={PROFILE_ACCENT} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{provider.name}</Text>
            <Text style={styles.muted}>{provider.category}</Text>
            <View style={styles.detailRow}>
              <Ionicons name="star" size={13} color="#E5A121" />
              <Text style={styles.rating}>{provider.rating.toFixed(1)}</Text>
              <Text style={styles.muted}>({provider.reviews})</Text>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.muted}>{provider.distance}</Text>
            </View>
            <Text style={styles.price}>From ₹{provider.startingPrice}</Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${provider.name} from favorites`}
          onPress={onRemove}
          hitSlop={8}
          style={styles.providerLike}
        >
          <Ionicons name="heart" size={21} color="#E65B52" />
        </Pressable>
      </View>
      <View style={styles.cardActions}>
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.viewButton}>
          <Text style={styles.viewButtonText}>View Details</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onBook} style={styles.providerBookButton}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </Pressable>
      </View>
    </Card>
  );
}

function ServiceCard({ service, onPress, onBook, onRemove }: {
  service: ServiceCategory;
  onPress: () => void;
  onBook: () => void;
  onRemove: () => void;
}) {
  return (
    <Card style={styles.card}>
      <View style={styles.serviceRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Open ${service.name}`} onPress={onPress} style={styles.cardContent}>
          <View style={[styles.serviceImage, { backgroundColor: `${service.tint}22` }]}>
            {service.imageUrl ? (
              <Image source={{ uri: service.imageUrl }} style={styles.serviceImageContent} resizeMode="cover" />
            ) : (
              <Ionicons name={service.icon} size={24} color={service.tint} />
            )}
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{service.name}</Text>
            <Text numberOfLines={2} style={styles.muted}>{service.description}</Text>
            <Text style={styles.price}>Starting at ₹{service.startingPrice}</Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${service.name} from favorites`} onPress={onRemove} hitSlop={8}>
          <Ionicons name="heart" size={21} color="#E65B52" />
        </Pressable>
      </View>
      <View style={styles.cardActions}>
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.viewButton}>
          <Text style={styles.viewButtonText}>View Details</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onBook} style={styles.providerBookButton}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: spacing.sm, padding: 4, backgroundColor: '#F3F4F6', borderRadius: radius.md },
  tab: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  selectedTab: { backgroundColor: PROFILE_ACCENT },
  tabText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  selectedTabText: { color: '#FFFFFF' },
  list: { gap: spacing.md },
  card: { gap: spacing.md, padding: spacing.md },
  cardContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  providerAvatar: { width: 58, height: 58, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 13, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { color: colors.text, fontSize: 11, fontWeight: '700' },
  dot: { color: colors.inactive, marginHorizontal: 2 },
  price: { color: PROFILE_ACCENT, fontSize: 12, fontWeight: '800' },
  providerCardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  providerLike: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#EFF6FF' },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  viewButton: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF', borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  viewButtonText: { color: '#1D4ED8', fontSize: 11, fontWeight: '700' },
  providerBookButton: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: PROFILE_ACCENT },
  serviceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  serviceImage: { width: 58, height: 58, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  serviceImageContent: { width: '100%', height: '100%' },
  bookButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: '#00000066' },
  detailsModal: { width: '100%', maxHeight: '90%', gap: spacing.md, padding: spacing.lg, backgroundColor: '#FFFFFF', borderRadius: radius.xl },
  detailsContent: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  closeButton: { position: 'absolute', top: spacing.md, right: spacing.md, zIndex: 1, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  providerAvatarLarge: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  serviceDetailImage: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  modalName: { color: colors.text, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  providerCategory: { color: colors.textMuted, fontSize: 12 },
  providerStats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md, marginVertical: spacing.xs },
  providerHighlights: { width: '100%', gap: spacing.xs },
  stat: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  modalNote: { color: colors.textMuted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginBottom: spacing.sm },
  detailSection: { width: '100%', gap: spacing.xs },
  detailSectionTitle: { color: colors.text, fontSize: 12, fontWeight: '800' },
  detailSectionText: { color: colors.textMuted, fontSize: 11, lineHeight: 17 },
  offeringList: { gap: spacing.xs },
  offeringItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  offeringText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  packageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  packagePrice: { color: PROFILE_ACCENT, fontSize: 11, fontWeight: '800' },
});
