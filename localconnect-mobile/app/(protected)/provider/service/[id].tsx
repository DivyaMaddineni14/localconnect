import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { fetchProviderServices } from '@/features/provider/api';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { getApiErrorMessage } from '@/services/api';
import { colors, radius, spacing } from '@/theme';

type ServiceActions = {
  onEditService?: (id: string) => void;
  onPauseService?: (id: string) => Promise<void>;
};

type LoadResult = {
  id: string;
  attempt: number;
  error: string | null;
};

export default function ProviderServiceDetailsScreen() {
  return <ProviderServiceDetailsView />;
}

export function ProviderServiceDetailsView({
  onEditService,
  onPauseService,
}: ServiceActions) {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const service = useProviderServiceStore((state) =>
    state.services.find((item) => item.id === id),
  );
  const setServices = useProviderServiceStore((state) => state.setServices);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [pausing, setPausing] = useState(false);
  const [pauseError, setPauseError] = useState<{ id: string; message: string } | null>(null);
  const hasService = Boolean(service);

  useEffect(() => {
    if (!id || hasService) return;

    let cancelled = false;
    void fetchProviderServices()
      .then((services) => {
        if (cancelled) return;
        setServices(services);
        setResult({ id, attempt, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResult({
          id,
          attempt,
          error: getApiErrorMessage(error, 'Unable to load service details.'),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id, attempt, hasService, setServices]);

  function goBack() {
    router.replace('/(protected)/provider/services');
  }

  async function pauseService(serviceId: string) {
    if (!onPauseService || pausing) return;
    setPausing(true);
    setPauseError(null);
    try {
      await onPauseService(serviceId);
    } catch (error: unknown) {
      setPauseError({
        id: serviceId,
        message: getApiErrorMessage(error, 'Unable to pause this service.'),
      });
    } finally {
      setPausing(false);
    }
  }

  if (!service) {
    const currentResult = result && result.id === id && result.attempt === attempt
      ? result
      : null;

    return (
      <Screen title="Service details" showNotifications={false} onBackPress={goBack}>
        <View style={styles.messageState}>
          {id && !currentResult ? (
            <>
              <ActivityIndicator color={colors.brand} />
              <Text style={styles.body}>Loading service details…</Text>
            </>
          ) : currentResult?.error ? (
            <>
              <Text style={styles.sectionTitle}>Unable to load service</Text>
              <Text style={styles.messageText}>{currentResult.error}</Text>
              <Action label="Try again" onPress={() => setAttempt((value) => value + 1)} />
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Service not found</Text>
              <Text style={styles.messageText}>This service may have been removed.</Text>
              <Action label="Back to services" onPress={goBack} />
            </>
          )}
        </View>
      </Screen>
    );
  }

  const published = service.status === 'published';
  const paused = service.status === 'paused';
  const statusLabel = published ? 'Published' : paused ? 'Paused' : 'Draft';
  const statusColor = published ? colors.success : paused ? colors.warning : colors.textMuted;
  const photos = service.photoDataUrls ?? [];
  const includedItems = (service.includedItems ?? '')
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  const startingPrice = service.pricingType === 'starting';
  const pricingType = String(service.pricingType);
  const quoteOnly = pricingType === 'quote' || pricingType === 'request_quote';
  const priceLabel = quoteOnly ? 'Pricing' : startingPrice ? 'Starting price' : 'Fixed price';
  const priceValue = quoteOnly
    ? 'Request quote'
    : `${startingPrice ? 'From ' : ''}₹${service.price}`;
  const hours = [service.startTime, service.endTime].filter(Boolean).join(' – ');

  return (
    <Screen title="Service details" showNotifications={false} onBackPress={goBack}>
      <View style={styles.hero}>
        {photos[0] ? (
          <Image source={{ uri: photos[0] }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={styles.heroIcon}>
            <Ionicons name="construct-outline" size={26} color={colors.brand} />
          </View>
        )}

        <View style={styles.infoContent}>
          <Text style={styles.secondary}>{service.category}</Text>
          <Text style={styles.serviceName}>{service.serviceName}</Text>
          <View style={[styles.statusPill, { backgroundColor: `${statusColor}1A` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{priceValue}</Text>
          <Text style={styles.secondary}>{priceLabel}</Text>
        </View>
        <View style={styles.metricDivider} />
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{service.duration || '—'}</Text>
          <Text style={styles.secondary}>Estimated duration</Text>
        </View>
      </View>

      {photos.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photoStrip}
        >
          {photos.map((photo, index) => (
            <Image
              key={`${index}-${photo.slice(-24)}`}
              source={{ uri: photo }}
              style={styles.galleryPhoto}
              resizeMode="cover"
              accessibilityLabel={`Service photo ${index + 1}`}
            />
          ))}
        </ScrollView>
      )}

      <Card>
        {!!service.description?.trim() && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.body}>{service.description}</Text>
            </View>
            <View style={styles.divider} />
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What’s included</Text>
          {includedItems.length ? (
            includedItems.map((item, index) => (
              <View key={`${index}-${item}`} style={styles.checkRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.brand} />
                <Text style={styles.checkText}>{item}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.body}>No included items added.</Text>
          )}
        </View>

        {!!service.extraCharges?.trim() && (
          <>
            <View style={styles.divider} />
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Extra charges</Text>
              <Text style={styles.body}>{service.extraCharges}</Text>
            </View>
          </>
        )}
      </Card>

      <Card>
        <DetailRow icon="location-outline" title="Service area">
          <Text style={styles.body}>{service.serviceArea || 'No service area selected'}</Text>
          {service.radiusKm > 0 && (
            <Text style={styles.secondary}>{service.radiusKm} km service radius</Text>
          )}
        </DetailRow>
        <View style={styles.divider} />
        <DetailRow icon="calendar-outline" title="Availability">
          <Text style={styles.body}>
            {service.availableDays?.join(', ') || 'No days selected'}
          </Text>
          {!!hours && <Text style={styles.secondary}>{hours}</Text>}
        </DetailRow>
      </Card>

      {pauseError?.id === service.id && (
        <Text accessibilityLiveRegion="polite" style={styles.messageText}>
          {pauseError.message}
        </Text>
      )}
      {(onEditService || (published && onPauseService)) && (
        <View style={styles.actions}>
          {published && onPauseService && (
            <View style={styles.actionSlot}>
              <Action
                label={pausing ? 'Pausing…' : 'Pause service'}
                disabled={pausing}
                outlined
                onPress={() => void pauseService(service.id)}
              />
            </View>
          )}
          {onEditService && (
            <View style={styles.actionSlot}>
              <Action label="Edit service" onPress={() => onEditService(service.id)} />
            </View>
          )}
        </View>
      )}
    </Screen>
  );
}

function DetailRow({
  icon,
  title,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={21} color={colors.brand} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {children}
      </View>
    </View>
  );
}

function Action({
  label,
  onPress,
  outlined = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  outlined?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outlined && styles.outlined,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Text style={[styles.buttonText, outlined && styles.outlinedText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.brandSoft,
  },
  heroImage: { width: 68, height: 68, borderRadius: radius.md, backgroundColor: colors.surface },
  heroIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: { color: colors.text, fontSize: 22, fontWeight: '800' },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  summary: { flexDirection: 'row', gap: spacing.md, padding: spacing.md },
  metric: { flex: 1, gap: spacing.xs },
  metricValue: { color: colors.text, fontSize: 20, fontWeight: '800' },
  metricDivider: { width: StyleSheet.hairlineWidth, backgroundColor: `${colors.textMuted}40` },
  photoStrip: { gap: spacing.sm },
  galleryPhoto: { width: 96, height: 72, borderRadius: radius.sm, backgroundColor: colors.brandSoft },
  section: { gap: spacing.sm, paddingVertical: spacing.xs },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  body: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  secondary: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  checkText: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 21 },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: `${colors.textMuted}40`,
    marginVertical: spacing.xs,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xs },
  infoIcon: {
    width: 36,
    height: 36,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: { flex: 1, gap: spacing.xs },
  messageState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  messageText: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionSlot: { flex: 1 },
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.brand,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlined: { backgroundColor: colors.surface },
  buttonText: { color: colors.surface, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  outlinedText: { color: colors.brand },
  dimmed: { opacity: 0.65 },
});