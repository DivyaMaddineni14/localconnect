import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { colors, radius, spacing } from '@/theme';
import { useCustomerBookings, type BookingStatus, type CustomerBooking } from '@/features/customer/customer-bookings';

const ACCENT = '#EF741D';

type Tab = 'All' | 'Pending' | 'Upcoming' | 'Completed';

const TABS: Tab[] = ['All', 'Pending', 'Upcoming', 'Completed'];

const STATUS_STYLE: Record<BookingStatus, { bg: string; fg: string }> = {
  Confirmed: { bg: colors.successSoft, fg: colors.success },
  Pending: { bg: colors.warningSoft, fg: colors.warning },
  Completed: { bg: '#f1f5f9', fg: colors.textMuted },
  Cancelled: { bg: colors.dangerSoft, fg: colors.danger },
};

const STATUS_STEPS = [
  { icon: 'checkmark-circle' as const, label: 'Provider accepted' },
  { icon: 'navigate' as const, label: 'On the way' },
  { icon: 'construct' as const, label: 'Service started' },
  { icon: 'flag' as const, label: 'Completed' },
];

export default function CustomerBookingsScreen() {
  const [tab, setTab] = useState<Tab>('All');
  const [refreshing, setRefreshing] = useState(false);
  const bookings = useCustomerBookings((state) => state.bookings);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  const visible = bookings.filter((booking) => {
    if (tab === 'All') return true;
    if (tab === 'Pending') return booking.status === 'Pending';
    if (tab === 'Upcoming') return booking.status === 'Confirmed';
    return booking.status === 'Completed';
  });

  return (
    <Screen
      title="My bookings"
      subtitle="Track requests and upcoming visits"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={ACCENT}
          colors={[ACCENT]}
        />
      }
    >
      <View style={styles.tabs}>
        {TABS.map((item) => {
          const active = tab === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              onPress={() => setTab(item)}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && styles.tabPressed,
              ]}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.list}>
        {visible.map((booking) => (
          <BookingCard key={booking.bookingId} booking={booking} />
        ))}
      </View>

      <Card style={styles.statusCard}>
        <Text style={styles.statusTitle}>Booking status updates</Text>
        <View style={styles.steps}>
          {STATUS_STEPS.map((step, index) => (
            <View key={step.label} style={styles.stepWrap}>
              <View style={styles.step}>
                <Ionicons name={step.icon} size={16} color={ACCENT} />
                <Text style={styles.stepLabel}>{step.label}</Text>
              </View>
              {index < STATUS_STEPS.length - 1 ? (
                <Ionicons name="chevron-forward" size={14} color={colors.inactive} />
              ) : null}
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

function BookingCard({ booking }: { booking: CustomerBooking }) {
  const router = useRouter();
  const badge = STATUS_STYLE[booking.status];

  return (
    <Card style={styles.bookingCard}>
      <View style={styles.bookingTop}>
        <View style={[styles.serviceIcon, { backgroundColor: `${booking.tint}1F` }]}>
          <Ionicons name={booking.icon} size={20} color={booking.tint} />
        </View>
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName} numberOfLines={1}>{booking.service}</Text>
          <Text style={styles.bookingId}>{booking.bookingId}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeLabel, { color: badge.fg }]}>{booking.status}</Text>
        </View>
      </View>

      <View style={styles.bookingMeta}>
        <Ionicons name="calendar-outline" size={15} color={colors.inactive} />
        <Text style={styles.metaText}>{booking.schedule}</Text>
        <Text style={styles.metaDot}>•</Text>
        <Text style={styles.metaText} numberOfLines={1}>{booking.provider}</Text>
      </View>

      <View style={styles.bookingFooter}>
        <Text style={styles.price}>₹{booking.totalPrice}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View details for booking ${booking.bookingId}`}
          onPress={() => router.push({
            pathname: '/(protected)/customer-services/booking-details',
            params: { bookingId: booking.bookingId },
          })}
          style={({ pressed }) => [styles.detailsLink, pressed && styles.tabPressed]}
        >
          <Text style={styles.detailsText}>View details</Text>
          <Ionicons name="chevron-forward" size={14} color={ACCENT} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: '#F6F7F8',
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: ACCENT,
    shadowColor: ACCENT,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabPressed: { opacity: 0.8 },
  tabLabel: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  tabLabelActive: { color: colors.surface },
  list: { gap: spacing.md },
  bookingCard: { gap: spacing.sm, padding: spacing.lg },
  bookingTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  serviceIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInfo: { flex: 1, gap: 1 },
  serviceName: { fontSize: 15, fontWeight: '700', color: colors.text },
  bookingId: { fontSize: 12, fontWeight: '600', color: colors.inactive },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  badgeLabel: { fontSize: 12, fontWeight: '700' },
  bookingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: { fontSize: 13, color: colors.textMuted, flexShrink: 1 },
  metaDot: { fontSize: 13, color: colors.inactive },
  bookingFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  price: { fontSize: 16, fontWeight: '800', color: ACCENT },
  detailsLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailsText: { fontSize: 13, fontWeight: '700', color: ACCENT },
  statusCard: {
    backgroundColor: '#FFF8F0',
    borderColor: '#FCE6D5',
    gap: spacing.md,
  },
  statusTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  steps: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs },
  stepWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  step: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepLabel: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
});

