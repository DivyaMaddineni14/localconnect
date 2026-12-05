import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { offerings } from '@/features/customer-services/catalog';
import { Action, Card, Screen } from '@/features/customer-services/ui';
import { colors, radius, spacing } from '@/theme';

export default function ServiceDetailsScreen() {
  const router = useRouter();
  const { offeringId, location } = useLocalSearchParams<{
    offeringId?: string;
    location?: string;
  }>();
  const offering = location
    ? offerings.find(item => item.id === offeringId && item.locations.includes(location))
    : undefined;

  if (!offering || !location) {
    return (
      <Screen>
        <Card style={styles.empty}>
          <View style={styles.iconTile}>
            <Ionicons name="location-outline" size={24} color={colors.brand} />
          </View>
          <Text style={styles.sectionTitle}>Service unavailable</Text>
          <Text style={styles.emptyText}>
            Choose another provider or change your service location.
          </Text>
        </Card>
      </Screen>
    );
  }

  const price = new Intl.NumberFormat('en-IN').format(offering.startingPrice);
  const chooseTime = () => {
    router.push({
      pathname: '/customer-services/request',
      params: { offeringId: offering.id, location },
    });
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <View style={styles.footerSummary}>
            <Text style={styles.label}>Starting price</Text>
            <Text style={styles.price}>₹{price}</Text>
          </View>
          <Action label="Choose time" onPress={chooseTime} />
        </View>
      }
    >
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="briefcase-outline" size={29} color={colors.brand} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          {offering.service.name}
        </Text>
        <View style={styles.location}>
          <Ionicons name="location-outline" size={17} color={colors.brand} />
          <Text style={styles.locationText}>{location}</Text>
        </View>
      </View>

      <Card style={styles.providerCard}>
        <View style={styles.iconTile}>
          <Ionicons name="person-outline" size={21} color={colors.brand} />
        </View>
        <View style={styles.providerInfo}>
          <Text style={styles.label}>Service provider</Text>
          <Text style={styles.providerName}>{offering.provider}</Text>
        </View>
        <View
          accessible
          accessibilityLabel={`Rated ${offering.rating.toFixed(1)} out of 5`}
          style={styles.rating}
        >
          <Ionicons name="star" size={14} color={colors.warning} />
          <Text style={styles.ratingText}>{offering.rating.toFixed(1)}</Text>
        </View>
      </Card>

      <Text accessibilityRole="header" style={styles.sectionTitle}>
        About this service
      </Text>
      <Card style={styles.descriptionCard}>
        <Ionicons name="document-text-outline" size={21} color={colors.brand} />
        <Text style={styles.description}>{offering.service.description}</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: '#F1EEFF',
    borderColor: '#E5DFFF',
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  location: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  locationText: { color: colors.textMuted, fontSize: 14, flexShrink: 1 },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.md,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1EEFF',
  },
  providerInfo: { flexGrow: 1, flexShrink: 1, minWidth: 112, gap: 3 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  providerName: { color: colors.text, fontSize: 17, fontWeight: '700' },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FFF4DB',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  ratingText: { color: '#854A00', fontSize: 14, fontWeight: '700' },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  descriptionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
  },
  description: { color: colors.textMuted, fontSize: 15, lineHeight: 23, flex: 1 },
  footer: { gap: spacing.sm },
  footerSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  price: { color: colors.brand, fontSize: 23, fontWeight: '800' },
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  emptyText: { color: colors.textMuted, fontSize: 15, lineHeight: 23, textAlign: 'center' },
});