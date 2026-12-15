import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { getDeepCleaningProvider } from './deep-cleaning-catalog';
import { colors, radius, spacing } from '@/theme';

export const DEEP_CLEANING_ADDRESS = 'H.No. 12-34, Ayyappa Nagar, Kurnool, Andhra Pradesh - 518002';

export const CLEANING_PACKAGES = [
  { id: 'standard', name: 'Standard Service', description: 'Essential deep cleaning for your home', price: 718, duration: '2 - 3 hrs' },
  { id: 'deep', name: 'Deep Service', description: 'Advanced cleaning with extra care', price: 1097, duration: '3 - 4 hrs' },
  { id: 'maintenance', name: 'Full Maintenance', description: 'Complete home cleaning & upkeep', price: 1499, duration: '4 - 5 hrs' },
] as const;

export type CleaningPackageId = (typeof CLEANING_PACKAGES)[number]['id'];

export function getCleaningPackages(providerName?: string) {
  const prices = getDeepCleaningProvider(providerName)?.packagePrices;
  return CLEANING_PACKAGES.map((item, index) => ({
    ...item,
    price: prices?.[index] ?? item.price,
  }));
}

export function FlowPage({
  title,
  children,
  onBack,
  footer,
  hideTabs = false,
}: {
  title: string;
  children: ReactNode;
  onBack: () => void;
  footer?: ReactNode;
  hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={21} color={colors.text} />
        </Pressable>
        <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerButton} />
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
      {!hideTabs ? (
        <View style={[styles.tabs, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
          <FlowTab label="Home" icon="home-outline" route="/(protected)/customer/home" />
          <FlowTab label="Bookings" icon="calendar-outline" route="/(protected)/customer/bookings" />
          <FlowTab label="Saved" icon="bookmark-outline" route="/(protected)/customer/saved" />
          <FlowTab label="Profile" icon="person-outline" route="/(protected)/customer/profile" />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function FlowTab({ label, icon, route }: { label: string; icon: 'home-outline' | 'calendar-outline' | 'bookmark-outline' | 'person-outline'; route: Href }) {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => router.replace(route)} style={styles.tab}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.tabLabel}>{label}</Text>
    </Pressable>
  );
}

export function FlowCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function FlowButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, disabled && styles.disabledButton, pressed && styles.pressed]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{label}</Text>
    </Pressable>
  );
}

export function FlowSectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function formatPrice(price: number) {
  return `₹${new Intl.NumberFormat('en-IN').format(price)}`;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    backgroundColor: '#FFFFFF',
  },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', color: colors.text, fontSize: 16, fontWeight: '800' },
  scroll: { flex: 1, backgroundColor: '#F6F7F9' },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  footer: { padding: spacing.lg, gap: spacing.sm, backgroundColor: '#FFFFFF', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  tab: { minWidth: 62, alignItems: 'center', gap: 3 },
  tabLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  card: { padding: spacing.md, backgroundColor: '#FFFFFF', borderRadius: radius.lg, borderWidth: 1, borderColor: '#EEF0F2', gap: spacing.sm },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg, backgroundColor: '#2563EB', borderRadius: radius.md },
  secondaryButton: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE' },
  disabledButton: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  secondaryButtonText: { color: '#2563EB' },
  pressed: { opacity: 0.75 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
});
