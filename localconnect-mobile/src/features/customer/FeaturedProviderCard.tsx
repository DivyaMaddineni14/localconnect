import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { FeaturedProvider } from './home-catalog';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#2563EB';

export function FeaturedProviderCard({
  provider,
  onBook,
}: {
  provider: FeaturedProvider;
  onBook: () => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <ServiceImage name={provider.category} categoryId={provider.categoryId} style={styles.avatar} />
        <View style={styles.rating}>
          <Ionicons name="star" size={12} color="#E6A122" />
          <Text style={styles.ratingText}>{provider.rating.toFixed(1)}</Text>
          <Text style={styles.reviewCount}>({provider.reviews})</Text>
        </View>
      </View>
      <Text numberOfLines={1} style={styles.name}>{provider.name}</Text>
      <Text numberOfLines={1} style={styles.category}>{provider.category}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>From ₹{provider.startingPrice}</Text>
        <Text style={styles.distance}>{provider.distance}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onBook}
        style={({ pressed }) => [styles.bookButton, pressed && styles.pressed]}
      >
        <Text style={styles.bookText}>Book now</Text>
        <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 218,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#18212B',
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  reviewCount: { color: colors.textMuted, fontSize: 11 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700' },
  category: { color: colors.textMuted, fontSize: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: '#2563EB', fontSize: 12, fontWeight: '700' },
  distance: { color: colors.textMuted, fontSize: 11 },
  bookButton: {
    minHeight: 38,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ACCENT,
    borderRadius: radius.md,
  },
  bookText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  pressed: { opacity: 0.75 },
});
