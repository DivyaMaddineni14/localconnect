import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ServiceCategory } from './home-catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

export function HomeCategoryCard({
  category,
  width,
  onPress,
}: {
  category: ServiceCategory;
  width: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Book ${category.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
    >
      <ServiceImage
        name={category.name}
        categoryId={category.id}
        imageUrl={category.imageUrl}
        style={[styles.illustration, { backgroundColor: `${category.tint}16` }]}
      />
      <Text style={styles.name} numberOfLines={2}>{category.name}</Text>
      <Text style={styles.price}>From ₹{category.startingPrice}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#18212B',
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  illustration: {
    width: '100%',
    height: 74,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  name: { minHeight: 34, width: '100%', color: colors.text, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 16 },
  price: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
