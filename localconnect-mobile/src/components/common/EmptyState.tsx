import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { ComponentProps } from 'react';
import { Card } from '@/components/common/Card';
import { colors, spacing, type } from '@/theme';

interface EmptyStateProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message: string;
  accentColor?: string;
  accentSoftColor?: string;
}

export function EmptyState({
  icon,
  title,
  message,
  accentColor = colors.brand,
  accentSoftColor = colors.brandSoft,
}: EmptyStateProps) {
  return (
    <Card style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: accentSoftColor }]}>
        <Ionicons name={icon} size={28} color={accentColor} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={[type.muted, styles.message]}>{message}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.sm },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  message: { textAlign: 'center' },
});
