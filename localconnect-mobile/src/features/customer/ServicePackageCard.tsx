import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { ComponentProps } from 'react';
import { colors, radius, spacing } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type ServicePackage = {
  id: string;
  name: string;
  price: number;
  icon: IconName;
};

export function ServicePackageCard({
  item,
  selected,
  onPress,
}: {
  item: ServicePackage;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
    >
      <Ionicons name={item.icon} size={22} color={selected ? '#EF741D' : colors.textMuted} />
      <Text numberOfLines={2} style={[styles.name, selected && styles.selectedText]}>{item.name}</Text>
      <Text style={[styles.price, selected && styles.selectedText]}>₹{item.price}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 118,
    minHeight: 118,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { backgroundColor: '#FFF4E9', borderColor: '#F08A3C', borderWidth: 1.5 },
  name: { color: colors.textMuted, fontSize: 12, fontWeight: '600', textAlign: 'center', minHeight: 30 },
  price: { color: colors.text, fontSize: 14, fontWeight: '800' },
  selectedText: { color: '#D95F10' },
  pressed: { opacity: 0.75 },
});
