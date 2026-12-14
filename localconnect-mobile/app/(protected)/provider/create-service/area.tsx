import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView from 'react-native-maps';
import type { Region } from 'react-native-maps';
import { Screen } from '@/components/common/Screen';
import { createProviderService, updateProviderService } from '@/features/provider/api';
import { StepProgress } from '@/features/provider/StepProgress';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { getApiErrorMessage } from '@/services/api';
import { colors, radius, spacing } from '@/theme';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const times = ['7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'];
const initialRegion: Region = {
  latitude: 16.2354,
  longitude: 80.0493,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

export default function CreateServiceAreaScreen() {
  const router = useRouter();
  const draft = useProviderServiceStore((state) => state.draft);
  const editingServiceId = useProviderServiceStore((state) => state.editingServiceId);
  const updateDraft = useProviderServiceStore((state) => state.updateDraft);
  const addService = useProviderServiceStore((state) => state.addService);
  const updateService = useProviderServiceStore((state) => state.updateService);
  const resetDraft = useProviderServiceStore((state) => state.resetDraft);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapRegion, setMapRegion] = useState<Region>(() => ({
    ...initialRegion,
    latitude: draft.areaLatitude,
    longitude: draft.areaLongitude,
  }));
  const [timeChoice, setTimeChoice] = useState<'startTime' | 'endTime' | null>(null);
  const [savingStatus, setSavingStatus] = useState<'draft' | 'published' | 'editing' | null>(null);

  function toggleDay(day: string) {
    const availableDays = draft.availableDays.includes(day)
      ? draft.availableDays.filter((selected) => selected !== day)
      : [...draft.availableDays, day];
    updateDraft({ availableDays });
  }

  async function finish(status: 'published' | 'draft') {
    if (savingStatus) return;
    if (!draft.availableDays.length) {
      Alert.alert('Choose working days', 'Select at least one day you are available.');
      return;
    }
    if (!draft.serviceArea.trim()) {
      Alert.alert('Choose a service area', 'Add the area where you offer this service.');
      return;
    }
    if (times.indexOf(draft.startTime) >= times.indexOf(draft.endTime)) {
      Alert.alert('Check your working hours', 'The end time must be later than the start time.');
      return;
    }

    setSavingStatus(editingServiceId ? 'editing' : status);
    try {
      const input = { ...draft, price: Number(draft.price) };
      const service = editingServiceId
        ? await updateProviderService(editingServiceId, input)
        : await createProviderService({ ...input, status });
      if (editingServiceId) updateService(service);
      else addService(service);
      resetDraft();
      Alert.alert(
        editingServiceId ? 'Changes saved' : status === 'published' ? 'Service published' : 'Draft saved',
        editingServiceId
          ? 'Your service has been updated.'
          : status === 'published' ? 'Your service is now available to customers.' : 'You can find this service in My Services.',
        [{ text: 'Done', onPress: () => router.replace('/(protected)/provider/services') }],
      );
    } catch (error) {
      Alert.alert('Unable to save service', getApiErrorMessage(error));
    } finally {
      setSavingStatus(null);
    }
  }

  function chooseArea() {
    const point = `${mapRegion.latitude.toFixed(3)}, ${mapRegion.longitude.toFixed(3)}`;
    updateDraft({
      serviceArea: `Map area · ${point}`,
      areaLatitude: mapRegion.latitude,
      areaLongitude: mapRegion.longitude,
    });
    setMapOpen(false);
  }

  return (
    <Screen
      title={editingServiceId ? 'Edit service' : 'Create service'}
      showNotifications={false}
      onBackPress={() => router.back()}
      subtitle="Set where and when customers can book."
    >
      <StepProgress activeStep={2} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Service area<Text style={styles.requiredMark}> *</Text></Text>
        <Text style={styles.sectionHint}>Choose where you offer this service.</Text>
      </View>

      <View style={styles.areaCard}>
        <View style={styles.areaIcon}>
          <Ionicons name="location" size={23} color={colors.brand} />
        </View>
        <View style={styles.areaContent}>
          <Text style={styles.areaName}>{draft.serviceArea}</Text>
          <Text style={styles.areaPin}>{draft.radiusKm} km service radius</Text>
        </View>
        <Ionicons name="checkmark-circle" size={25} color={colors.brand} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add service area via map"
        onPress={() => setMapOpen(true)}
        style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}
      >
        <Ionicons name="map-outline" size={22} color={colors.brand} />
        <Text style={styles.mapButtonText}>Add area via map</Text>
      </Pressable>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Availability<Text style={styles.requiredMark}> *</Text></Text>
        <Text style={styles.sectionHint}>Set the days and working hours for this service.</Text>
      </View>

      <Text style={styles.requiredFieldLabel}>Working days<Text style={styles.requiredMark}> *</Text></Text>
      <View style={styles.dayRow}>
        {days.map((day) => {
          const selected = draft.availableDays.includes(day);
          return (
            <Pressable
              key={day}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              onPress={() => toggleDay(day)}
              style={({ pressed }) => [styles.dayChip, selected && styles.dayChipSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{day}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.timeRow}>
        <TimeField label="From" value={draft.startTime} onPress={() => setTimeChoice('startTime')} />
        <TimeField label="To" value={draft.endTime} onPress={() => setTimeChoice('endTime')} />
      </View>

      <View style={styles.previewCard}>
        <Text style={styles.previewTitle}>Customer preview</Text>
        <Text style={styles.previewHint}>This is how your service will appear to customers.</Text>
        <View style={styles.previewService}>
          <View style={styles.previewIcon}>
            {draft.photoDataUrls[0] ? (
              <Image source={{ uri: draft.photoDataUrls[0] }} style={styles.previewImage} />
            ) : (
              <Ionicons name="water" size={28} color={colors.brand} />
            )}
            {draft.photoDataUrls.length > 1 ? (
              <View style={styles.photoCountBadge}>
                <Text style={styles.photoCountText}>+{draft.photoDataUrls.length - 1}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.previewContent}>
            <Text style={styles.previewName}>{draft.serviceName || 'Your service'}</Text>
            <Text style={styles.previewMeta}>
              {draft.pricingType === 'starting' ? 'From' : 'Fixed'} ₹{draft.price || '0'}  ·  {draft.duration}
            </Text>
            {draft.description ? <Text style={styles.previewDescription} numberOfLines={2}>{draft.description}</Text> : null}
            {draft.includedItems ? <Text style={styles.previewDescription} numberOfLines={2}>Includes: {draft.includedItems}</Text> : null}
            {draft.extraCharges ? <Text style={styles.previewDescription} numberOfLines={1}>Extra: {draft.extraCharges}</Text> : null}
          </View>
        </View>
      </View>

      <View style={styles.actionRow}>
        {editingServiceId ? (
          <Pressable
            accessibilityRole="button"
            disabled={savingStatus !== null}
            onPress={() => void finish('draft')}
            style={({ pressed }) => [styles.publishButton, pressed && styles.pressed]}
          >
            {savingStatus === 'editing' ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.publishButtonText}>Save changes</Text>}
          </Pressable>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={savingStatus !== null}
              onPress={() => void finish('draft')}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
              {savingStatus === 'draft' ? <ActivityIndicator color={colors.brand} /> : <Text style={styles.secondaryButtonText}>Save draft</Text>}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={savingStatus !== null}
              onPress={() => void finish('published')}
              style={({ pressed }) => [styles.publishButton, pressed && styles.pressed]}
            >
              {savingStatus === 'published' ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.publishButtonText}>Publish service</Text>}
            </Pressable>
          </>
        )}
      </View>

      <Modal visible={timeChoice !== null} transparent animationType="fade" onRequestClose={() => setTimeChoice(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setTimeChoice(null)}>
          <View style={styles.timeModal}>
            <Text style={styles.modalTitle}>{timeChoice === 'startTime' ? 'Start time' : 'End time'}</Text>
            {times.map((time) => (
              <Pressable
                key={time}
                onPress={() => {
                  if (timeChoice) updateDraft({ [timeChoice]: time });
                  setTimeChoice(null);
                }}
                style={styles.timeOption}
              >
                <Text style={styles.timeOptionText}>{time}</Text>
                {(timeChoice === 'startTime' ? draft.startTime : draft.endTime) === time
                  ? <Ionicons name="checkmark-circle" size={20} color={colors.brand} />
                  : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={mapOpen} animationType="slide" onRequestClose={() => setMapOpen(false)}>
        <View style={styles.mapScreen}>
          <View style={styles.mapHeader}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close map" onPress={() => setMapOpen(false)} style={styles.mapClose}>
              <Ionicons name="close" size={23} color={colors.text} />
            </Pressable>
            <Text style={styles.mapTitle}>Choose service area</Text>
          </View>
          <View style={styles.mapWrap}>
            <MapView
              region={mapRegion}
              onRegionChangeComplete={setMapRegion}
              style={StyleSheet.absoluteFill}
            />
            <View pointerEvents="none" style={styles.mapPin}>
              <Ionicons name="location" size={38} color={colors.brand} />
            </View>
            <View pointerEvents="none" style={styles.radiusBadge}>
              <Text style={styles.radiusText}>5 km radius</Text>
            </View>
          </View>
          <View style={styles.mapFooter}>
            <Text style={styles.mapHint}>Move the map to set the center of your service area.</Text>
            <Pressable accessibilityRole="button" onPress={chooseArea} style={styles.publishButton}>
              <Text style={styles.publishButtonText}>Use this area</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function TimeField({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <View style={styles.timeField}>
      <Text style={styles.timeLabel}>{label}<Text style={styles.requiredMark}> *</Text></Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} time, ${value}`} onPress={onPress} style={styles.timeButton}>
        <Ionicons name="time-outline" size={20} color={colors.textMuted} />
        <Text style={styles.timeValue}>{value}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs, marginTop: spacing.sm },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  requiredMark: { color: '#D32F2F' },
  requiredFieldLabel: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  sectionHint: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  areaCard: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg, padding: spacing.md, backgroundColor: colors.brandSoft },
  areaIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#DBEAFE' },
  areaContent: { flex: 1, gap: spacing.xs },
  areaName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  areaPin: { color: colors.textMuted, fontSize: 14 },
  mapButton: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md, borderWidth: 1.5, borderColor: '#BFDBFE', borderRadius: radius.md, backgroundColor: colors.surface },
  mapButtonText: { color: colors.brand, fontSize: 15, fontWeight: '800' },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  dayChip: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  dayChipSelected: { borderColor: colors.brandSoft, backgroundColor: colors.brandSoft },
  dayText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  dayTextSelected: { color: colors.brand },
  timeRow: { flexDirection: 'row', gap: spacing.md },
  timeField: { flex: 1, gap: spacing.xs },
  timeLabel: { color: colors.textMuted, fontSize: 13 },
  timeButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.sm, backgroundColor: colors.surface },
  timeValue: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '700' },
  previewCard: { gap: spacing.sm, backgroundColor: colors.brandSoft, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.sm },
  previewTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  previewHint: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  previewService: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  previewIcon: { position: 'relative', width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: '#DBEAFE', overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  photoCountBadge: { position: 'absolute', right: spacing.xs, bottom: spacing.xs, borderRadius: radius.full, paddingHorizontal: spacing.xs, backgroundColor: '#0F172ACC' },
  photoCountText: { color: colors.surface, fontSize: 10, fontWeight: '800' },
  previewContent: { flex: 1, gap: spacing.xs },
  previewName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  previewMeta: { color: colors.textMuted, fontSize: 14 },
  previewDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  actionRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  secondaryButton: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.brand, borderRadius: radius.md, backgroundColor: colors.surface },
  secondaryButtonText: { color: colors.brand, fontSize: 15, fontWeight: '800' },
  publishButton: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.brand },
  publishButtonText: { color: colors.surface, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: '#0F172A88' },
  timeModal: { maxHeight: '80%', borderRadius: radius.xl, padding: spacing.lg, backgroundColor: colors.surface },
  modalTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.sm },
  timeOption: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border },
  timeOptionText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  mapScreen: { flex: 1, backgroundColor: colors.surface },
  mapHeader: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  mapClose: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.brandSoft },
  mapTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  mapWrap: { flex: 1 },
  mapPin: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', marginTop: -22 },
  radiusBadge: { position: 'absolute', top: spacing.md, alignSelf: 'center', backgroundColor: colors.surface, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, elevation: 3 },
  radiusText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  mapFooter: { gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl },
  mapHint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
});
