import type { PropsWithChildren, ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, type } from '@/theme';

interface ScreenProps extends PropsWithChildren {
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
  showNotifications?: boolean;
  onBackPress?: () => void;
}

export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
  refreshControl,
  showNotifications = true,
  onBackPress,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const body = (
    <View
      style={[
        styles.content,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
    >
      {title ? (
        <View style={styles.headerRow}>
          {onBackPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              onPress={onBackPress}
              style={({ pressed }) => [styles.backButton, pressed && styles.notificationPressed]}
            >
              <Ionicons name="chevron-back" size={22} color={colors.text} />
            </Pressable>
          ) : null}
          <Text style={[type.title, styles.headerTitle]}>{title}</Text>
          {showNotifications ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open notifications"
              hitSlop={8}
              onPress={() => router.push('/(protected)/notifications')}
              style={({ pressed }) => [styles.notificationButton, pressed && styles.notificationPressed]}
            >
              <Ionicons name="notifications-outline" size={22} color={colors.text} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {subtitle ? <Text style={[type.muted, styles.subtitle]}>{subtitle}</Text> : null}
      {children}
    </View>
  );

  if (!scroll) {
    return <View style={styles.flex}>{body}</View>;
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.scrollContent}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    >
      {body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg, gap: spacing.md },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    marginRight: spacing.sm,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1 },
  notificationButton: {
    width: 42,
    height: 42,
    marginLeft: spacing.sm,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationPressed: { opacity: 0.7 },
  subtitle: { marginTop: -spacing.xs },
});

