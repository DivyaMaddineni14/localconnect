import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

const TIME_SLOTS = [
  { id: '08:00', label: '08:00 AM', hour: 8 },
  { id: '10:00', label: '10:00 AM', hour: 10 },
  { id: '12:00', label: '12:00 PM', hour: 12 },
  { id: '14:00', label: '02:00 PM', hour: 14 },
  { id: '16:00', label: '04:00 PM', hour: 16 },
  { id: '18:00', label: '06:00 PM', hour: 18 },
];

export function TimeSlotGrid({
  date,
  selectedSlot,
  onSelect,
}: {
  date: string | null;
  selectedSlot: string | null;
  onSelect: (slot: string) => void;
}) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <View style={styles.grid}>
      {TIME_SLOTS.map((slot) => {
        const unavailable = !date || (date === today && slot.hour <= now.getHours()) || slot.hour === 14;
        const selected = slot.id === selectedSlot;
        return (
          <Pressable
            key={slot.id}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled: unavailable }}
            disabled={unavailable}
            onPress={() => onSelect(slot.id)}
            style={({ pressed }) => [
              styles.slot,
              selected && styles.selected,
              unavailable && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.label, selected && styles.selectedText, unavailable && styles.disabledText]}>
              {slot.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  slot: { width: '30%', minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: '#E7E9EB', backgroundColor: '#FFFFFF', paddingHorizontal: 3 },
  selected: { backgroundColor: '#EF741D', borderColor: '#EF741D' },
  disabled: { backgroundColor: '#F3F4F5', borderColor: '#ECEDEF' },
  label: { color: colors.text, fontSize: 11, fontWeight: '600' },
  selectedText: { color: '#FFFFFF' },
  disabledText: { color: '#B6BDC3' },
  pressed: { opacity: 0.72 },
});
