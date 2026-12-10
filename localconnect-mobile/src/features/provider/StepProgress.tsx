import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function StepProgress({ activeStep }: { activeStep: 1 | 2 }) {
  return (
    <View style={styles.progress}>
      <View style={[styles.progressStep, activeStep === 1 && styles.progressActive]}>
        <Text style={[styles.progressText, activeStep === 1 && styles.progressTextActive]}>1  Details & pricing</Text>
      </View>
      <View style={[styles.progressStep, activeStep === 2 && styles.progressActive]}>
        <Text style={[styles.progressText, activeStep === 2 && styles.progressTextActive]}>2  Area & availability</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', backgroundColor: colors.brandSoft, borderRadius: radius.md, padding: 4, gap: 4 },
  progressStep: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm + 2, borderRadius: radius.sm },
  progressActive: { backgroundColor: colors.brand },
  progressText: { color: colors.brand, fontSize: 12, fontWeight: '700' },
  progressTextActive: { color: colors.surface },
});
