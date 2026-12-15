import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { useBookingCart } from '@/features/customer/booking-cart';
import { getDemoCategories } from '@/features/customer/home-catalog';
import { useServiceCity } from '@/features/customer-services/LocationPicker';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, day),
  );
}

export default function CustomerCartScreen() {
  const router = useRouter();
  const items = useBookingCart((state) => state.items);
  const removeItem = useBookingCart((state) => state.removeItem);
  const location = useServiceCity('Kurnool');
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <Screen title="Your cart" subtitle="Review your selected services before continuing.">
      {!items.length ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="cart-outline" size={30} color="#3B82F6" /></View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyMessage}>Choose a service package, date and time to add a booking here.</Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/(protected)/customer/home')} style={styles.primaryButton}>
            <Text style={styles.primaryText}>Explore services</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {items.map((item) => (
            <View key={item.id} style={styles.item}>
              <ServiceImage
                name={item.categoryName}
                categoryId={item.categoryId}
                style={styles.itemIcon}
              />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.categoryName}</Text>
                <Text style={styles.itemPackage}>{item.packageName}</Text>
                <View style={styles.meta}>
                  <Text style={styles.metaText}>{formatDate(item.date)}</Text>
                  <Text style={styles.dot}>·</Text>
                  <Text style={styles.metaText}>{item.time}</Text>
                </View>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.categoryName} from cart`}
                  onPress={() => removeItem(item.id)}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            </View>
          ))}
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>Total price</Text>
              <Text style={styles.totalHint}>{items.length} {items.length === 1 ? 'service' : 'services'}</Text>
            </View>
            <Text style={styles.totalPrice}>₹{total}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const item = items[0];
              if (!item) return;
              const category = getDemoCategories().find((entry) => entry.id === item.categoryId);
              router.push({
                pathname: '/(protected)/customer-services/providers',
                params: {
                  categoryId: item.categoryId,
                  categoryName: category?.name ?? item.categoryName,
                  serviceName: item.categoryName,
                  description: category?.description ?? `${item.categoryName} service from local professionals.`,
                  startingPrice: String(item.price),
                  location,
                  cartItemId: item.id,
                },
              });
            }}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>{items.length > 1 ? 'Book first service' : 'Continue to booking'}</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </Pressable>
          {items.length > 1 ? (
            <Text style={styles.totalHint}>Book one service at a time; the remaining cart items will stay here.</Text>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl, gap: spacing.md },
  emptyIcon: { width: 74, height: 74, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  emptyMessage: { color: colors.textMuted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 280 },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: '#FFFFFF', borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  itemIcon: { width: 48, height: 48, borderRadius: radius.md },
  itemInfo: { flex: 1, gap: 3 },
  itemName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  itemPackage: { color: colors.textMuted, fontSize: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { color: colors.textMuted, fontSize: 11 },
  dot: { color: colors.inactive, fontSize: 13 },
  itemRight: { alignItems: 'flex-end', justifyContent: 'space-between', alignSelf: 'stretch' },
  itemPrice: { color: colors.text, fontSize: 14, fontWeight: '800' },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  totalLabel: { color: colors.text, fontSize: 15, fontWeight: '800' },
  totalHint: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
  totalPrice: { color: colors.text, fontSize: 21, fontWeight: '800' },
  primaryButton: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: '#1D2935' },
  primaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.75 },
});