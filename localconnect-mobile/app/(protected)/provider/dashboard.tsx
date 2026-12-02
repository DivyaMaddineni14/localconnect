import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing, type } from '@/theme';

interface Stat {
  label: string;
  value: string;
  star?: boolean;
}

interface ScheduleItem {
  id: string;
  time: string;
  service: string;
  status: string;
  distance: string;
}

const stats: Stat[] = [
  { label: 'New requests', value: '4' },
  { label: 'Today', value: '3' },
  { label: 'Completed', value: '28' },
  { label: 'Rating', value: '4.8', star: true },
];

const todaySchedule: ScheduleItem[] = [
  { id: '1', time: '10:00 AM', service: 'AC repair', status: 'Accepted', distance: '2.1 km away' },
  { id: '2', time: '2:30 PM', service: 'Fan installation', status: 'Confirmed', distance: '3.4 km away' },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function ProviderDashboardScreen() {
  const router = useRouter();
  const userName = useAuthStore((state) => state.user?.name);
  const firstName = userName?.split(' ')[0] || 'there';
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <Screen
      title="Provider dashboard"
      subtitle={`${getGreeting()}, ${firstName} · Your business overview`}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <View style={styles.verifiedBanner}>
        <View style={styles.verifiedHeader}>
          <Ionicons name="shield-checkmark" size={16} color={colors.success} />
          <Text style={styles.verifiedLabel}>Verified provider</Text>
        </View>
        <Text style={styles.verifiedText}>Your profile is visible to nearby customers</Text>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </View>

      <Text style={styles.sectionLabel}>Today's schedule</Text>
      {todaySchedule.map((item) => (
        <ScheduleCard
          key={item.id}
          item={item}
          onPress={() => router.push('/(protected)/provider/bookings')}
        />
      ))}

      <Card style={styles.earningsCard}>
        <Text style={type.label}>Earnings this month</Text>
        <Text style={styles.earningsValue}>₹18,450</Text>
      </Card>
    </Screen>
  );
}

function StatCard({ label, value, star }: Stat) {
  return (
    <Card style={styles.statCard}>
      <Text style={type.label}>{label}</Text>
      <View style={styles.statValueRow}>
        <Text style={styles.statValue}>{value}</Text>
        {star ? <Ionicons name="star" size={18} color={colors.brand} /> : null}
      </View>
    </Card>
  );
}

function ScheduleCard({ item, onPress }: { item: ScheduleItem; onPress: () => void }) {
  return (
    <Card style={styles.scheduleCard}>
      <View style={styles.scheduleContent}>
        <View style={styles.scheduleTitleRow}>
          <Text style={styles.scheduleTime}>{item.time}</Text>
          <Text style={styles.scheduleDot}>•</Text>
          <Text style={styles.scheduleService}>{item.service}</Text>
        </View>
        <Text style={styles.scheduleMeta}>
          {item.status} • {item.distance}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${item.service} at ${item.time}`}
        onPress={onPress}
        style={({ pressed }) => [styles.viewButton, pressed && styles.viewButtonPressed]}
      >
        <Text style={styles.viewButtonLabel}>View</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  verifiedBanner: {
    backgroundColor: colors.successSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  verifiedHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  verifiedLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.success,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  verifiedText: { fontSize: 14, lineHeight: 20, color: colors.text },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: { flexBasis: '46%', flexGrow: 1, padding: spacing.lg, gap: spacing.xs },
  statValueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statValue: { fontSize: 26, fontWeight: '800', color: colors.brand, letterSpacing: -0.5 },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  scheduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  scheduleContent: { flex: 1, gap: spacing.xs },
  scheduleTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  scheduleTime: { fontSize: 15, fontWeight: '800', color: colors.text },
  scheduleDot: { fontSize: 13, color: colors.textMuted },
  scheduleService: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  scheduleMeta: { fontSize: 13, color: colors.textMuted },
  viewButton: {
    backgroundColor: colors.brandSoft,
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  viewButtonPressed: { opacity: 0.7 },
  viewButtonLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.brand,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  earningsCard: { padding: spacing.lg, gap: spacing.xs },
  earningsValue: { fontSize: 30, fontWeight: '800', color: colors.success, letterSpacing: -0.5 },
});

