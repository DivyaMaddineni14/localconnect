import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { LocalOnlyNotice, ProfilePage, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { useProfileData, type ProfileNotification } from '@/features/customer/profile-store';
import { colors, radius, spacing } from '@/theme';

type NotificationFilter = 'All' | 'Unread';

const TINTS: Record<ProfileNotification['kind'], { color: string; bg: string }> = {
  booking: { color: '#29834D', bg: '#E8F6ED' },
  provider: { color: '#438BC0', bg: '#E8F3FB' },
  reminder: { color: '#B95719', bg: '#FFF1E5' },
  completed: { color: '#5CA878', bg: '#EAF5ED' },
  offer: { color: PROFILE_ACCENT, bg: '#FFF1E5' },
  payment: { color: '#8B6FC0', bg: '#F1ECF8' },
};

function formatCreatedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default function ProfileNotificationsScreen() {
  const router = useRouter();
  const notifications = useProfileData((state) => state.notifications);
  const markRead = useProfileData((state) => state.markNotificationRead);
  const markAllRead = useProfileData((state) => state.markAllNotificationsRead);
  const deleteNotification = useProfileData((state) => state.deleteNotification);
  const [filter, setFilter] = useState<NotificationFilter>('All');
  const visible = useMemo(
    () => filter === 'All' ? notifications : notifications.filter((item) => item.unread),
    [filter, notifications],
  );

  function openNotification(notification: ProfileNotification) {
    markRead(notification.id);
    if (notification.bookingId) {
      router.push({
        pathname: '/(protected)/customer-services/booking-details',
        params: { bookingId: notification.bookingId },
      });
    } else if (notification.kind === 'offer') {
      router.push('/(protected)/customer-services/offer-details');
    }
  }

  return (
    <ProfilePage title="Notifications">
      <LocalOnlyNotice>
        Preview notifications are stored only for this app session. Live notification APIs are not connected.
      </LocalOnlyNotice>
      <View style={styles.toolbar}>
        <View style={styles.tabs}>
          {(['All', 'Unread'] as const).map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === item }}
              onPress={() => setFilter(item)}
              style={[styles.tab, filter === item && styles.tabActive]}
            >
              <Text style={[styles.tabText, filter === item && styles.tabTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={!notifications.some((item) => item.unread)}
          onPress={markAllRead}
          style={({ pressed }) => [styles.markAll, pressed && styles.pressed]}
        >
          <Text style={styles.markAllText}>Mark all read</Text>
        </Pressable>
      </View>

      {visible.length === 0 ? (
        <EmptyState
          icon="notifications-off-outline"
          title={filter === 'Unread' ? 'No unread notifications' : 'No notifications yet'}
          message="Booking and account updates will appear here."
          accentColor={PROFILE_ACCENT}
          accentSoftColor="#FFF1E5"
        />
      ) : (
        <View style={styles.list}>
          {visible.map((notification) => {
            const tint = TINTS[notification.kind];
            return (
              <Card key={notification.id} style={[styles.card, notification.unread && styles.unreadCard]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${notification.title}. ${notification.description}${notification.unread ? '. Unread' : ''}`}
                  onPress={() => openNotification(notification)}
                  style={({ pressed }) => [styles.notificationBody, pressed && styles.pressed]}
                >
                  <View style={[styles.iconWrap, { backgroundColor: tint.bg }]}>
                    <Ionicons name={notification.icon} size={21} color={tint.color} />
                  </View>
                  <View style={styles.content}>
                    <View style={styles.titleRow}>
                      <Text style={styles.title}>{notification.title}</Text>
                      {notification.unread ? <View style={styles.unreadDot} /> : null}
                    </View>
                    <Text style={styles.description}>{notification.description}</Text>
                    <Text style={styles.time}>{formatCreatedAt(notification.createdAt)}</Text>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${notification.title}`}
                  hitSlop={8}
                  onPress={() => deleteNotification(notification.id)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}
    </ProfilePage>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  tabs: { flexDirection: 'row', padding: 3, borderRadius: radius.full, backgroundColor: '#F6F7F8' },
  tab: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
  tabActive: { backgroundColor: PROFILE_ACCENT },
  tabText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#FFFFFF' },
  markAll: { paddingVertical: spacing.sm },
  markAllText: { color: PROFILE_ACCENT, fontSize: 11, fontWeight: '700' },
  list: { gap: spacing.sm },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md },
  unreadCard: { borderColor: '#F7C99F', backgroundColor: '#FFFBF7' },
  notificationBody: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  content: { flex: 1, gap: 5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  title: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '800' },
  unreadDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: PROFILE_ACCENT },
  description: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  time: { color: colors.inactive, fontSize: 10 },
  deleteButton: { width: 28, height: 30, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
