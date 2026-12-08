import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export type BookingDate = {
  id: string;
  weekday: string;
  day: string;
  month: string;
  available: boolean;
};

export function createBookingDates(): BookingDate[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index);
    return {
      id: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      weekday: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      day: String(date.getDate()),
      month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
      available: index !== 5,
    };
  });
}

export function DateSelector({
  dates,
  selectedDate,
  onSelect,
}: {
  dates: BookingDate[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {dates.map((date) => {
        const selected = date.id === selectedDate;
        return (
          <Pressable
            key={date.id}
            accessibilityRole="button"
            accessibilityLabel={`${date.weekday}, ${date.month} ${date.day}${date.available ? '' : ', unavailable'}`}
            accessibilityState={{ selected, disabled: !date.available }}
            disabled={!date.available}
            onPress={() => onSelect(date.id)}
            style={({ pressed }) => [
              styles.day,
              selected && styles.selected,
              !date.available && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.weekday, selected && styles.selectedText, !date.available && styles.disabledText]}>
              {date.weekday}
            </Text>
            <View style={[styles.dateCircle, selected && styles.selectedCircle]}>
              <Text style={[styles.date, selected && styles.selectedDayText, !date.available && styles.disabledText]}>
                {date.day}
              </Text>
            </View>
            <Text style={[styles.month, selected && styles.selectedText, !date.available && styles.disabledText]}>
              {date.month}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingVertical: 2 },
  day: { width: 56, minHeight: 92, alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: radius.lg, borderWidth: 1, borderColor: '#ECEFF2', backgroundColor: '#FFFFFF' },
  selected: { backgroundColor: '#FFF4E9', borderColor: '#F08A3C' },
  weekday: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  dateCircle: { width: 32, height: 32, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  selectedCircle: { backgroundColor: '#EF741D' },
  date: { color: colors.text, fontSize: 14, fontWeight: '700' },
  month: { color: colors.textMuted, fontSize: 10, fontWeight: '600' },
  selectedText: { color: '#C6530C' },
  selectedDayText: { color: '#FFFFFF' },
  disabled: { backgroundColor: '#F5F6F7', borderColor: '#F1F2F3' },
  disabledText: { color: '#BBC2C8' },
  pressed: { opacity: 0.76 },
});
