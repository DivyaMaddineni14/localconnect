import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/common/Card';
import { Screen } from '@/components/common/Screen';
import { colors, radius, spacing } from '@/theme';
import { useAuthStore } from '@/store/auth-store';

type NotificationItem = {
  id: number;
  icon: 'calendar' | 'shield-checkmark' | 'star' | 'wallet';
  title: string;
  message: string;
  time: string;
  unread: boolean;
  tint: string;
  category: string;
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    icon: 'calendar',
    title: 'Booking confirmed',
    message: 'Bright Electrical accepted your AC service booking.',
    time: '10 min ago',
    unread: true,
    tint: '#0ea5e9',
    category: 'Booking',
  },
  {
    id: 2,
    icon: 'wallet',
    title: 'Payment received',
    message: 'Your payment of ₹899 was processed successfully.',
    time: '2 hours ago',
    unread: true,
    tint: '#22c55e',
    category: 'Payment',
  },
  {
    id: 3,
    icon: 'star',
    title: 'Rate your service',
    message: 'How was your recent plumbing service?',
    time: 'Yesterday',
    unread: false,
    tint: '#f59e0b',
    category: 'Review',
  },
  {
    id: 4,
    icon: 'shield-checkmark',
    title: 'Profile update',
    message: 'Your account details were updated successfully.',
    time: '3 days ago',
    unread: false,
    tint: '#8b5cf6',
    category: 'Account',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [tab, setTab] = useState<'All' | 'Unread'>('All');
  const [refreshing, setRefreshing] = useState(false);

  const visible = tab === 'All'
    ? notifications
    : notifications.filter((notification) => notification.unread);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  const markAllAsRead = () => {
    setNotifications((items) =>
      items.map((item) => ({ ...item, unread: false })),
    );
  };

  const markAsRead = (id: number) => {
    setNotifications((items) =>
      items.map((item) => item.id === id ? { ...item, unread: false } : item),
    );
  };

  return (
    <Screen
      title="Notifications"
      subtitle="Stay updated with bookings and account activity"
      showNotifications={false}
      onBackPress={() =>
        router.canGoBack()
          ? router.back()
          : router.replace(role === 'PROVIDER'
            ? '/(protected)/provider/dashboard'
            : '/(protected)/customer/home')
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <View style={styles.toolbar}>
        <View style={styles.tabs}>
          {(['All', 'Unread'] as const).map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: tab === item }}
              onPress={() => setTab(item)}
              style={[styles.tab, tab === item && styles.activeTab]}
            >
              <Text style={[styles.tabText, tab === item && styles.activeTabText]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={markAllAsRead}
          style={({ pressed }) => [styles.markRead, pressed && styles.pressed]}
        >
          <Text style={styles.markReadText}>Mark all read</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {visible.map((notification) => (
          <Pressable
            key={notification.id}
            accessibilityRole="button"
            accessibilityLabel={`${notification.title}. ${notification.message}${notification.unread ? ' Unread' : ''}`}
            onPress={() => markAsRead(notification.id)}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <Card style={[styles.notificationCard, notification.unread && styles.unreadCard]}>
              <View style={[styles.iconWrap, { backgroundColor: `${notification.tint}1F` }]}>
                <Ionicons name={notification.icon} size={23} color={notification.tint} />
                {notification.unread ? <View style={[styles.iconUnreadDot, { borderColor: colors.surface }]} /> : null}
              </View>
              <View style={styles.notificationContent}>
                <View style={styles.notificationTop}>
                  <Text style={styles.notificationTitle}>{notification.title}</Text>
                  {notification.unread ? (
                    <View style={styles.newBadge}>
                      <Text style={styles.newBadgeText}>NEW</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.message}>{notification.message}</Text>
                <View style={styles.cardFooter}>
                  <View style={styles.metaRow}>
                    <Text style={[styles.category, { color: notification.tint }]}>
                      {notification.category}
                    </Text>
                    <View style={styles.metaDot} />
                    <Text style={styles.time}>{notification.time}</Text>
                  </View>
                  <View style={styles.detailsLink}>
                    <Text style={styles.detailsText}>View</Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.brand} />
                  </View>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>

      {visible.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={32} color={colors.inactive} />
          <Text style={styles.emptyTitle}>You're all caught up</Text>
          <Text style={styles.emptyText}>New notifications will appear here.</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#eef2f7',
    borderRadius: radius.full,
    padding: 3,
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  activeTab: { backgroundColor: colors.brand },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  activeTabText: { color: colors.surface },
  markRead: { paddingVertical: spacing.sm },
  markReadText: { fontSize: 12, fontWeight: '700', color: colors.brand },
  pressed: { opacity: 0.7 },
  list: { gap: spacing.md },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  unreadCard: {
    borderColor: '#bfdbfe',
    backgroundColor: '#f8fbff',
    borderLeftWidth: 3,
    borderLeftColor: colors.brand,
  },
  iconWrap: {
    position: 'relative',
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconUnreadDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.brand,
    borderWidth: 2,
  },
  notificationContent: { flex: 1, gap: 4 },
  notificationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  notificationTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  newBadge: {
    backgroundColor: colors.brandSoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  newBadgeText: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '800',
    color: colors.brand,
    letterSpacing: 0.6,
  },
  message: { fontSize: 13, lineHeight: 19, color: colors.textMuted, marginBottom: spacing.xs },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1 },
  category: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.inactive },
  time: { fontSize: 12, color: colors.inactive },
  detailsLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailsText: { fontSize: 12, fontWeight: '800', color: colors.brand },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.sm,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 13, color: colors.textMuted },
});
