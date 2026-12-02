import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

interface MenuItem {
  key: string;
  title: string;
  description: string;
}

const menuItems: MenuItem[] = [
  { key: 'business', title: 'Business information', description: 'Name, description and contact details' },
  { key: 'services', title: 'Services & service areas', description: 'Categories, locations and radius' },
  { key: 'documents', title: 'Verification documents', description: 'Identity and business documents' },
  { key: 'payouts', title: 'Payout settings', description: 'Bank account and settlement details' },
  { key: 'availability', title: 'Availability', description: 'Working hours, breaks and holidays' },
];

function getInitials(value: string) {
  return value
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function ProviderProfileScreen() {
  const businessName = useAuthStore((state) => state.user?.name) || 'Your business';
  const logout = useAuthStore((state) => state.logout);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  const confirmLogout = () => {
    Alert.alert('Log out', 'You will need to sign in again to manage your business.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  return (
    <Screen
      title="Provider profile"
      subtitle="Manage your business details"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <Card style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(businessName)}</Text>
        </View>
        <View style={styles.headerContent}>
          <Text style={styles.businessName} numberOfLines={1}>
            {businessName}
          </Text>
          <Text style={styles.headerMeta}>Verified • 8 years experience</Text>
          <View style={styles.approvedPill}>
            <Text style={styles.approvedLabel}>Approved</Text>
          </View>
        </View>
      </Card>

      {menuItems.map((item) => (
        <MenuRow key={item.key} item={item} />
      ))}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log out"
        onPress={confirmLogout}
        style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
      >
        <Text style={styles.logoutLabel}>Log out</Text>
      </Pressable>
    </Screen>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  return (
    <Card style={styles.menuCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title}. ${item.description}`}
        onPress={() => {}}
        style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
      >
        <View style={styles.menuContent}>
          <Text style={styles.menuTitle}>{item.title}</Text>
          <Text style={styles.menuDescription}>{item.description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.inactive} />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: colors.success },
  headerContent: { flex: 1, gap: spacing.xs },
  businessName: { fontSize: 17, fontWeight: '700', color: colors.text },
  headerMeta: { fontSize: 13, color: colors.textMuted },
  approvedPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.successSoft,
    borderRadius: radius.full,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  approvedLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.success,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  menuCard: { padding: spacing.lg },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  menuContent: { flex: 1, gap: spacing.xs },
  menuTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  menuDescription: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  pressed: { opacity: 0.75 },
  logoutButton: {
    backgroundColor: colors.danger,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    marginTop: spacing.md,
  },
  logoutLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.surface,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});

