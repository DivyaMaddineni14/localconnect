import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { useOfferStore } from '@/features/customer/offer-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#EF741D';

export default function WelcomeOfferScreen() {
  const router = useRouter();
  const claimed = useOfferStore((state) => state.welcomeOfferClaimed);
  const claimOffer = useOfferStore((state) => state.claimWelcomeOffer);

  function onClaim() {
    if (claimed) return;
    claimOffer();
    toast.success('Your welcome offer has been claimed.');
  }

  return (
    <Screen title="Welcome offer" subtitle="A special discount on your first service booking.">
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="pricetag" size={29} color="#FFFFFF" />
        </View>
        <Text style={styles.discount}>25% OFF</Text>
        <Text style={styles.heroSubtitle}>Enjoy your first booking</Text>
        <View style={styles.offerPill}>
          <Ionicons name="sparkles" size={14} color="#FFF3E8" />
          <Text style={styles.offerPillText}>WELCOME OFFER</Text>
        </View>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Offer details</Text>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}><Ionicons name="pricetag-outline" size={18} color={ACCENT} /></View>
          <View style={styles.detailCopy}>
            <Text style={styles.detailTitle}>Save 25% on your first booking</Text>
            <Text style={styles.detailSubtitle}>A welcome discount for your first LocalConnect service.</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}><Ionicons name="person-outline" size={18} color={ACCENT} /></View>
          <View style={styles.detailCopy}>
            <Text style={styles.detailTitle}>For new customers</Text>
            <Text style={styles.detailSubtitle}>Available once for your first service booking.</Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailIcon}><Ionicons name="checkmark-circle-outline" size={18} color={ACCENT} /></View>
          <View style={styles.detailCopy}>
            <Text style={styles.detailTitle}>Claim before booking</Text>
            <Text style={styles.detailSubtitle}>Claim the offer here, then choose a service and a time.</Text>
          </View>
        </View>
      </View>

      <View style={styles.notice}>
        <Ionicons name="information-circle-outline" size={18} color="#8C5C2F" />
        <Text style={styles.noticeText}>
          This is a promotional UI preview. Discount application at checkout will be available when offers and payments are connected.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: claimed }}
        disabled={claimed}
        onPress={onClaim}
        style={({ pressed }) => [styles.claimButton, claimed && styles.claimedButton, pressed && styles.pressed]}
      >
        <Ionicons name={claimed ? 'checkmark-circle' : 'gift-outline'} size={20} color="#FFFFFF" />
        <Text style={styles.claimButtonText}>{claimed ? 'Offer claimed' : 'Claim offer'}</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/(protected)/customer/home')}
        style={({ pressed }) => [styles.browseButton, pressed && styles.pressed]}
      >
        <Text style={styles.browseButtonText}>Browse services</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.text} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { minHeight: 208, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: '#EF741D', borderRadius: radius.xl, overflow: 'hidden', padding: spacing.lg },
  heroIcon: { width: 58, height: 58, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF33', borderWidth: 1, borderColor: '#FFFFFF66' },
  discount: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  heroSubtitle: { color: '#FFF4EA', fontSize: 14, fontWeight: '600' },
  offerPill: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.full, backgroundColor: '#B95719' },
  offerPillText: { color: '#FFF3E8', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  detailsCard: { gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800', marginBottom: spacing.xs },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  detailIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#FFF2E7' },
  detailCopy: { flex: 1, gap: 3, paddingTop: 2 },
  detailTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  detailSubtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: '#FFF8F0' },
  noticeText: { flex: 1, color: '#80562E', fontSize: 11, lineHeight: 17 },
  claimButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.md, backgroundColor: '#1D2935' },
  claimedButton: { backgroundColor: '#4F8062' },
  claimButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  browseButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  browseButtonText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.76 },
});
