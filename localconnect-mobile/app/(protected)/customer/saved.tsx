import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { ServiceImage } from '@/features/customer-services/ServiceImage';
import { colors, radius, spacing } from '@/theme';

const ACCENT = '#2563EB';

type SavedProvider = {
  id: string;
  name: string;
  category: string;
  rating: number;
  distance: string;
  from: number;
};

const SAVED_PROVIDERS: SavedProvider[] = [
  {
    id: 'bright',
    name: 'Bright Electrical',
    category: 'Electrician',
    rating: 4.9,
    distance: '1.2 km',
    from: 299,
  },
  {
    id: 'coolcare',
    name: 'CoolCare Services',
    category: 'AC repair',
    rating: 4.8,
    distance: '2.4 km',
    from: 499,
  },
  {
    id: 'ravi',
    name: 'Ravi Home Experts',
    category: 'Home services',
    rating: 4.7,
    distance: '3.0 km',
    from: 249,
  },
];

export default function CustomerSavedScreen() {
  const [providers, setProviders] = useState(SAVED_PROVIDERS);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setProviders(SAVED_PROVIDERS);
      setRefreshing(false);
    }, 900);
  };

  const removeProvider = (id: string) => {
    setProviders((current) => current.filter((provider) => provider.id !== id));
  };

  return (
    <Screen
      title="Saved providers"
      subtitle="Your shortlisted professionals"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={ACCENT}
          colors={[ACCENT]}
        />
      }
    >
      {providers.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No saved providers"
          message="Tap the heart on a provider to save them for later."
          accentColor={ACCENT}
          accentSoftColor="#EFF6FF"
        />
      ) : (
        providers.map((provider) => (
          <SavedProviderCard
            key={provider.id}
            provider={provider}
            onRemove={() => removeProvider(provider.id)}
          />
        ))
      )}

      <Card style={styles.noteCard}>
        <Text style={styles.noteTitle}>Your saved list is private</Text>
        <Text style={styles.noteText}>Compare providers later and book when ready.</Text>
      </Card>
    </Screen>
  );
}

function SavedProviderCard({
  provider,
  onRemove,
}: {
  provider: SavedProvider;
  onRemove: () => void;
}) {
  return (
    <Card style={styles.card}>
      <ServiceImage name={provider.category} style={styles.thumb} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{provider.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{provider.category}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.rating}>{provider.rating.toFixed(1)}</Text>
          <Ionicons name="star" size={11} color={colors.warning} />
          <Text style={styles.dot}>•</Text>
          <Text style={styles.meta}>{provider.distance}</Text>
        </View>
        <Text style={styles.from}>From ₹{provider.from}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${provider.name} from saved`}
        hitSlop={8}
        onPress={onRemove}
        style={({ pressed }) => [styles.heart, pressed && styles.heartPressed]}
      >
        <Ionicons name="heart" size={20} color="#ef4444" />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: 12, color: colors.textMuted },
  rating: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  dot: { fontSize: 12, color: colors.inactive },
  from: { fontSize: 13, fontWeight: '700', color: ACCENT, marginTop: 2 },
  heart: { padding: spacing.xs },
  heartPressed: { transform: [{ scale: 0.85 }] },
  noteCard: { gap: spacing.xs, marginTop: spacing.sm },
  noteTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  noteText: { fontSize: 13, color: colors.textMuted },
});
