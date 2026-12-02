import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { colors, radius, spacing } from '@/theme';

type BookingStatus = 'new' | 'accepted' | 'in_progress' | 'completed';

interface BookingRequest {
  id: string;
  service: string;
  customer: string;
  schedule: string;
  distance: string;
  estimate: string;
  status: BookingStatus;
  startsInMinutes: number;
  suggestedTime?: string;
}

const initialBookings: BookingRequest[] = [
  {
    id: 'LC-1028',
    service: 'AC repair',
    customer: 'Priya K.',
    schedule: 'Today, 2:30 PM',
    distance: '2.1 km',
    estimate: '₹899',
    status: 'new',
    startsInMinutes: 90,
  },
  {
    id: 'LC-1021',
    service: 'Plumbing',
    customer: 'Arun S.',
    schedule: 'Tomorrow, 10 AM',
    distance: '3.0 km',
    estimate: '₹499',
    status: 'new',
    startsInMinutes: 1140,
  },
  {
    id: 'LC-1016',
    service: 'AC installation',
    customer: 'Meera R.',
    schedule: 'Today, 6:00 PM',
    distance: '1.4 km',
    estimate: '₹1,499',
    status: 'accepted',
    startsInMinutes: 300,
  },
  {
    id: 'LC-1012',
    service: 'Fan installation',
    customer: 'Vikram T.',
    schedule: 'Today, 4:00 PM',
    distance: '0.8 km',
    estimate: '₹649',
    status: 'in_progress',
    startsInMinutes: 180,
  },
  {
    id: 'LC-1004',
    service: 'AC maintenance',
    customer: 'Sneha M.',
    schedule: 'Yesterday, 11:00 AM',
    distance: '2.6 km',
    estimate: '₹399',
    status: 'completed',
    startsInMinutes: -1440,
  },
];

const filters: { key: BookingStatus; label: string }[] = [
  { key: 'new', label: 'New' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'completed', label: 'Completed' },
];

const statusLabels: Record<BookingStatus, string> = {
  new: 'New request',
  accepted: 'Accepted',
  in_progress: 'In progress',
  completed: 'Completed',
};

const suggestOptions = ['9:00 AM', '12:00 PM', '4:00 PM', '8:00 PM'];

function formatLeadTime(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

interface LastAction {
  message: string;
  booking: BookingRequest;
}

export default function ProviderBookingsScreen() {
  const [bookings, setBookings] = useState<BookingRequest[]>(initialBookings);
  const [activeFilter, setActiveFilter] = useState<BookingStatus>('new');
  const [refreshing, setRefreshing] = useState(false);
  const [lastAction, setLastAction] = useState<LastAction | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    };
  }, []);

  const showFeedback = (message: string, booking: BookingRequest) => {
    setLastAction({ message, booking });
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setLastAction(null), 5000);
  };

  const changeStatus = (booking: BookingRequest, status: BookingStatus, message: string) => {
    setBookings((current) =>
      current.map((item) => (item.id === booking.id ? { ...item, status } : item)),
    );
    showFeedback(message, booking);
  };

  const undoLastAction = () => {
    if (!lastAction) return;
    setBookings((current) =>
      current.map((item) =>
        item.id === lastAction.booking.id
          ? { ...item, status: lastAction.booking.status }
          : item,
      ),
    );
    setActiveFilter(lastAction.booking.status);
    setLastAction(null);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const suggestTime = (booking: BookingRequest) => {
    Alert.alert(
      'Suggest a new time',
      `Propose an alternative slot to ${booking.customer}.`,
      [
        ...suggestOptions.map((slot) => ({
          text: slot,
          onPress: () => {
            setBookings((current) =>
              current.map((item) =>
                item.id === booking.id ? { ...item, suggestedTime: slot } : item,
              ),
            );
            showFeedback(`Suggested ${slot} to ${booking.customer}`, booking);
          },
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ],
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    setLastAction(null);
    refreshTimeoutRef.current = setTimeout(() => {
      setBookings(initialBookings.map((booking) => ({ ...booking })));
      setRefreshing(false);
    }, 900);
  };

  const visibleBookings = bookings
    .filter((booking) => booking.status === activeFilter)
    .sort((a, b) =>
      activeFilter === 'new' ? a.startsInMinutes - b.startsInMinutes : 0,
    );

  const pendingEarnings = bookings
    .filter((booking) => booking.status === 'new')
    .reduce((total, booking) => total + Number(booking.estimate.replace(/[^\d]/g, '')), 0);

  return (
    <Screen
      title="Booking requests"
      subtitle="Review and manage customer requests"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {filters.map((filter) => {
          const isActive = filter.key === activeFilter;
          const count = bookings.filter((booking) => booking.status === filter.key).length;

          return (
            <Pressable
              key={filter.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => setActiveFilter(filter.key)}
              style={({ pressed }) => [
                styles.chip,
                isActive ? styles.chipActive : styles.chipInactive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.chipLabel, { color: isActive ? colors.surface : colors.textMuted }]}>
                {filter.label} {count}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {lastAction ? (
        <View style={styles.feedbackBar}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.feedbackText} numberOfLines={1}>
            {lastAction.message}
          </Text>
          <Pressable accessibilityRole="button" onPress={undoLastAction} hitSlop={8}>
            <Text style={styles.feedbackAction}>UNDO</Text>
          </Pressable>
        </View>
      ) : null}

      {activeFilter === 'new' && visibleBookings.length > 0 ? (
        <Text style={styles.summary}>
          ₹{pendingEarnings.toLocaleString('en-IN')} potential earnings from{' '}
          {visibleBookings.length} open {visibleBookings.length === 1 ? 'request' : 'requests'}
        </Text>
      ) : null}

      {visibleBookings.length === 0 ? (
        <EmptyState
          icon="mail-unread-outline"
          title="Nothing here yet"
          message={`No ${statusLabels[activeFilter].toLowerCase()} bookings right now.`}
        />
      ) : (
        visibleBookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            onAccept={() =>
              changeStatus(booking, 'accepted', `Accepted ${booking.service} for ${booking.customer}`)
            }
            onReject={() =>
              changeStatus(booking, 'completed', `Declined ${booking.id} and notified ${booking.customer}`)
            }
            onSuggest={() => suggestTime(booking)}
          />
        ))
      )}
    </Screen>
  );
}

function BookingCard({
  booking,
  onAccept,
  onReject,
  onSuggest,
}: {
  booking: BookingRequest;
  onAccept: () => void;
  onReject: () => void;
  onSuggest: () => void;
}) {
  const isNew = booking.status === 'new';
  const isUrgent = isNew && booking.startsInMinutes <= 120;

  return (
    <Card style={styles.bookingCard}>
      <View style={styles.titleRow}>
        <Text style={styles.bookingTitle}>
          {booking.service} • {booking.id}
        </Text>
        {isNew && (isUrgent || booking.suggestedTime) ? (
          <View style={[styles.urgencyPill, booking.suggestedTime ? styles.suggestedPill : null]}>
            <Ionicons
              name={booking.suggestedTime ? 'time-outline' : 'alarm-outline'}
              size={12}
              color={booking.suggestedTime ? colors.brand : colors.warning}
            />
            <Text
              style={[
                styles.urgencyLabel,
                { color: booking.suggestedTime ? colors.brand : colors.warning },
              ]}
            >
              {booking.suggestedTime
                ? `Sent ${booking.suggestedTime}`
                : `In ${formatLeadTime(booking.startsInMinutes)}`}
            </Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.bookingMeta}>
        {booking.customer} • {booking.schedule} • {booking.distance}
      </Text>
      <Text style={styles.estimate}>
        Estimate <Text style={styles.estimateValue}>{booking.estimate}</Text>
      </Text>

      {isNew ? (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Accept ${booking.service} booking ${booking.id}`}
            onPress={onAccept}
            style={({ pressed }) => [styles.actionButton, styles.acceptButton, pressed && styles.pressed]}
          >
            <Text style={[styles.actionLabel, { color: colors.surface }]}>Accept</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reject ${booking.id}`}
            onPress={onReject}
            style={({ pressed }) => [styles.actionButton, styles.rejectButton, pressed && styles.pressed]}
          >
            <Text style={[styles.actionLabel, { color: colors.danger }]}>Reject</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Suggest a new time for ${booking.id}`}
            onPress={onSuggest}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <Ionicons name="swap-horizontal" size={18} color={colors.brand} />
          </Pressable>
        </View>
      ) : (
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor:
                booking.status === 'completed'
                  ? colors.brandSoft
                  : booking.status === 'accepted'
                    ? colors.successSoft
                    : colors.warningSoft,
            },
          ]}
        >
          <Text
            style={[
              styles.statusPillLabel,
              {
                color:
                  booking.status === 'completed'
                    ? colors.brand
                    : booking.status === 'accepted'
                      ? colors.success
                      : colors.warning,
              },
            ]}
          >
            {statusLabels[booking.status]}
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  filterScroll: { flexGrow: 0, flexShrink: 0, marginHorizontal: -spacing.lg },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chipActive: { backgroundColor: colors.brand },
  chipInactive: { backgroundColor: colors.border },
  chipLabel: { fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.75 },
  feedbackBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  feedbackText: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.surface },
  feedbackAction: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.successSoft,
    letterSpacing: 0.6,
  },
  summary: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginTop: -spacing.xs },
  bookingCard: { padding: spacing.lg, gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bookingTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  urgencyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.full,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
  },
  suggestedPill: { backgroundColor: colors.brandSoft },
  urgencyLabel: { fontSize: 11, fontWeight: '700' },
  bookingMeta: { fontSize: 13, color: colors.textMuted },
  estimate: { fontSize: 13, fontWeight: '700', color: colors.text },
  estimateValue: { fontWeight: '800' },
  actions: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  acceptButton: { backgroundColor: colors.success },
  rejectButton: { backgroundColor: colors.dangerSoft },
  iconButton: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.brandSoft,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  statusPillLabel: { fontSize: 12, fontWeight: '700' },
});

