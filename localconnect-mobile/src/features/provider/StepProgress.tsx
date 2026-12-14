import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function StepProgress({ activeStep }: { activeStep: 1 | 2 }) {
  return (
    <View style={styles.progress}>
      <View style={styles.step}>
        <View style={[styles.stepNumber, activeStep === 1 && styles.stepNumberActive]}>
          <Text style={[styles.numberText, activeStep === 1 && styles.numberTextActive]}>1</Text>
        </View>
        <View style={styles.stepCopy}>
          <Text style={styles.stepCaption}>STEP 1</Text>
          <Text style={[styles.stepTitle, activeStep === 1 && styles.stepTitleActive]}>Details & pricing</Text>
        </View>
      </View>
      <View style={[styles.connector, activeStep === 2 && styles.connectorActive]} />
      <View style={styles.step}>
        <View style={[styles.stepNumber, activeStep === 2 && styles.stepNumberActive]}>
          <Text style={[styles.numberText, activeStep === 2 && styles.numberTextActive]}>2</Text>
        </View>
        <View style={styles.stepCopy}>
          <Text style={styles.stepCaption}>STEP 2</Text>
          <Text style={[styles.stepTitle, activeStep === 2 && styles.stepTitleActive]}>Area & availability</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  step: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepNumber: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  stepNumberActive: { borderColor: colors.brand, backgroundColor: colors.brand },
  numberText: { color: colors.textMuted, fontSize: 13, fontWeight: '800' },
  numberTextActive: { color: colors.surface },
  stepCopy: { flex: 1, gap: 2 },
  stepCaption: { color: colors.textMuted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  stepTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  stepTitleActive: { color: colors.text },
  connector: { width: spacing.md, height: 2, marginHorizontal: spacing.xs, backgroundColor: colors.border },
  connectorActive: { backgroundColor: colors.brand },
});
