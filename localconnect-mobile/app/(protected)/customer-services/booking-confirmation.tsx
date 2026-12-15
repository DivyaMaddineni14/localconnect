import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  FlowButton,
  FlowCard,
  FlowPage,
  formatPrice,
} from '@/features/customer-services/DeepCleaningFlow';
import { buildCustomerBooking, useCustomerBookings } from '@/features/customer/customer-bookings';
import { useBookingCart } from '@/features/customer/booking-cart';
import {
  getServiceFlowPackages,
  getServiceFlowProviderDetails,
  resolveServiceFlow,
  type ServiceFlowParams,
} from '@/features/customer-services/service-flow-catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

export default function BookingConfirmationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ServiceFlowParams>();
  const selection = resolveServiceFlow(params);
  const providerName = typeof params.providerName === 'string' ? params.providerName : '';
  const provider = getServiceFlowProviderDetails(selection, providerName);
  const packages = getServiceFlowPackages(selection, providerName, Number(params.startingPrice));
  const packageId = typeof params.packageId === 'string' ? params.packageId : 'standard';
  const servicePackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const date = typeof params.date === 'string' ? params.date : '';
  const time = typeof params.time === 'string' ? params.time : '';
  const address = typeof params.address === 'string' ? params.address : '';
  const bookingAddress = address.toLowerCase().includes(selection.location.toLowerCase())
    ? address
    : `${address}, ${selection.location}`;
  const [fallbackBookingId] = useState(() => `LC-${Date.now().toString(36).toUpperCase()}`);
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : fallbackBookingId;
  const addBooking = useCustomerBookings((state) => state.addBooking);
  const removeCartItem = useBookingCart((state) => state.removeItem);
  const notes = typeof params.notes === 'string' ? params.notes.trim() : '';

  useEffect(() => {
    if (!provider || !date || !time || !address.trim()) return;
    addBooking(buildCustomerBooking({
      bookingId,
      service: selection.serviceName,
      icon: selection.icon,
      tint: selection.tint,
      scheduleDate: date,
      scheduleTime: time,
      provider: provider.name,
      providerImage: provider.imageUrl,
      providerRating: provider.rating,
      providerReviews: provider.reviews,
      packageName: servicePackage.name,
      description: notes ? `${selection.serviceDescription}\n\nCustomer note: ${notes}` : selection.serviceDescription,
      address: bookingAddress,
      servicePrice: servicePackage.price,
      totalPrice: servicePackage.price + 49,
      paymentMethod: typeof params.paymentMethod === 'string' ? params.paymentMethod.toUpperCase() : 'UPI',
      providerPhone: provider.phone,
      categoryId: selection.homeCategoryId,
    }));
    if (typeof params.cartItemId === 'string') removeCartItem(params.cartItemId);
  }, [
    addBooking,
    bookingAddress,
    bookingId,
    date,
    address,
    notes,
    params.cartItemId,
    params.paymentMethod,
    provider?.name,
    provider?.phone,
    provider?.rating,
    provider?.reviews,
    removeCartItem,
    selection.categoryId,
    selection.homeCategoryId,
    selection.icon,
    selection.serviceDescription,
    selection.serviceName,
    selection.tint,
    servicePackage.name,
    servicePackage.price,
    time,
  ]);

  if (!provider) {
    return (
      <FlowPage title="Booking unavailable" onBack={() => router.back()} hideTabs>
        <FlowCard>
          <Text style={styles.successMessage}>We could not confirm this provider booking. Please return to the provider list.</Text>
          <FlowButton label="Back to providers" onPress={() => router.back()} />
        </FlowCard>
      </FlowPage>
    );
  }

  return (
    <FlowPage
      title="Booking Successful"
      onBack={() => router.canGoBack() ? router.back() : router.replace('/(protected)/customer/home')}
      hideTabs
      footer={(
        <>
          <FlowButton
            label="View Booking Details"
            secondary
            onPress={() => router.push({
              pathname: '/(protected)/customer-services/booking-details',
              params: { bookingId },
            })}
          />
          <FlowButton label="Go to Home" onPress={() => router.replace('/(protected)/customer/home')} />
        </>
      )}
    >
      <View style={styles.successIcon}>
        <Ionicons name="checkmark" size={43} color="#FFFFFF" />
      </View>
      <Text style={styles.successTitle}>Booking Successful!</Text>
      <Text style={styles.successMessage}>Your service has been booked successfully.</Text>

      <FlowCard style={styles.bookingId}>
        <Text style={styles.bookingIdLabel}>Booking ID</Text>
        <Text style={styles.bookingIdValue}>{bookingId}</Text>
      </FlowCard>

      <FlowCard style={styles.detailsCard}>
        <View style={styles.serviceHeading}>
          <ServiceImage
            name={selection.serviceName}
            categoryId={selection.categoryId}
            style={styles.serviceIcon}
          />
          <View style={styles.serviceCopy}>
            <Text style={styles.serviceName}>{selection.serviceName}</Text>
            <Text style={styles.packageName}>{servicePackage.name}</Text>
          </View>
          <Text style={styles.price}>{formatPrice(servicePackage.price)}</Text>
        </View>
        <View style={styles.divider} />
        <BookingDetail label="Service Date" value={date} icon="calendar-outline" />
        <BookingDetail label="Time Slot" value={`${time} - ${endTime(time)}`} icon="time-outline" />
        <BookingDetail label="Service Address" value={bookingAddress} icon="location-outline" />
        <BookingDetail label="Service Provider" value={`${providerName} · ${provider.rating.toFixed(1)}${provider.reviews ? ` (${provider.reviews} reviews)` : ''}`} icon="person-outline" />
      </FlowCard>

      <View style={styles.notice}>
        <Ionicons name="information-circle-outline" size={19} color="#2563EB" />
        <Text style={styles.noticeText}>The provider will contact you before the service to confirm the details.</Text>
      </View>
      <Text style={styles.paymentNote}>
        Payment method: {typeof params.paymentMethod === 'string' ? params.paymentMethod.toUpperCase() : 'UPI'}
      </Text>
    </FlowPage>
  );
}

function BookingDetail({ label, value, icon }: { label: string; value: string; icon: 'calendar-outline' | 'time-outline' | 'location-outline' | 'person-outline' }) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={17} color="#2563EB" />
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

function endTime(start: string) {
  const match = start.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return start;
  const [, hourText, minute, meridiem] = match;
  let hour = Number(hourText) % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0);
  hour = (hour + 2) % 24;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:${minute} ${suffix}`;
}

const styles = StyleSheet.create({
  successIcon: { width: 76, height: 76, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#24A16A', marginTop: spacing.md },
  successTitle: { color: colors.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  successMessage: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: -spacing.sm },
  bookingId: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md, borderStyle: 'dashed', borderColor: '#A8C8F8', backgroundColor: '#F1F6FF' },
  bookingIdLabel: { color: colors.textMuted, fontSize: 11 },
  bookingIdValue: { color: '#2563EB', fontSize: 13, fontWeight: '800', letterSpacing: 0.4 },
  detailsCard: { padding: spacing.md, gap: spacing.md },
  serviceHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  serviceIcon: { width: 43, height: 43, borderRadius: radius.md },
  serviceCopy: { flex: 1, gap: 3 },
  serviceName: { color: colors.text, fontSize: 13, fontWeight: '800' },
  packageName: { color: colors.textMuted, fontSize: 10 },
  price: { color: '#2563EB', fontSize: 12, fontWeight: '800' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  detailText: { flex: 1, gap: 3 },
  detailLabel: { color: colors.textMuted, fontSize: 9 },
  detailValue: { color: colors.text, fontSize: 10, lineHeight: 15, fontWeight: '600' },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: '#EAF2FF' },
  noticeText: { flex: 1, color: '#344563', fontSize: 10, lineHeight: 15 },
  paymentNote: { color: colors.textMuted, fontSize: 9, textAlign: 'center' },
});
