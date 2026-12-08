import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#EF741D';

export function BookingFooter({
  total,
  onAddToCart,
}: {
  total: number;
  onAddToCart: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.total}>
        <Text style={styles.label}>Total price</Text>
        <Text style={styles.amount}>{total > 0 ? `₹${total}` : '—'}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onAddToCart}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Ionicons name="cart-outline" size={19} color="#FFFFFF" />
        <Text style={styles.buttonText}>Add to Cart</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  total: { flex: 1, gap: 3 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  amount: { color: colors.text, fontSize: 20, fontWeight: '800' },
  button: { minHeight: 50, minWidth: 154, paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.75 },
});
