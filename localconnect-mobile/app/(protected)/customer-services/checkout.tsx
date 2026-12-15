import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  FlowButton,
  FlowCard,
  FlowPage,
  FlowSectionTitle,
  formatPrice,
} from '@/features/customer-services/DeepCleaningFlow';
import {
  getServiceFlowPackages,
  getServiceFlowProviderDetails,
  resolveServiceFlow,
  type ServiceFlowParams,
} from '@/features/customer-services/service-flow-catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

export default function DeepCleaningCheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ServiceFlowParams>();
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'wallet'>('upi');
  const selection = resolveServiceFlow(params);
  const providerName = typeof params.providerName === 'string' ? params.providerName : 'CleanPro Services';
  const provider = getServiceFlowProviderDetails(selection, providerName);
  const packages = getServiceFlowPackages(selection, providerName, Number(params.startingPrice));
  const packageId = typeof params.packageId === 'string' ? params.packageId : 'standard';
  const servicePackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const date = typeof params.date === 'string' ? params.date : 'Wed, 9 Dec 2026';
  const time = typeof params.time === 'string' ? params.time : '10:00 AM';
  const address = typeof params.address === 'string' ? params.address : '';
  const serviceFee = 49;
  const total = servicePackage.price + serviceFee;
  const walletInsufficient = paymentMethod === 'wallet' && total > 500;

  function confirmBooking() {
    if (!provider || !address.trim()) return;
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
        packageId: servicePackage.id,
        startingPrice: String(provider.startingPrice),
        rating: String(provider.rating),
        location: selection.location,
        date,
        time,
        address,
        notes: typeof params.notes === 'string' ? params.notes : '',
        paymentMethod,
        bookingId: `LC-${Date.now().toString(36).toUpperCase()}`,
      },
    });
  }

  return (
    <FlowPage
      title="Cart & Checkout"
      onBack={() => router.back()}
      footer={(
        <>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.total}>{formatPrice(total)}</Text>
          </View>
          <FlowButton label="Confirm Booking" onPress={confirmBooking} disabled={walletInsufficient || !provider || !address.trim()} />
        </>
      )}
    >
      <Text style={styles.subtitle}>Review your {selection.serviceName.toLowerCase()} booking and confirm</Text>

      <FlowCard style={styles.serviceCard}>
        <ServiceImage
          name={selection.serviceName}
          categoryId={selection.categoryId}
          style={styles.serviceIcon}
        />
        <View style={styles.serviceInfo}>
          <Text style={styles.provider}>{providerName}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={13} color="#F5A623" />
            <Text style={styles.ratingText}>{provider?.rating.toFixed(1) ?? '4.7'}</Text>
            <Text style={styles.reviewText}>{provider?.reviews ? `(${provider.reviews} reviews)` : 'New provider'}</Text>
          </View>
          <Text style={styles.serviceName}>{selection.serviceName} · {servicePackage.name}</Text>
        </View>
        <Text style={styles.price}>{formatPrice(servicePackage.price)}</Text>
      </FlowCard>

      <View style={styles.sectionHeading}>
        <FlowSectionTitle>Booking Details</FlowSectionTitle>
        <Pressable onPress={() => router.back()}><Text style={styles.editText}>Edit</Text></Pressable>
      </View>
      <FlowCard style={styles.detailsCard}>
        <Detail icon="calendar-outline" label="Service Date" value={date} />
        <Detail icon="time-outline" label="Time Slot" value={`${time} - ${endTime(time)}`} />
        <Detail icon="location-outline" label="Service Address" value={address} />
      </FlowCard>

      <FlowSectionTitle>Payment Method</FlowSectionTitle>
      {walletInsufficient ? (
        <Text accessibilityRole="alert" style={styles.walletWarning}>
          Your wallet balance is ₹500. Choose another payment method to continue.
        </Text>
      ) : null}
      <View style={styles.paymentOptions}>
        <PaymentOption
          selected={paymentMethod === 'upi'}
          title="UPI"
          description="Pay using any UPI app (PhonePe, GPay, Paytm)"
          icon="qr-code-outline"
          onPress={() => setPaymentMethod('upi')}
        />
        <PaymentOption
          selected={paymentMethod === 'card'}
          title="Debit / Credit Card"
          description="Visa, Mastercard, RuPay"
          icon="card-outline"
          onPress={() => setPaymentMethod('card')}
        />
        <PaymentOption
          selected={paymentMethod === 'wallet'}
          title="LocalConnect Wallet"
          description="Pay from your LocalConnect wallet (₹500)"
          icon="wallet-outline"
          onPress={() => setPaymentMethod('wallet')}
        />
      </View>

      <FlowSectionTitle>Price Summary</FlowSectionTitle>
      <FlowCard style={styles.priceSummary}>
        <SummaryLine label="Service Amount" value={formatPrice(servicePackage.price)} />
        <SummaryLine label="Service Fee" value={formatPrice(serviceFee)} />
        <View style={styles.summaryDivider} />
        <SummaryLine label="Total Amount" value={formatPrice(total)} strong />
      </FlowCard>
    </FlowPage>
  );
}

function Detail({ icon, label, value }: { icon: 'calendar-outline' | 'time-outline' | 'location-outline'; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}><Ionicons name={icon} size={17} color="#2563EB" /></View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

function PaymentOption({
  selected,
  title,
  description,
  icon,
  onPress,
}: {
  selected: boolean;
  title: string;
  description: string;
  icon: 'qr-code-outline' | 'card-outline' | 'wallet-outline';
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.paymentOption, selected && styles.selectedPaymentOption]}
    >
      <View style={styles.paymentIcon}><Ionicons name={icon} size={20} color={selected ? '#2563EB' : colors.textMuted} /></View>
      <View style={styles.paymentInfo}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text style={styles.paymentDescription}>{description}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.radioDot} /> : null}</View>
    </Pressable>
  );
}

function SummaryLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.summaryLine}>
      <Text style={[styles.summaryLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.summaryValue, strong && styles.strong]}>{value}</Text>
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
  return `${String(hour % 12 || 12).padStart(2, '0')}:${minute} ${suffix}`;
}

const styles = StyleSheet.create({
  subtitle: { color: colors.textMuted, fontSize: 12, marginTop: -spacing.sm },
  serviceCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  serviceIcon: { width: 43, height: 43, borderRadius: radius.md },
  serviceInfo: { flex: 1, gap: 4, marginHorizontal: spacing.sm },
  provider: { color: colors.text, fontSize: 13, fontWeight: '800' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.text, fontSize: 10, fontWeight: '700' },
  reviewText: { color: colors.textMuted, fontSize: 9 },
  serviceName: { color: colors.textMuted, fontSize: 10 },
  price: { color: '#2563EB', fontSize: 12, fontWeight: '800' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editText: { color: '#2563EB', fontSize: 12, fontWeight: '700' },
  detailsCard: { gap: spacing.md },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  detailIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, backgroundColor: '#EFF6FF' },
  detailContent: { flex: 1, gap: 3 },
  detailLabel: { color: colors.textMuted, fontSize: 10 },
  detailValue: { color: colors.text, fontSize: 11, lineHeight: 16, fontWeight: '600' },
  paymentOptions: { gap: spacing.sm },
  paymentOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  selectedPaymentOption: { borderColor: '#2563EB', backgroundColor: '#F5F8FF' },
  paymentIcon: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, backgroundColor: '#F3F4F6' },
  paymentInfo: { flex: 1, gap: 3 },
  paymentTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  paymentDescription: { color: colors.textMuted, fontSize: 9, lineHeight: 13 },
  radio: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: radius.full },
  radioSelected: { borderColor: '#2563EB' },
  radioDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: '#2563EB' },
  priceSummary: { padding: spacing.md, gap: spacing.sm },
  summaryLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryLabel: { color: colors.textMuted, fontSize: 11 },
  summaryValue: { color: colors.text, fontSize: 11, fontWeight: '600' },
  strong: { color: colors.text, fontSize: 13, fontWeight: '800' },
  summaryDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { color: colors.text, fontSize: 13, fontWeight: '700' },
  total: { color: colors.text, fontSize: 18, fontWeight: '800' },
  walletWarning: { color: '#B42318', fontSize: 11 },
});
