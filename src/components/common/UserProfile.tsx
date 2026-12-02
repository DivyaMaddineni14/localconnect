import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '@/store/auth-store';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { colors, radius, spacing, type } from '@/theme';

export function UserProfile() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const initials = (user?.name ?? '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={type.muted}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role}</Text>
        </View>
      </Card>

      <Button
        title="Log out"
        variant="danger"
        icon={<Ionicons name="log-out-outline" size={18} color={colors.surface} />}
        onPress={logout}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.xs },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: colors.brand },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  roleBadge: {
    marginTop: spacing.sm,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  roleText: { fontSize: 12, fontWeight: '700', color: colors.brand, letterSpacing: 0.5 },
});
