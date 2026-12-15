import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import {
  FlowButton,
  FlowCard,
  FlowPage,
  FlowSectionTitle,
  formatPrice,
} from '@/features/customer-services/DeepCleaningFlow';
import { ProviderAvatar } from '@/features/customer-services/ProviderAvatar';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import {
  getServiceFlowPackages,
  getServiceFlowProviderDetails,
  resolveServiceFlow,
  type ServiceFlowParams,
} from '@/features/customer-services/service-flow-catalog';
import { colors, radius, spacing } from '@/theme';

export default function ServiceProviderProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ServiceFlowParams>();
  const [saved, setSaved] = useState(false);
  const selection = resolveServiceFlow(params);
  const providerName = typeof params.providerName === 'string' ? params.providerName : '';
  const provider = getServiceFlowProviderDetails(selection, providerName);
  const packages = getServiceFlowPackages(selection, providerName, Number(params.startingPrice));
  const initialPackage = packages.find((item) => item.id === params.packageId) ?? packages[0];
  const [packageId, setPackageId] = useState(initialPackage.id);
  const selectedPackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const packageLocked = typeof params.date === 'string' && typeof params.time === 'string';

  if (!provider) {
    return (
      <FlowPage title="Provider unavailable" onBack={() => router.back()}>
        <FlowCard>
          <Text style={styles.about}>
            We could not find a {selection.serviceName.toLowerCase()} provider in {selection.location}.
          </Text>
          <FlowButton label="Back to providers" onPress={() => router.back()} />
        </FlowCard>
      </FlowPage>
    );
  }

  function bookNow() {
    if (typeof params.date !== 'string' || typeof params.time !== 'string') {
      router.push({
        pathname: '/(protected)/customer-services/deep-cleaning-booking',
        params: {
          ...params,
          serviceId: selection.serviceId,
          serviceName: selection.serviceName,
          serviceDescription: selection.serviceDescription,
          categoryId: selection.categoryId,
          categoryName: selection.categoryName,
          providerName,
          packageId: selectedPackage.id,
          startingPrice: String(provider.startingPrice),
          rating: String(provider.rating),
          location: selection.location,
        },
      });
      return;
    }
    router.push({
      pathname: '/(protected)/customer-services/booking-confirmation',
      params: {
        ...params,
        serviceId: selection.serviceId,
        serviceName: selection.serviceName,
        serviceDescription: selection.serviceDescription,
        categoryId: selection.categoryId,
        categoryName: selection.categoryName,
        providerName,
        packageId: selectedPackage.id,
        startingPrice: String(provider.startingPrice),
        rating: String(provider.rating),
        location: selection.location,
        bookingId: `LC-${Date.now().toString(36).toUpperCase()}`,
      },
    });
  }

  async function shareProvider() {
    try {
      await Share.share({
        message: `${providerName} - ${selection.serviceName} services in ${selection.location}.`,
      });
    } catch (failure) {
      Alert.alert('Unable to share provider', failure instanceof Error ? failure.message : 'Please try again.');
    }
  }

  return (
    <FlowPage
      title={providerName}
      onBack={() => router.back()}
      footer={(
        <>
          <View style={styles.footerSummary}>
            <View><Text style={styles.footerLabel}>Selected package</Text><Text style={styles.footerPackage}>{selectedPackage.name}</Text></View>
            <Text style={styles.footerPrice}>{formatPrice(selectedPackage.price)}</Text>
          </View>
          <FlowButton label="Book Now" onPress={bookNow} />
          <Text style={styles.safeNote}><Ionicons name="shield-checkmark" size={13} color="#26855B" /> 100% Safe & Verified</Text>
        </>
      )}
    >
      <View style={styles.providerHero}>
        <View style={[styles.cover, { backgroundColor: `${selection.tint}30` }]}>
          <ServiceImage
            name={selection.serviceName}
            categoryId={selection.categoryId}
            style={StyleSheet.absoluteFill}
          />
          <ProviderAvatar name={providerName} imageUrl={provider.imageUrl} size={86} style={styles.coverAvatar} />
          <View style={styles.verifiedTag}><Ionicons name="checkmark-circle" size={14} color="#FFFFFF" /><Text style={styles.verifiedTagText}>Verified Provider</Text></View>
        </View>
        <View style={styles.profileHeader}>
          <View>
            <Text style={styles.providerName}>{providerName}</Text>
            <Text style={styles.serviceName}>{selection.serviceName} · {selection.location}</Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color="#F5A623" />
              <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
              <Text style={styles.reviews}>{provider.reviews ? `(${provider.reviews} reviews)` : '(New provider)'}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove provider from saved' : 'Save provider'}
            onPress={() => setSaved((value) => !value)}
            style={styles.saveButton}
          >
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={19} color={saved ? '#2563EB' : colors.textMuted} />
          </Pressable>
        </View>
      </View>

      <View style={styles.quickActions}>
        <QuickAction
          icon="call-outline"
          label="Call"
          onPress={() => Alert.alert('Call provider', provider.phone
            ? `Call ${provider.name} at ${provider.phone}?`
            : 'Contact details will be shared after your booking is confirmed.')}
        />
        <QuickAction
          icon="chatbubble-ellipses-outline"
          label="Chat"
          onPress={() => Alert.alert('Chat with provider', `${provider.name} will confirm availability after booking.`)}
        />
        <QuickAction icon="share-social-outline" label="Share" onPress={() => { void shareProvider(); }} />
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>About Provider</FlowSectionTitle>
        <FlowCard>
          <Text style={styles.about}>{provider.about}</Text>
          <View style={styles.stats}>
            <Stat value={provider.rating.toFixed(1)} label="Rating" />
            <View style={styles.statDivider} />
            <Stat value={provider.reviews ? String(provider.reviews) : 'New'} label="Reviews" />
            <View style={styles.statDivider} />
            <Stat value={provider.experience} label="Experience" />
            <View style={styles.statDivider} />
            <Stat value={formatPrice(provider.startingPrice)} label="Starting Price" />
          </View>
        </FlowCard>
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>Services Offered</FlowSectionTitle>
        <FlowCard style={styles.servicesOffered}>
          {provider.servicesOffered.map((serviceName) => (
            <View key={serviceName} style={styles.serviceChip}>
              <Ionicons name={selection.icon} size={14} color={selection.tint} />
              <Text style={styles.serviceChipText}>{serviceName}</Text>
            </View>
          ))}
        </FlowCard>
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>Service Packages</FlowSectionTitle>
        <View style={styles.packages}>
          {packages.map((item) => {
            const selected = item.id === packageId;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${item.name}${packageLocked ? ', selected during checkout' : ''}`}
                disabled={packageLocked}
                onPress={() => setPackageId(item.id)}
                style={[styles.package, selected && styles.selectedPackage]}
              >
                <View style={styles.packageNameRow}>
                  <Text style={styles.packageName}>{item.name}</Text>
                  <Text style={styles.packagePrice}>{formatPrice(item.price)}</Text>
                </View>
                <Text style={styles.packageDescription}>{item.description}</Text>
                <View style={styles.packageMeta}>
                  <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                  <Text style={styles.packageDuration}>{item.duration}</Text>
                  <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.radioDot} /> : null}</View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>Service Area</FlowSectionTitle>
        <FlowCard style={styles.areaCard}>
          <View style={styles.areaIcon}><Ionicons name="location-outline" size={20} color="#2563EB" /></View>
          <View style={styles.areaCopy}><Text style={styles.areaName}>{provider.area}</Text><Text style={styles.areaSub}>Serving homes near you</Text></View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </FlowCard>
      </View>

      <View style={styles.availability}>
        <View style={styles.availabilityIcon}><Ionicons name="time-outline" size={18} color="#26855B" /></View>
        <View style={styles.availabilityCopy}>
          <Text style={styles.availabilityTitle}>{provider.availability}</Text>
          <Text style={styles.availabilityText}>{provider.hours} · {provider.responseTime}</Text>
        </View>
      </View>
    </FlowPage>
  );
}

function QuickAction({ icon, label, onPress }: { icon: 'call-outline' | 'chatbubble-ellipses-outline' | 'share-social-outline'; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.quickAction}>
      <View style={styles.quickIcon}><Ionicons name={icon} size={19} color="#2563EB" /></View>
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  providerHero: { overflow: 'hidden', borderRadius: radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEF0F2' },
  cover: { height: 132, alignItems: 'center', justifyContent: 'center' },
  coverAvatar: { borderRadius: radius.lg },
  verifiedTag: { position: 'absolute', left: spacing.md, bottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: radius.full, backgroundColor: '#17232BCC' },
  verifiedTagText: { color: '#FFFFFF', fontSize: 9, fontWeight: '700' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md },
  providerName: { color: colors.text, fontSize: 17, fontWeight: '800' },
  serviceName: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  ratingText: { color: colors.text, fontSize: 11, fontWeight: '800' },
  reviews: { color: colors.textMuted, fontSize: 10 },
  saveButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.full },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.sm, backgroundColor: '#FFFFFF', borderRadius: radius.lg, borderWidth: 1, borderColor: '#EEF0F2' },
  quickAction: { alignItems: 'center', gap: 4 },
  quickIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#EFF6FF' },
  quickLabel: { color: colors.text, fontSize: 10, fontWeight: '700' },
  section: { gap: spacing.sm },
  about: { color: colors.textMuted, fontSize: 11, lineHeight: 17 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { color: colors.text, fontSize: 14, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: 9, textAlign: 'center' },
  statDivider: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: colors.border },
  servicesOffered: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  serviceChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.sm, paddingVertical: 7, borderRadius: radius.full, backgroundColor: '#EFF6FF' },
  serviceChipText: { color: colors.text, fontSize: 10, fontWeight: '600' },
  packages: { gap: spacing.sm },
  package: { padding: spacing.md, gap: 6, borderRadius: radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAECF0' },
  selectedPackage: { borderColor: '#2563EB', backgroundColor: '#F5F8FF' },
  packageNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  packageName: { color: colors.text, fontSize: 12, fontWeight: '800' },
  packagePrice: { color: '#2563EB', fontSize: 12, fontWeight: '800' },
  packageDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 14 },
  packageMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  packageDuration: { flex: 1, color: colors.textMuted, fontSize: 9 },
  radio: { width: 17, height: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: radius.full },
  radioSelected: { borderColor: '#2563EB' },
  radioDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: '#2563EB' },
  areaCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  areaIcon: { width: 39, height: 39, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#EFF6FF' },
  areaCopy: { flex: 1, gap: 3, marginLeft: spacing.sm },
  areaName: { color: colors.text, fontSize: 11, fontWeight: '700' },
  areaSub: { color: colors.textMuted, fontSize: 9 },
  availability: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, backgroundColor: '#EAF7EF', borderRadius: radius.md },
  availabilityIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#D4F0DE' },
  availabilityCopy: { flex: 1, gap: 3 },
  availabilityTitle: { color: '#216E49', fontSize: 11, fontWeight: '800' },
  availabilityText: { color: '#3E7759', fontSize: 9 },
  footerSummary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLabel: { color: colors.textMuted, fontSize: 10 },
  footerPackage: { color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 2 },
  footerPrice: { color: colors.text, fontSize: 18, fontWeight: '800' },
  safeNote: { color: colors.textMuted, fontSize: 9, textAlign: 'center' },
});
