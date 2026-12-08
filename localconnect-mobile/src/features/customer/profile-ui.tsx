import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Card } from '@/components/common/Card';
import { Screen } from '@/components/common/Screen';
import type { AuthUser } from '@/features/auth/types';
import { colors, radius, spacing } from '@/theme';

export const PROFILE_ACCENT = '#EF741D';

export function ProfilePage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  }

  return (
    <Screen title={title} showNotifications={false} onBackPress={goBack}>
      {children}
    </Screen>
  );
}

export function ProfileAvatar({
  user,
  size = 68,
}: {
  user: Pick<AuthUser, 'name' | 'profileImageUrl'> | null;
  size?: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = (user?.name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {user?.profileImageUrl && !imageFailed ? (
        <Image
          source={{ uri: user.profileImageUrl }}
          onError={() => setImageFailed(true)}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      ) : (
        <Text style={[styles.initials, { fontSize: Math.round(size * 0.32) }]}>{initials}</Text>
      )}
    </View>
  );
}

export function LocalOnlyNotice({ children = 'Preview data is stored only for this app session; it is not saved to the LocalConnect server.' }: {
  children?: string;
}) {
  return (
    <View style={styles.notice}>
      <Ionicons name="information-circle-outline" size={17} color="#A55B21" />
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

export function ProfileMenuLink({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <Card style={styles.menuCard}>
        <View style={styles.menuIcon}>
          <Ionicons name={icon} size={20} color={PROFILE_ACCENT} />
        </View>
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>{title}</Text>
          <Text style={styles.menuSubtitle}>{subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={colors.inactive} />
      </Card>
    </Pressable>
  );
}

export function ProfileSecondaryButton({
  title,
  onPress,
  style,
}: {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryButton, style, pressed && styles.pressed]}
    >
      <Text style={styles.secondaryButtonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#FFF1E5' },
  initials: { color: '#B95719', fontWeight: '800' },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: '#FFF8F0' },
  noticeText: { flex: 1, color: '#80562E', fontSize: 11, lineHeight: 17 },
  pressed: { opacity: 0.75 },
  menuCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  menuIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1E5' },
  menuText: { flex: 1, gap: 2 },
  menuTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  menuSubtitle: { color: colors.textMuted, fontSize: 11 },
  secondaryButton: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, paddingHorizontal: spacing.lg, backgroundColor: '#FFF1E5' },
  secondaryButtonText: { color: '#B95719', fontSize: 14, fontWeight: '700' },
});
