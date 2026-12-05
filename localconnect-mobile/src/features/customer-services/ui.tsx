import { Card } from '@/components/common/Card'
import { colors, radius, spacing } from '@/theme'
import type { ReactNode } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[styles.screen, footer ? styles.footerBackground : null]}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  )
}

export { Card }

export function Action({ label, onPress, secondary = false }: {
  label: string
  onPress: () => void
  secondary?: boolean
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.button, secondary && styles.secondary, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  )
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.md },
  footerBackground: { backgroundColor: '#FFFFFF' },
  footer: {
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  heading: { color: colors.text, fontSize: 19, fontWeight: '700' },
  body: { color: colors.textMuted, fontSize: 16, lineHeight: 23 },
  price: { color: colors.brand, fontSize: 18, fontWeight: '700' },
  rating: { color: colors.warning, fontSize: 15, fontWeight: '700' },
  error: { color: '#A91B1B', fontSize: 15 },
  status: { color: '#80530D', fontWeight: '700', fontSize: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { backgroundColor: colors.brand, borderRadius: radius.md, padding: 13, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  secondary: { backgroundColor: '#EEEAFE' },
  secondaryText: { color: '#4528B9' },
  pressed: { opacity: 0.74 },
  input: { color: colors.text, backgroundColor: '#FFFFFF', borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: 14, fontSize: 16 },
})