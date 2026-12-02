import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { Card } from '@/components/common/Card';
import { colors, radius, spacing } from '@/theme';

type ServiceStatus = 'active' | 'paused';

interface Service {
  id: string;
  name: string;
  pricing: string;
  duration: string;
  status: ServiceStatus;
}

const initialServices: Service[] = [
  { id: '1', name: 'AC repair', pricing: 'Starting from ₹499', duration: '60 min', status: 'active' },
  { id: '2', name: 'AC installation', pricing: 'Fixed price ₹1,499', duration: '90 min', status: 'active' },
  { id: '3', name: 'AC maintenance', pricing: 'Starting from ₹399', duration: '45 min', status: 'paused' },
];

export default function ProviderServicesScreen() {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setServices(initialServices.map((service) => ({ ...service })));
      setRefreshing(false);
    }, 900);
  };

  const toggleStatus = (id: string) => {
    setServices((current) =>
      current.map((service) =>
        service.id === id
          ? { ...service, status: service.status === 'active' ? 'paused' : 'active' }
          : service,
      ),
    );
  };

  return (
    <Screen
      title="Manage services"
      subtitle="Services currently offered by your business"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand]}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add new service"
        onPress={() => {}}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Ionicons name="add" size={18} color={colors.surface} />
        <Text style={styles.addButtonLabel}>Add new service</Text>
      </Pressable>

      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          onPress={() => toggleStatus(service.id)}
        />
      ))}
    </Screen>
  );
}

function ServiceCard({ service, onPress }: { service: Service; onPress: () => void }) {
  const isActive = service.status === 'active';

  return (
    <Card style={styles.serviceCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${service.name}, ${isActive ? 'active' : 'paused'}. Tap to toggle.`}
        onPress={onPress}
        style={({ pressed }) => [styles.serviceRow, pressed && styles.pressed]}
      >
        <View style={styles.serviceIcon}>
          <Ionicons name="sparkles" size={22} color={colors.brand} />
        </View>
        <View style={styles.serviceContent}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceMeta}>
            {service.pricing} • {service.duration}
          </Text>
        </View>
        <View style={[styles.statusPill, isActive ? styles.statusActive : styles.statusPaused]}>
          <Text
            style={[
              styles.statusLabel,
              { color: isActive ? colors.success : colors.warning },
            ]}
          >
            {isActive ? 'Active' : 'Paused'}
          </Text>
        </View>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.success,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
  },
  addButtonLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.surface,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  pressed: { opacity: 0.75 },
  serviceCard: { padding: spacing.md },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  serviceIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceContent: { flex: 1, gap: spacing.xs },
  serviceName: { fontSize: 16, fontWeight: '700', color: colors.text },
  serviceMeta: { fontSize: 13, color: colors.textMuted },
  statusPill: {
    borderRadius: radius.full,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  statusActive: { backgroundColor: colors.successSoft },
  statusPaused: { backgroundColor: colors.warningSoft },
  statusLabel: { fontSize: 12, fontWeight: '700' },
});

