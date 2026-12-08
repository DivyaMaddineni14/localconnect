import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { ProfileAvatar, ProfileMenuLink, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

const MENU: { icon: 'location-outline' | 'notifications-outline' | 'heart-outline' | 'help-circle-outline' | 'settings-outline'; title: string; subtitle: string; route: Href }[] = [
  { icon: 'location-outline', title: 'My Addresses', subtitle: 'Manage saved locations', route: '/(protected)/profile/addresses' },
  { icon: 'notifications-outline', title: 'Notifications', subtitle: 'Booking and offer alerts', route: '/(protected)/profile/notifications' },
  { icon: 'heart-outline', title: 'Favorites', subtitle: 'Your saved providers and services', route: '/(protected)/profile/favorites' },
  { icon: 'help-circle-outline', title: 'Help & Support', subtitle: 'FAQs and contact support', route: '/(protected)/profile/help-support' },
  { icon: 'settings-outline', title: 'Account Settings', subtitle: 'Preferences and security', route: '/(protected)/profile/account-settings' },
];

export default function CustomerProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  function confirmLogout() {
    Alert.alert('Log out', 'You will need to sign in again to manage your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void logout() },
    ]);
  }

  return (
    <Screen title="Profile & settings" subtitle="Manage your account and preferences">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View and edit profile details"
        onPress={() => router.push('/(protected)/profile/my-profile')}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <Card style={styles.profileCard}>
          <ProfileAvatar user={user} size={66} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user?.name || 'Name not provided'}</Text>
            <Text style={styles.email}>{user?.email || 'Email not provided'}</Text>
            <Text style={styles.phone}>
              {user?.phoneNumber || 'Mobile number not added'}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user?.role ?? 'CUSTOMER'}</Text>
            </View>
          </View>
          <Ionicons name="pencil-outline" size={17} color={PROFILE_ACCENT} />
        </Card>
      </Pressable>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Account</Text>
      </View>
      <View style={styles.menuList}>
        {MENU.map((item) => (
          <ProfileMenuLink
            key={item.title}
            icon={item.icon}
            title={item.title}
            subtitle={item.subtitle}
            onPress={() => router.push(item.route)}
          />
        ))}
      </View>

      <Button title="LOG OUT" variant="primary" onPress={confirmLogout} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  profileInfo: { flex: 1, gap: 3 },
  name: { color: colors.text, fontSize: 16, fontWeight: '800' },
  email: { color: colors.textMuted, fontSize: 12 },
  phone: { color: colors.textMuted, fontSize: 11 },
  roleBadge: { alignSelf: 'flex-start', marginTop: 2, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, backgroundColor: '#FFF1E5' },
  roleText: { color: '#B95719', fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  editButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: '#FFF1E5' },
  sectionHeading: { marginTop: spacing.xs },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  menuList: { gap: spacing.sm },
  logout: { marginTop: spacing.md, backgroundColor: PROFILE_ACCENT },
  pressed: { opacity: 0.75 },
});
