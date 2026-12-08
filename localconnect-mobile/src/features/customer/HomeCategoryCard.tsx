import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ServiceCategory } from './home-catalog';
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
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(category.imageUrl) && !imageFailed;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Book ${category.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
    >
      <View style={[styles.illustration, { backgroundColor: `${category.tint}16` }]}>
        {showImage ? (
          <Image
            source={{ uri: category.imageUrl }}
            onError={() => setImageFailed(true)}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.iconCircle, { backgroundColor: `${category.tint}22` }]}>
            <Ionicons name={category.icon} size={27} color={category.tint} />
          </View>
        )}
      </View>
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
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { minHeight: 34, width: '100%', color: colors.text, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 16 },
  price: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
