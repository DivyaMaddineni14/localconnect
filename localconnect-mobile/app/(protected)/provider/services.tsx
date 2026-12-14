import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { deleteProviderService, fetchProviderServices, updateProviderServiceStatus } from '@/features/provider/api';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { getApiErrorMessage } from '@/services/api';
import { colors, radius, spacing } from '@/theme';

export default function ProviderServicesScreen() {
  const router = useRouter();
  const services = useProviderServiceStore((state) => state.services);
  const setServices = useProviderServiceStore((state) => state.setServices);
  const updateService = useProviderServiceStore((state) => state.updateService);
  const removeService = useProviderServiceStore((state) => state.removeService);
  const beginEditing = useProviderServiceStore((state) => state.beginEditing);
  const resetDraft = useProviderServiceStore((state) => state.resetDraft);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
    if (updatingId || deletingId) return;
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

  function editService(service: (typeof services)[number]) {
    beginEditing(service);
    router.push('/(protected)/provider/create-service');
  }

  function confirmDelete(service: (typeof services)[number]) {
    if (updatingId || deletingId) return;
    Alert.alert(
      'Delete service?',
      `"${service.serviceName}" will be permanently deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void deleteService(service.id) },
      ],
    );
  }

  async function deleteService(id: string) {
    if (updatingId || deletingId) return;
    setDeletingId(id);
    try {
      await deleteProviderService(id);
      removeService(id);
    } catch (error) {
      Alert.alert('Unable to delete service', getApiErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Screen title="My Services" subtitle="Manage the services customers can book.">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add service"
        onPress={() => {
          resetDraft();
          router.push('/(protected)/provider/create-service');
        }}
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
              <View style={styles.serviceRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`View details for ${service.serviceName}`}
                  onPress={() => router.push({
                    pathname: '/(protected)/provider/service/[id]',
                    params: { id: service.id },
                  })}
                  style={({ pressed }) => [styles.serviceSummary, pressed && styles.pressed]}
                >
                  {service.photoDataUrls[0] ? (
                    <Image source={{ uri: service.photoDataUrls[0] }} style={styles.servicePhoto} />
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
                  <Ionicons name="chevron-forward" size={18} color={colors.inactive} />
                </Pressable>
                <View style={styles.serviceRight}>
                  <Pressable
                    accessibilityRole={interactive ? 'button' : undefined}
                    accessibilityLabel={interactive
                      ? `Toggle ${service.serviceName} status, currently ${service.status}`
                      : `${service.serviceName} is a draft`}
                    disabled={!interactive || updatingId !== null || deletingId !== null}
                    onPress={() => {
                      if (service.status !== 'draft') void toggleStatus(service.id, service.status);
                    }}
                    style={({ pressed }) => [
                      styles.statusPill,
                      isPublished ? styles.statusActive : styles.statusInactive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.statusLabel, { color: isPublished ? colors.success : colors.textMuted }]}>
                      {updatingId === service.id
                        ? 'Saving'
                        : deletingId === service.id
                          ? 'Deleting'
                          : service.status === 'published' ? 'Active' : isPaused ? 'Paused' : 'Draft'}
                    </Text>
                  </Pressable>
                  <View style={styles.actionIcons}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${service.serviceName}`}
                      disabled={updatingId !== null || deletingId !== null}
                      onPress={() => editService(service)}
                      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                    >
                      <Ionicons name="create-outline" size={20} color={colors.brand} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${service.serviceName}`}
                      disabled={updatingId !== null || deletingId !== null}
                      onPress={() => confirmDelete(service)}
                      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                    >
                      {deletingId === service.id
                        ? <ActivityIndicator size="small" color={colors.danger} />
                        : <Ionicons name="trash-outline" size={19} color={colors.danger} />}
                    </Pressable>
                  </View>
                </View>
              </View>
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
  serviceSummary: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  serviceRight: { alignItems: 'flex-end', gap: spacing.sm },
  actionIcons: { flexDirection: 'row', gap: spacing.sm },
  iconButton: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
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
