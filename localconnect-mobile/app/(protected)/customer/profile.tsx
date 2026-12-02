import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Alert, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

type MenuItem = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  tint: string;
};

const MENU: MenuItem[] = [
  { icon: 'location-outline', title: 'My addresses', subtitle: 'Manage saved locations', tint: '#0ea5e9' },
  { icon: 'notifications-outline', title: 'Notifications', subtitle: 'Booking and offer alerts', tint: '#8b5cf6' },
  { icon: 'heart-outline', title: 'Favorites', subtitle: 'Your saved providers', tint: '#ef4444' },
  { icon: 'help-circle-outline', title: 'Help & support', subtitle: 'Get assistance with a booking', tint: '#f59e0b' },
  { icon: 'settings-outline', title: 'Account settings', subtitle: 'Password and privacy', tint: '#64748b' },
];

export default function CustomerProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 900);
  };

  const confirmLogout = () => {
    Alert.alert('Log out', 'You will need to sign in again to manage your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  const initials = (user?.name ?? '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Screen
      title="Profile & settings"
      subtitle="Manage your account and preferences"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <Card style={styles.profileCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.avatarBadge}>
              <Ionicons name="pencil" size={10} color={colors.surface} />
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user?.role}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.inactive} />
        </Card>
      </Pressable>

      {MENU.map((item) => (
        <Pressable
          key={item.title}
          accessibilityRole="button"
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <Card style={styles.menuCard}>
            <View style={[styles.menuIcon, { backgroundColor: `${item.tint}1F` }]}>
              <Ionicons name={item.icon} size={20} color={item.tint} />
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <View style={styles.chevronCircle}>
              <Ionicons name="chevron-forward" size={16} color={colors.inactive} />
            </View>
          </Card>
        </Pressable>
      ))}

      <Button title="LOG OUT" variant="danger" onPress={confirmLogout} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#2563eb' },
  profileInfo: { flex: 1, gap: 2 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text },
  email: { fontSize: 13, color: colors.textMuted },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  roleText: { fontSize: 11, fontWeight: '700', color: colors.brand, letterSpacing: 0.5 },
  pressed: { transform: [{ scale: 0.98 }] },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1, gap: 2 },
  menuTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  menuSubtitle: { fontSize: 12, color: colors.textMuted },
  chevronCircle: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logout: { marginTop: spacing.sm },
});

