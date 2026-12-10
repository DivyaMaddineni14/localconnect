import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { fetchProviderServices, updateProviderServiceStatus } from '@/features/provider/api';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { getApiErrorMessage } from '@/services/api';
import { colors, radius, spacing } from '@/theme';

export default function ProviderServicesScreen() {
  const router = useRouter();
  const services = useProviderServiceStore((state) => state.services);
  const setServices = useProviderServiceStore((state) => state.setServices);
  const updateService = useProviderServiceStore((state) => state.updateService);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadServices() {
    setLoading(true);
    setLoadError(null);
    try {
      setServices(await fetchProviderServices());
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Unable to load your services.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadServices();
  }, []);

  async function toggleStatus(id: string, currentStatus: 'published' | 'paused') {
    if (updatingId) return;
    setUpdatingId(id);
    try {
      const service = await updateProviderServiceStatus(
        id,
        currentStatus === 'published' ? 'paused' : 'published',
      );
      updateService(service);
    } catch (error) {
      Alert.alert('Unable to update service', getApiErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <Screen title="My Services" subtitle="Manage the services customers can book.">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add service"
        onPress={() => router.push('/(protected)/provider/create-service')}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Ionicons name="add" size={21} color={colors.surface} />
        <Text style={styles.addButtonLabel}>Add service</Text>
      </Pressable>

      {loading ? <ActivityIndicator color={colors.brand} /> : null}
      {loadError ? (
        <View style={styles.loadError}>
          <Text style={styles.loadErrorText}>{loadError}</Text>
          <Pressable accessibilityRole="button" onPress={() => void loadServices()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !loadError && services.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="briefcase-outline" size={32} color={colors.brand} />
          </View>
          <Text style={styles.emptyTitle}>Your services will appear here</Text>
          <Text style={styles.emptyText}>Add your first service to help nearby customers find you.</Text>
        </View>
      ) : null}
      {!loading && !loadError && services.length > 0 ? (
        services.map((service) => {
          const isPublished = service.status === 'published';
          const isPaused = service.status === 'paused';
          const interactive = service.status !== 'draft';
          return (
            <Card key={service.id} style={styles.serviceCard}>
              <Pressable
                accessibilityRole={interactive ? 'button' : undefined}
                accessibilityLabel={`${service.serviceName}, ${service.status}${interactive ? '. Tap to toggle active status.' : ''}`}
                disabled={!interactive || updatingId !== null}
                onPress={() => {
                  if (service.status !== 'draft') void toggleStatus(service.id, service.status);
                }}
                style={({ pressed }) => [styles.serviceRow, pressed && styles.pressed]}
              >
                {service.photoDataUrl ? (
                  <Image source={{ uri: service.photoDataUrl }} style={styles.servicePhoto} />
                ) : (
                  <View style={styles.serviceIcon}>
                    <Ionicons name="sparkles" size={22} color={colors.brand} />
                  </View>
                )}
                <View style={styles.serviceContent}>
                  <Text style={styles.serviceName}>{service.serviceName}</Text>
                  <Text style={styles.serviceMeta}>
                    {service.status === 'draft'
                      ? 'Draft'
                      : `${service.pricingType === 'starting' ? 'From' : 'Fixed'} ₹${service.price}`} · {service.duration}
                  </Text>
                  <Text style={styles.serviceArea} numberOfLines={1}>{service.serviceArea}</Text>
                </View>
                <View style={[styles.statusPill, isPublished ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusLabel, { color: isPublished ? colors.success : colors.textMuted }]}>
                    {updatingId === service.id ? 'Saving' : service.status === 'published' ? 'Active' : isPaused ? 'Paused' : 'Draft'}
                  </Text>
                </View>
              </Pressable>
            </Card>
          );
        })
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.brand,
    borderRadius: radius.md,
    paddingVertical: spacing.md + 2,
  },
  addButtonLabel: { fontSize: 15, fontWeight: '700', color: colors.surface },
  pressed: { opacity: 0.75 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl, gap: spacing.md },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  emptyText: { fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center' },
  loadError: { gap: spacing.sm, alignItems: 'center', padding: spacing.md, backgroundColor: colors.dangerSoft, borderRadius: radius.md },
  loadErrorText: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  retryText: { color: colors.brand, fontSize: 14, fontWeight: '700' },
  serviceCard: { padding: spacing.md },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  serviceIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servicePhoto: { width: 52, height: 52, borderRadius: radius.lg, backgroundColor: colors.brandSoft },
  serviceContent: { flex: 1, gap: spacing.xs },
  serviceName: { fontSize: 16, fontWeight: '700', color: colors.text },
  serviceMeta: { fontSize: 13, color: colors.textMuted },
  serviceArea: { fontSize: 12, color: colors.textMuted },
  statusPill: { borderRadius: radius.full, paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.md },
  statusActive: { backgroundColor: colors.successSoft },
  statusInactive: { backgroundColor: colors.brandSoft },
  statusLabel: { fontSize: 12, fontWeight: '700' },
});
