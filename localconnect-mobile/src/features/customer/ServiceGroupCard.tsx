import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ServiceCategory } from './home-catalog';
import { colors, radius, spacing } from '@/theme';

export function ServiceGroupCard({
  category,
  expanded,
  onToggle,
  onSelectService,
}: {
  category: ServiceCategory;
  expanded: boolean;
  onToggle: () => void;
  onSelectService: (service: string) => void;
}) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${category.name}, ${category.services.length} services`}
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <View style={[styles.icon, { backgroundColor: `${category.tint}20` }]}>
          <Ionicons name={category.icon} size={21} color={category.tint} />
        </View>
        <View style={styles.heading}>
          <Text style={styles.name}>{category.name}</Text>
          <Text style={styles.count}>{category.services.length} services</Text>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={19} color={colors.textMuted} />
      </Pressable>
      {expanded ? (
        <View style={styles.serviceList}>
          {category.services.map((service) => (
            <Pressable
              key={service}
              accessibilityRole="button"
              onPress={() => onSelectService(service)}
              style={({ pressed }) => [styles.serviceButton, pressed && styles.servicePressed]}
            >
              <Text style={styles.serviceName}>{service}</Text>
              <Ionicons name="arrow-forward" size={14} color="#E87928" />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: radius.lg, borderWidth: 1, borderColor: '#EEF0F2', overflow: 'hidden', shadowColor: '#18212B', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  header: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  icon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  heading: { flex: 1, gap: 3 },
  name: { color: colors.text, fontSize: 14, fontWeight: '800' },
  count: { color: colors.textMuted, fontSize: 11 },
  serviceList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  serviceButton: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, borderRadius: radius.full, backgroundColor: '#FFF6EF', borderWidth: 1, borderColor: '#FCE6D5' },
  serviceName: { color: colors.text, fontSize: 11, fontWeight: '600' },
  servicePressed: { backgroundColor: '#FFE7D4' },
  pressed: { opacity: 0.75 },
});
