import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingFooter } from '@/features/customer/BookingFooter';
import { createBookingDates, DateSelector } from '@/features/customer/DateSelector';
import { ServicePackageCard, type ServicePackage } from '@/features/customer/ServicePackageCard';
import { TimeSlotGrid } from '@/features/customer/TimeSlotGrid';
import { useBookingCart } from '@/features/customer/booking-cart';
import { getDemoCategories, type ServiceCategory } from '@/features/customer/home-catalog';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#EF741D';

export default function CustomerServiceDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    categoryId?: string;
    name?: string;
    serviceName?: string;
    description?: string;
    startingPrice?: string;
    rating?: string;
    reviews?: string;
    tint?: string;
    imageUrl?: string;
    providerName?: string;
    serviceOptions?: string;
  }>();
  const addItem = useBookingCart((state) => state.addItem);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const dates = useMemo(() => createBookingDates(), []);

  const category = useMemo<ServiceCategory | null>(() => {
    const categoryId = params.categoryId || params.id;
    const sample = getDemoCategories().find((item) => item.id === categoryId);
    if (!params.name && !sample) return null;

    const startingPrice = Number(params.startingPrice);
    const rating = Number(params.rating);
    const reviews = Number(params.reviews);
    return {
      id: categoryId || sample?.id || '',
      name: params.name || sample?.name || 'Home service',
      description: params.description || sample?.description || 'Trusted local service professionals.',
      icon: sample?.icon || 'construct-outline',
      tint: params.tint || sample?.tint || ACCENT,
      startingPrice: Number.isFinite(startingPrice) && startingPrice > 0 ? startingPrice : sample?.startingPrice || 499,
      rating: Number.isFinite(rating) && rating > 0 ? rating : sample?.rating || 4.8,
      reviews: Number.isFinite(reviews) && reviews >= 0 ? reviews : sample?.reviews || 120,
      services: sample?.services ?? [params.name || sample?.name || 'Home service'],
      searchTerms: sample?.searchTerms ?? [],
      ...(params.imageUrl ? { imageUrl: params.imageUrl } : {}),
    };
  }, [params.categoryId, params.description, params.id, params.imageUrl, params.name, params.rating, params.reviews, params.startingPrice, params.tint]);

  const packages = useMemo<ServicePackage[]>(() => {
    const price = category?.startingPrice ?? 0;
    return [
      { id: 'standard', name: 'Standard service', price, icon: 'sparkles-outline' },
      { id: 'deep', name: 'Deep service', price: Math.round(price * 1.8), icon: 'water-outline' },
      { id: 'maintenance', name: 'Full maintenance', price: Math.round(price * 3), icon: 'shield-checkmark-outline' },
    ];
  }, [category?.startingPrice]);
  const selectedPackage = packages.find((item) => item.id === selectedPackageId) ?? null;
  const serviceOptions = useMemo(() => {
    if (!params.serviceOptions) return category?.services ?? [];
    try {
      const parsed: unknown = JSON.parse(params.serviceOptions);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      }
    } catch {
      return category?.services ?? [];
    }
    return category?.services ?? [];
  }, [category?.services, params.serviceOptions]);

  if (!category) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.unavailable}>
          <Text style={styles.unavailableTitle}>Service unavailable</Text>
          <Text style={styles.description}>Go back and choose one of the available services.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/(protected)/customer/home')} style={styles.backHome}>
            <Text style={styles.backHomeText}>Back to home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const service = category;
  const serviceName = params.serviceName || service.name;
  const dateIsAvailable = dates.some((date) => date.id === selectedDate && date.available);

  function addToCart() {
    if (!selectedPackage) {
      toast.error('Choose a service package first.');
      return;
    }
    if (!selectedDate || !dateIsAvailable) {
      toast.error('Choose an available service date.');
      return;
    }
    if (!selectedSlot) {
      toast.error('Choose an available time slot.');
      return;
    }
    const slot = TIME_LABELS[selectedSlot];
    if (!slot) {
      toast.error('That time slot is no longer available. Choose another time.');
      return;
    }

    addItem({
      id: `${service.id}-${Date.now()}`,
      categoryId: service.id,
      categoryName: serviceName,
      packageName: selectedPackage.name,
      price: selectedPackage.price,
      date: selectedDate,
      time: slot,
    });
    toast.success('Service added to your cart.');
    router.push('/(protected)/customer/cart');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/(protected)/customer/home');
          }} style={styles.headerButton}>
            <Ionicons name="arrow-back" size={21} color={colors.text} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.headerTitle}>Book Service</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove service from saved' : 'Save service'}
            onPress={() => {
              setSaved((current) => !current);
              toast.info(saved ? 'Removed from saved services.' : 'Added to saved services.');
            }}
            style={styles.headerButton}
          >
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={21} color={saved ? '#E65B52' : colors.text} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          {service.imageUrl && !imageFailed ? (
            <Image source={{ uri: service.imageUrl }} onError={() => setImageFailed(true)} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={[styles.heroIcon, { backgroundColor: `${service.tint}22` }]}>
              <Ionicons name={service.icon} size={48} color={service.tint} />
            </View>
          )}
          <View style={styles.imageTag}>
            <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
            <Text style={styles.imageTagText}>Trusted local service</Text>
          </View>
        </View>

        <View style={styles.serviceInfo}>
          <View style={styles.nameAndPrice}>
            <Text style={styles.serviceName}>{serviceName}</Text>
            <Text style={styles.startingPrice}>Starting at ₹{service.startingPrice}</Text>
          </View>
          <Text style={styles.description}>{service.description}</Text>
          {params.providerName ? (
            <Text style={styles.providerName}>Provided by {params.providerName}</Text>
          ) : null}
          {serviceOptions.length ? (
            <View style={styles.offeringSection}>
              <Text style={styles.offeringHeading}>What this service offers</Text>
              <View style={styles.offeringList}>
                {serviceOptions.map((option) => (
                  <View key={option} style={styles.offeringItem}>
                    <Ionicons name="checkmark-circle-outline" size={15} color={ACCENT} />
                    <Text style={styles.offeringText}>{option}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={15} color="#E5A121" />
            <Text style={styles.rating}>{service.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>({service.reviews} reviews)</Text>
            <View style={styles.ratingDot} />
            <Ionicons name="shield-checkmark-outline" size={14} color="#4F9B72" />
            <Text style={styles.verified}>Verified</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Choose a service package</Text>
            <Text style={styles.step}>01</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.packageList}>
            {packages.map((item) => (
              <ServicePackageCard
                key={item.id}
                item={item}
                selected={selectedPackageId === item.id}
                onPress={() => setSelectedPackageId(item.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Select a date</Text>
            <Text style={styles.step}>02</Text>
          </View>
          <DateSelector
            dates={dates}
            selectedDate={selectedDate}
            onSelect={(date) => {
              setSelectedDate(date);
              setSelectedSlot(null);
            }}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available time slots</Text>
            <Text style={styles.step}>03</Text>
          </View>
          <TimeSlotGrid date={selectedDate} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
          {!selectedDate ? <Text style={styles.hint}>Select a date to view available times.</Text> : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <BookingFooter total={selectedPackage?.price ?? 0} onAddToCart={addToCart} />
      </View>
    </SafeAreaView>
  );
}

const TIME_LABELS: Record<string, string> = {
  '08:00': '08:00 AM',
  '10:00': '10:00 AM',
  '12:00': '12:00 PM',
  '14:00': '02:00 PM',
  '16:00': '04:00 PM',
  '18:00': '06:00 PM',
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
  header: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#FFFFFF' },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  hero: { height: 176, borderRadius: radius.xl, backgroundColor: '#FFF0E3', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  heroIcon: { width: 104, height: 104, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  imageTag: { position: 'absolute', bottom: spacing.md, left: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#17232BCC', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 6 },
  imageTagText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  serviceInfo: { gap: spacing.sm, backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: spacing.md },
  nameAndPrice: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  serviceName: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  startingPrice: { color: ACCENT, fontSize: 12, fontWeight: '800', paddingTop: 3 },
  description: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  providerName: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  offeringSection: { gap: spacing.xs, paddingTop: spacing.xs },
  offeringHeading: { color: colors.text, fontSize: 12, fontWeight: '800' },
  offeringList: { gap: spacing.xs },
  offeringItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  offeringText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingTop: 2 },
  rating: { color: colors.text, fontSize: 12, fontWeight: '800' },
  reviews: { color: colors.textMuted, fontSize: 11 },
  ratingDot: { width: 3, height: 3, borderRadius: radius.full, backgroundColor: '#AAB0B6', marginHorizontal: 3 },
  verified: { color: '#4F8062', fontSize: 11, fontWeight: '700' },
  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  step: { color: '#C4C9CD', fontSize: 11, fontWeight: '800' },
  packageList: { gap: spacing.sm, paddingVertical: 2 },
  hint: { color: colors.textMuted, fontSize: 11 },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, backgroundColor: '#FFFFFF', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  unavailable: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  unavailableTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  backHome: { backgroundColor: '#1D2935', borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backHomeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});