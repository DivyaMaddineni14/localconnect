import type { PropsWithChildren, ReactElement } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, type } from '@/theme';

interface ScreenProps extends PropsWithChildren {
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
}

export function Screen({ title, subtitle, children, scroll = true, refreshControl }: ScreenProps) {
  const insets = useSafeAreaInsets();

  const body = (
    <View
      style={[
        styles.content,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
    >
      {title ? <Text style={type.title}>{title}</Text> : null}
      {subtitle ? <Text style={[type.muted, styles.subtitle]}>{subtitle}</Text> : null}
      {children}
    </View>
  );

  if (!scroll) {
    return <View style={styles.flex}>{body}</View>;
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.scrollContent}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    >
      {body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1 },
  content: { flex: 1, paddingHorizontal: spacing.lg, gap: spacing.md },
  subtitle: { marginTop: -spacing.xs },
});

