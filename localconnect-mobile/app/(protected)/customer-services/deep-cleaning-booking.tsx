import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  DEEP_CLEANING_ADDRESS,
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
import { ProviderAvatar } from '@/features/customer-services/ProviderAvatar';
import { colors, radius, spacing } from '@/theme';

type BookingDate = {
  id: string;
  day: string;
  date: string;
  month: string;
  year: string;
};

function createBookingDates(): BookingDate[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);
    return {
      id: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      day: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date),
      date: String(date.getDate()),
      month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date),
      year: String(date.getFullYear()),
    };
  });
}

const timeSlots = ['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM'];

export default function ServiceBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ServiceFlowParams>();
  const selection = resolveServiceFlow(params);
  const providerName = typeof params.providerName === 'string' ? params.providerName : '';
  const provider = getServiceFlowProviderDetails(selection, providerName);
  const packages = getServiceFlowPackages(selection, providerName, Number(params.startingPrice));
  const dates = useMemo(createBookingDates, []);
  const [packageId, setPackageId] = useState(typeof params.packageId === 'string' ? params.packageId : 'standard');
  const [selectedDate, setSelectedDate] = useState(() => {
    const requestedDate = typeof params.dateId === 'string' ? params.dateId : '';
    return dates.some((date) => date.id === requestedDate) ? requestedDate : dates[2]?.id ?? dates[0]?.id ?? '';
  });
  const [selectedTime, setSelectedTime] = useState(typeof params.time === 'string' ? params.time : '10:00 AM');
  const [address, setAddress] = useState(
    typeof params.address === 'string'
      ? params.address
      : selection.serviceName === 'Deep Cleaning' && selection.location === 'Kurnool' ? DEEP_CLEANING_ADDRESS : '',
  );
  const [notes, setNotes] = useState(typeof params.notes === 'string' ? params.notes : '');
  const [addressError, setAddressError] = useState('');
  const selectedPackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const selectedDateDetails = dates.find((item) => item.id === selectedDate) ?? dates[0];
  const monthLabel = selectedDateDetails
    ? new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(`${selectedDateDetails.id}T12:00:00`))
    : '';

  function continueToCheckout() {
    if (!address.trim()) {
      setAddressError('Enter your service address to continue.');
      return;
    }
    if (!provider || !selectedPackage || !selectedDateDetails) return;
    router.push({
      pathname: '/(protected)/customer-services/checkout',
      params: {
        ...params,
        serviceId: selection.serviceId,
        serviceName: selection.serviceName,
        serviceDescription: selection.serviceDescription,
        categoryId: selection.categoryId,
        categoryName: selection.categoryName,
        providerName: provider.name,
        startingPrice: String(provider.startingPrice),
        rating: String(provider.rating),
        location: selection.location,
        packageId: selectedPackage.id,
        dateId: selectedDateDetails.id,
        date: `${selectedDateDetails.day}, ${selectedDateDetails.date} ${selectedDateDetails.month} ${selectedDateDetails.year}`,
        time: selectedTime,
        address: address.trim(),
        notes: notes.trim(),
      },
    });
  }

  if (!provider) {
    return (
      <FlowPage title="Provider unavailable" onBack={() => router.back()}>
        <FlowCard>
          <Text style={styles.pageSubtitle}>This provider does not currently offer {selection.serviceName} in {selection.location}.</Text>
          <FlowButton label="Back to providers" onPress={() => router.back()} />
        </FlowCard>
      </FlowPage>
    );
  }

  return (
    <FlowPage
      title="Book Service"
      onBack={() => router.back()}
      footer={(
        <>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Price Summary · {selectedPackage.name}</Text>
              <Text style={styles.summaryCaption}>{selection.serviceName}</Text>
            </View>
            <Text style={styles.total}>{formatPrice(selectedPackage.price)}</Text>
          </View>
          <FlowButton label="Continue" onPress={continueToCheckout} />
        </>
      )}
    >
      <Text style={styles.pageSubtitle}>Complete the details to schedule your {selection.serviceName} service.</Text>

      <FlowCard style={styles.providerCard}>
        <ProviderAvatar
          name={provider.name}
          imageUrl={provider.imageUrl}
          size={44}
          style={styles.providerAvatar}
        />
        <View style={styles.providerInfo}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={13} color="#F5A623" />
            <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
            <Text style={styles.ratingReviews}>{provider.reviews ? `(${provider.reviews} reviews)` : 'New provider'}</Text>
          </View>
        </View>
        <View style={styles.verified}><Ionicons name="checkmark-circle" size={15} color="#26855B" /><Text style={styles.verifiedText}>Verified</Text></View>
      </FlowCard>

      <View style={styles.section}>
        <FlowSectionTitle>Select a service package</FlowSectionTitle>
        <View style={styles.packages}>
          {packages.map((item) => {
            const selected = item.id === packageId;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setPackageId(item.id)}
                style={[styles.packageCard, selected && styles.selectedPackage]}
              >
                <View style={[styles.packageIcon, selected && styles.selectedPackageIcon]}>
                  <Ionicons name={item.id === 'standard' ? selection.icon : item.id === 'deep' ? 'layers-outline' : 'shield-checkmark-outline'} size={19} color={selected ? '#2563EB' : colors.textMuted} />
                </View>
                <View style={styles.packageInfo}>
                  <Text style={styles.packageName}>{item.name}</Text>
                  <Text style={styles.packageDescription}>{item.description}</Text>
                  <Text style={styles.packagePrice}>{formatPrice(item.price)}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.radioDot} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <FlowSectionTitle>Select a date</FlowSectionTitle>
          <Text style={styles.month}>{monthLabel}</Text>
        </View>
        <View style={styles.dateList}>
          {dates.map((item) => {
            const selected = item.id === selectedDate;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setSelectedDate(item.id)}
                style={[styles.dateItem, selected && styles.selectedDate]}
              >
                <Text style={[styles.dateDay, selected && styles.selectedDateText]}>{item.day}</Text>
                <Text style={[styles.dateNumber, selected && styles.selectedDateText]}>{item.date}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>Available time slots</FlowSectionTitle>
        <View style={styles.slotGrid}>
          {timeSlots.map((time) => {
            const selected = time === selectedTime;
            return (
              <Pressable
                key={time}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setSelectedTime(time)}
                style={[styles.slot, selected && styles.selectedSlot]}
              >
                <Text style={[styles.slotText, selected && styles.selectedSlotText]}>{time}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <FlowSectionTitle>Service address</FlowSectionTitle>
        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={18} color="#2563EB" />
          <TextInput
            accessibilityLabel="Service address"
            value={address}
            onChangeText={(value) => { setAddress(value); setAddressError(''); }}
            placeholder="Enter your full address"
            placeholderTextColor={colors.textMuted}
            style={styles.addressInput}
            multiline
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Clear address" onPress={() => setAddress('')}>
            <Ionicons name="create-outline" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        {addressError ? <Text accessibilityRole="alert" style={styles.error}>{addressError}</Text> : null}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <FlowSectionTitle>Additional notes</FlowSectionTitle>
          <Text style={styles.optional}>(Optional)</Text>
        </View>
        <TextInput
          accessibilityLabel="Additional notes"
          value={notes}
          onChangeText={setNotes}
          placeholder={`E.g., Please share any details about your ${selection.serviceName.toLowerCase()} service.`}
          placeholderTextColor={colors.textMuted}
          style={styles.notesInput}
          multiline
          maxLength={200}
          textAlignVertical="top"
        />
        <Text style={styles.characterCount}>{notes.length}/200</Text>
      </View>
    </FlowPage>
  );
}

const styles = StyleSheet.create({
  pageSubtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: -spacing.sm },
  providerCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  providerAvatar: { borderRadius: radius.md },
  providerInfo: { flex: 1, gap: 5, marginLeft: spacing.sm },
  providerName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.text, fontSize: 11, fontWeight: '700' },
  ratingReviews: { color: colors.textMuted, fontSize: 10 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  verifiedText: { color: '#26855B', fontSize: 10, fontWeight: '700' },
  section: { gap: spacing.sm },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  packages: { gap: spacing.sm },
  packageCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.md },
  selectedPackage: { borderColor: '#2563EB', backgroundColor: '#F5F8FF' },
  packageIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#F2F4F7' },
  selectedPackageIcon: { backgroundColor: '#E8F0FF' },
  packageInfo: { flex: 1, gap: 2 },
  packageName: { color: colors.text, fontSize: 12, fontWeight: '800' },
  packageDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 14 },
  packagePrice: { color: '#2563EB', fontSize: 11, fontWeight: '800', marginTop: 2 },
  radio: { width: 19, height: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: radius.full },
  radioSelected: { borderColor: '#2563EB' },
  radioDot: { width: 9, height: 9, borderRadius: radius.full, backgroundColor: '#2563EB' },
  month: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  dateList: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  dateItem: { flex: 1, minHeight: 57, alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAECF0' },
  selectedDate: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  dateDay: { color: colors.textMuted, fontSize: 9, fontWeight: '600' },
  dateNumber: { color: colors.text, fontSize: 13, fontWeight: '800' },
  selectedDateText: { color: '#FFFFFF' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: { width: '31%', minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: '#EAECF0', backgroundColor: '#FFFFFF' },
  selectedSlot: { backgroundColor: '#EFF6FF', borderColor: '#2563EB' },
  slotText: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  selectedSlotText: { color: '#2563EB' },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  addressInput: { flex: 1, color: colors.text, fontSize: 11, lineHeight: 17, padding: 0 },
  error: { color: '#B42318', fontSize: 11 },
  optional: { color: colors.textMuted, fontSize: 10 },
  notesInput: { minHeight: 76, padding: spacing.md, borderWidth: 1, borderColor: '#EAECF0', borderRadius: radius.md, backgroundColor: '#FFFFFF', color: colors.text, fontSize: 11, lineHeight: 17 },
  characterCount: { color: colors.textMuted, fontSize: 10, alignSelf: 'flex-end', marginTop: -spacing.xs },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryLabel: { color: colors.text, fontSize: 11, fontWeight: '700' },
  summaryCaption: { color: colors.textMuted, fontSize: 10, marginTop: 3 },
  total: { color: colors.text, fontSize: 18, fontWeight: '800' },
});
