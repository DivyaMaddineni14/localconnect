import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Image, Linking, Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/common/Card';
import { Screen } from '@/components/common/Screen';
import { useCustomerBookings, type BookingStatus } from '@/features/customer/customer-bookings';
import { locations } from '@/features/customer-services/catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#2563EB';
const TIMELINE_STAGES = [
  'Booking Confirmed',
  'Provider On The Way',
  'Service Started',
  'Service Completed',
];

type ScheduleOption = {
  date: string;
  time: string;
  label: string;
};

function getScheduleOptions(): ScheduleOption[] {
  return [1, 2, 3].map((offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const dateLabel = new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);
    const fullDate = new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    const time = offset === 2 ? '10:00 AM' : '2:30 PM';
    return { date: fullDate, time, label: `${dateLabel} · ${time}` };
  });
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN')}`;
}

function statusColors(status: BookingStatus) {
  if (status === 'Confirmed') return { bg: '#E8F6ED', text: '#27834A' };
  if (status === 'Pending') return { bg: '#EFF6FF', text: '#1D4ED8' };
  if (status === 'Cancelled') return { bg: '#FDECEC', text: '#B94343' };
  return { bg: '#F1F3F4', text: '#64748B' };
}

export default function BookingDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = Array.isArray(params.bookingId) ? params.bookingId[0] : params.bookingId;
  const booking = useCustomerBookings((state) =>
    state.bookings.find((item) => item.bookingId === bookingId),
  );
  const cancelBooking = useCustomerBookings((state) => state.cancelBooking);
  const rescheduleBooking = useCustomerBookings((state) => state.rescheduleBooking);
  const [providerImageFailed, setProviderImageFailed] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [rating, setRating] = useState(0);
  const scheduleOptions = useMemo(getScheduleOptions, []);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(protected)/customer/bookings');
  }

  if (!booking) {
    return (
      <Screen
        title="Booking Details"
        showNotifications={false}
        onBackPress={goBack}
      >
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="document-text-outline" size={27} color={ACCENT} />
          </View>
          <Text style={styles.emptyTitle}>Booking not found</Text>
          <Text style={styles.body}>
            {bookingId ? `We couldn't find booking ${bookingId}.` : 'No booking ID was provided.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={goBack}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Back to bookings</Text>
          </Pressable>
        </Card>
      </Screen>
    );
  }

  const badge = statusColors(booking.status);
  const currentStage = booking.status === 'Pending' ? 0
    : booking.status === 'Confirmed' ? 1
      : booking.status === 'Completed' ? TIMELINE_STAGES.length
        : -1;

  function onCancelBooking() {
    Alert.alert(
      'Cancel booking?',
      `Cancel ${booking?.bookingId}? This cannot be undone.`,
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => {
            cancelBooking(booking?.bookingId ?? '');
            toast.success('Booking cancelled.');
          },
        },
      ],
    );
  }

  function onReschedule() {
    if (selectedSchedule === null) return;
    const option = scheduleOptions[selectedSchedule];
    if (!option) return;
    rescheduleBooking(booking?.bookingId ?? '', option.date, option.time, `${option.date}, ${option.time}`);
    setRescheduleOpen(false);
    setSelectedSchedule(null);
    toast.success('Booking rescheduled.');
  }

  async function openContact(method: 'tel' | 'sms') {
    try {
      const url = method === 'tel'
        ? `tel:${booking?.providerPhone ?? ''}`
        : `sms:${booking?.providerPhone ?? ''}?body=${encodeURIComponent(`Hi ${booking?.provider ?? ''}, I'm contacting you about booking ${booking?.bookingId ?? ''}.`)}`;
      await Linking.openURL(url);
    } catch {
      toast.error(method === 'tel' ? 'Unable to open the phone app.' : 'Unable to open the messaging app.');
    }
  }

  async function shareBooking() {
    try {
      await Share.share({
        message: `LocalConnect booking ${booking?.bookingId ?? ''}: ${booking?.service ?? ''} with ${booking?.provider ?? ''} · ${booking?.schedule ?? ''}`,
      });
    } catch {
      toast.error('Unable to share this booking right now.');
    }
  }

  function rebookService() {
    const location = locations.find((city) => booking?.address.toLowerCase().includes(city.toLowerCase())) ?? 'Kurnool';
    if (booking?.service.toLowerCase().includes('deep cleaning')) {
      router.push({
        pathname: '/(protected)/customer-services/deep-cleaning-providers',
        params: { providerName: booking.provider, location },
      });
      return;
    }
    router.push({
      pathname: '/(protected)/customer-services/providers',
      params: {
        categoryId: booking?.categoryId ?? '',
        serviceName: booking?.service ?? '',
        description: booking?.description ?? '',
        providerName: booking?.provider ?? '',
        location,
      },
    });
  }

  function submitReview() {
    if (rating === 0) {
      toast.info('Select a star rating before submitting.');
      return;
    }
    setReviewOpen(false);
    toast.success('Thanks for rating your service.');
  }

  return (
    <Screen
      title="Booking Details"
      showNotifications={false}
      onBackPress={goBack}
    >
      <Card style={styles.serviceCard}>
        <View style={styles.serviceImage}>
          <ServiceImage
            name={booking.service}
            categoryId={booking.categoryId}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={styles.serviceHeading}>
          <Text style={styles.serviceName}>{booking.service}</Text>
          <Text style={styles.bookingId}>{booking.bookingId}</Text>
          <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusText, { color: badge.text }]}>{booking.status}</Text>
          </View>
          <View style={styles.scheduleRow}>
            <Ionicons name="calendar-outline" size={14} color={ACCENT} />
            <Text style={styles.scheduleText}>{booking.scheduleDate} · {booking.scheduleTime}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Share booking"
          onPress={shareBooking}
          hitSlop={8}
          style={styles.shareButton}
        >
          <Ionicons name="share-social-outline" size={19} color={colors.textMuted} />
        </Pressable>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Your provider</Text>
        <View style={styles.providerRow}>
          <View style={styles.providerImage}>
            {booking.providerImage && !providerImageFailed ? (
              <Image
                source={{ uri: booking.providerImage }}
                onError={() => setProviderImageFailed(true)}
                style={styles.providerImageFill}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={23} color={ACCENT} />
            )}
          </View>
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>{booking.provider}</Text>
            <View style={styles.providerRating}>
              <Ionicons name="star" size={14} color="#E5A121" />
              <Text style={styles.ratingText}>{booking.providerRating.toFixed(1)}</Text>
              <Text style={styles.body}>({booking.providerReviews} reviews)</Text>
            </View>
          </View>
        </View>
        {booking.providerPhone ? <View style={styles.contactRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => void openContact('tel')}
            style={({ pressed }) => [styles.contactButton, pressed && styles.pressed]}
          >
            <Ionicons name="call-outline" size={17} color={ACCENT} />
            <Text style={styles.contactText}>Call</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void openContact('sms')}
            style={({ pressed }) => [styles.contactButton, pressed && styles.pressed]}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={17} color={ACCENT} />
            <Text style={styles.contactText}>Message</Text>
          </Pressable>
        </View> : <Text style={styles.body}>Contact details will be shared after the provider confirms your booking.</Text>}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Service information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Service</Text>
          <Text style={styles.infoValue}>{booking.service}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Package</Text>
          <Text style={styles.infoValue}>{booking.packageName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Quantity</Text>
          <Text style={styles.infoValue}>{booking.quantity}</Text>
        </View>
        <Text style={styles.description}>{booking.description}</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Booking progress</Text>
        {booking.status === 'Cancelled' ? (
          <View style={styles.cancelledNotice}>
            <Ionicons name="close-circle" size={19} color="#B94343" />
            <Text style={styles.cancelledText}>This booking was cancelled. No further service steps are scheduled.</Text>
          </View>
        ) : null}
        <View style={styles.timeline}>
          {TIMELINE_STAGES.map((stage, index) => {
            const completed = booking.status !== 'Cancelled' && index < currentStage;
            const current = booking.status !== 'Cancelled' && index === currentStage;
            const stageData = booking.timeline.find((item) => item.title === stage);
            return (
              <View key={stage} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View style={[
                    styles.timelineIcon,
                    completed && styles.timelineCompleted,
                    current && styles.timelineCurrent,
                  ]}>
                    <Ionicons
                      name={completed ? 'checkmark' : current ? 'ellipse' : 'ellipse-outline'}
                      size={current ? 11 : 16}
                      color={completed || current ? '#FFFFFF' : '#AEB6BD'}
                    />
                  </View>
                  {index < TIMELINE_STAGES.length - 1 ? (
                    <View style={[styles.timelineLine, completed && styles.timelineLineCompleted]} />
                  ) : null}
                </View>
                <View style={styles.timelineCopy}>
                  <Text style={[
                    styles.timelineTitle,
                    current && styles.timelineTitleCurrent,
                    !completed && !current && styles.timelineTitlePending,
                  ]}>
                    {stage}
                  </Text>
                  {stageData?.dateTime ? <Text style={styles.timelineTime}>{stageData.dateTime}</Text> : null}
                  {current ? (
                    <Text style={styles.timelineTime}>
                      {booking.status === 'Pending' ? 'Waiting for provider confirmation' : 'Upcoming'}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Service address</Text>
        <View style={styles.addressRow}>
          <View style={styles.addressIcon}>
            <Ionicons name="location" size={20} color={ACCENT} />
          </View>
          <View style={styles.addressInfo}>
            <Text style={styles.customerName}>{booking.customerName}</Text>
            <Text style={styles.addressText}>{booking.address}</Text>
            <Text style={styles.phoneText}>{booking.customerPhone}</Text>
          </View>
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Payment summary</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Service price</Text>
          <Text style={styles.infoValue}>{formatCurrency(booking.servicePrice)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Additional charges</Text>
          <Text style={styles.infoValue}>{formatCurrency(booking.additionalCharges)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Discount</Text>
          <Text style={styles.discountValue}>−{formatCurrency(booking.discount)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total amount</Text>
          <Text style={styles.totalAmount}>{formatCurrency(booking.totalPrice)}</Text>
        </View>
        <View style={styles.paymentInfo}>
          <View style={styles.paymentMethod}>
            <Ionicons name="card-outline" size={17} color={colors.textMuted} />
            <Text style={styles.infoLabel}>{booking.paymentMethod}</Text>
          </View>
          <Text style={[
            styles.paymentStatus,
            booking.paymentStatus === 'Paid' ? styles.paidStatus : null,
          ]}>
            {booking.paymentStatus}
          </Text>
        </View>
      </Card>

      {booking.status === 'Cancelled' ? (
        <View style={styles.cancelledFooter}>
          <Text style={styles.cancelledFooterText}>Cancellation information</Text>
          <Text style={styles.body}>This booking has been cancelled and the provider has been notified.</Text>
          <Pressable onPress={rebookService} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Rebook service</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : null}

      {booking.status === 'Pending' && booking.cancellationAllowed ? (
        <Pressable onPress={onCancelBooking} style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>Cancel booking</Text>
        </Pressable>
      ) : null}

      {booking.status === 'Confirmed' ? (
        <View style={styles.actionRow}>
          {booking.rescheduleAllowed ? (
            <Pressable onPress={() => setRescheduleOpen(true)} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Reschedule</Text>
            </Pressable>
          ) : null}
          {booking.cancellationAllowed ? (
            <Pressable onPress={onCancelBooking} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel booking</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {booking.status === 'Completed' ? (
        <View style={styles.actionRow}>
          <Pressable onPress={rebookService} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Rebook service</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </Pressable>
          <Pressable onPress={() => setReviewOpen(true)} style={styles.reviewButton}>
            <Ionicons name="star-outline" size={17} color={ACCENT} />
            <Text style={styles.reviewButtonText}>Rate & Review</Text>
          </Pressable>
        </View>
      ) : null}

      <Modal
        visible={rescheduleOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setRescheduleOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reschedule booking</Text>
              <Pressable accessibilityRole="button" onPress={() => setRescheduleOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.body}>Choose a new date and time.</Text>
            {scheduleOptions.map((option, index) => (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedSchedule === index }}
                onPress={() => setSelectedSchedule(index)}
                style={[styles.scheduleOption, selectedSchedule === index && styles.scheduleOptionSelected]}
              >
                <Text style={[styles.scheduleOptionText, selectedSchedule === index && styles.scheduleOptionTextSelected]}>
                  {option.label}
                </Text>
                {selectedSchedule === index ? <Ionicons name="checkmark-circle" size={18} color={ACCENT} /> : null}
              </Pressable>
            ))}
            <Pressable
              accessibilityRole="button"
              disabled={selectedSchedule === null}
              onPress={onReschedule}
              style={[styles.primaryButton, selectedSchedule === null && styles.disabledButton]}
            >
              <Text style={styles.primaryButtonText}>Confirm new time</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={reviewOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReviewOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Rate your service</Text>
              <Pressable accessibilityRole="button" onPress={() => setReviewOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.body}>How was your experience with {booking.provider}?</Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  accessibilityRole="button"
                  accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
                  accessibilityState={{ selected: rating === star }}
                  onPress={() => setRating(star)}
                  hitSlop={5}
                >
                  <Ionicons name={rating >= star ? 'star' : 'star-outline'} size={34} color="#E5A121" />
                </Pressable>
              ))}
            </View>
            <Pressable onPress={submitReview} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Submit rating</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  serviceCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.md },
  serviceImage: { width: 82, height: 82, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#EFF6FF' },
  serviceHeading: { flex: 1, gap: 4 },
  serviceName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  bookingId: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, marginTop: 1 },
  statusText: { fontSize: 10, fontWeight: '800' },
  scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  scheduleText: { flex: 1, color: colors.textMuted, fontSize: 11 },
  shareButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  card: { gap: spacing.md, padding: spacing.lg },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  providerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  providerImage: { width: 52, height: 52, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#EFF6FF' },
  providerImageFill: { width: '100%', height: '100%' },
  providerInfo: { flex: 1, gap: 5 },
  providerName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  providerRating: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ratingText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  contactRow: { flexDirection: 'row', gap: spacing.sm },
  contactButton: { flex: 1, minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderWidth: 1, borderColor: '#F6D2B7', borderRadius: radius.md, backgroundColor: '#F8FAFC' },
  contactText: { color: ACCENT, fontSize: 13, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  infoLabel: { color: colors.textMuted, fontSize: 12 },
  infoValue: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '700', textAlign: 'right' },
  description: { color: colors.textMuted, fontSize: 12, lineHeight: 19, paddingTop: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  timeline: { paddingTop: spacing.xs },
  timelineRow: { minHeight: 58, flexDirection: 'row', gap: spacing.md },
  timelineRail: { width: 24, alignItems: 'center' },
  timelineIcon: { width: 24, height: 24, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF0F2' },
  timelineCompleted: { backgroundColor: '#2DA45A' },
  timelineCurrent: { backgroundColor: ACCENT },
  timelineLine: { width: 2, flex: 1, minHeight: 29, backgroundColor: '#E4E7E9' },
  timelineLineCompleted: { backgroundColor: '#2DA45A' },
  timelineCopy: { flex: 1, paddingTop: 3, gap: 4 },
  timelineTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  timelineTitleCurrent: { color: ACCENT },
  timelineTitlePending: { color: '#A6AEB5' },
  timelineTime: { color: colors.textMuted, fontSize: 11 },
  cancelledNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, backgroundColor: '#FFF3F3', borderRadius: radius.md, padding: spacing.md },
  cancelledText: { flex: 1, color: '#9E3B3B', fontSize: 12, lineHeight: 18 },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  addressIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' },
  addressInfo: { flex: 1, gap: 5 },
  customerName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  addressText: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  phoneText: { color: ACCENT, fontSize: 12, fontWeight: '600' },
  discountValue: { color: '#27834A', fontSize: 12, fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
  totalLabel: { color: colors.text, fontSize: 14, fontWeight: '800' },
  totalAmount: { color: ACCENT, fontSize: 17, fontWeight: '800' },
  paymentInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xs },
  paymentMethod: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  paymentStatus: { color: '#1E40AF', backgroundColor: '#EFF6FF', borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 5, fontSize: 10, fontWeight: '700' },
  paidStatus: { color: '#27834A', backgroundColor: '#E8F6ED' },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  primaryButton: { minHeight: 48, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.md, backgroundColor: '#1D2935', paddingHorizontal: spacing.md },
  primaryButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  cancelButton: { minHeight: 46, flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1CACA', borderRadius: radius.md, backgroundColor: '#FFFFFF', paddingHorizontal: spacing.md },
  cancelButtonText: { color: '#B94343', fontSize: 13, fontWeight: '700' },
  reviewButton: { minHeight: 48, flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderWidth: 1, borderColor: '#F6D2B7', borderRadius: radius.md, backgroundColor: '#F8FAFC' },
  reviewButtonText: { color: ACCENT, fontSize: 13, fontWeight: '700' },
  cancelledFooter: { gap: spacing.sm },
  cancelledFooterText: { color: colors.text, fontSize: 14, fontWeight: '800' },
  emptyCard: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  emptyIcon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF', borderRadius: radius.full },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  body: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  secondaryButton: { minHeight: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: '#1D2935' },
  secondaryButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  modalCard: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xxl, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: '#FFFFFF' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  scheduleOption: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  scheduleOptionSelected: { borderColor: ACCENT, backgroundColor: '#EFF6FF' },
  scheduleOptionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  scheduleOptionTextSelected: { color: ACCENT },
  disabledButton: { opacity: 0.45 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.md },
  pressed: { opacity: 0.75 },
});
