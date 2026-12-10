import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getDemoCategories } from '@/features/customer/home-catalog';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { colors, radius, spacing } from '@/theme';

type Choice = 'category' | 'service' | 'pricing' | 'duration' | null;
const durations = ['15–30 min', '30–45 min', '45–60 min', '60–90 min', '90+ min'];
const categories = getDemoCategories();

export default function CreateServiceDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const draft = useProviderServiceStore((state) => state.draft);
  const updateDraft = useProviderServiceStore((state) => state.updateDraft);
  const [choice, setChoice] = useState<Choice>(null);
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const category = categories.find((item) => item.name === draft.category) ?? categories[0];
  const choices = choice === 'category'
    ? categories.map((item) => item.name)
    : choice === 'service'
      ? category.services
      : choice === 'pricing'
        ? ['Starting at', 'Fixed price']
        : durations;
  const choiceTitle = choice === 'category'
    ? 'Choose a category'
    : choice === 'service'
      ? 'Choose a service'
      : choice === 'pricing'
        ? 'Choose a pricing type'
        : 'Estimated duration';

  function continueToAvailability() {
    if (!draft.serviceName.trim()) {
      Alert.alert('Service name required', 'Choose the service you want to offer.');
      return;
    }
    if (!draft.description.trim() || !draft.includedItems.trim()) {
      Alert.alert('Add service details', 'Enter a short description and what the service includes.');
      return;
    }
    if (!draft.price.trim() || !Number.isFinite(Number(draft.price)) || Number(draft.price) <= 0) {
      Alert.alert('Enter a valid price', 'Set a starting price greater than zero.');
      return;
    }
    router.push('/(protected)/provider/create-service/area');
  }

  async function choosePhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Allow photo access to add an image to this service.');
      return;
    }

    setPickingPhoto(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.45,
        base64: true,
        preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      const mimeType = asset.mimeType;
      if (!asset.base64 || !mimeType || !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        Alert.alert('Unsupported photo', 'Choose a JPEG, PNG, or WebP image.');
        return;
      }
      const photoDataUrl = `data:${mimeType};base64,${asset.base64}`;
      if (photoDataUrl.length > 2_000_000) {
        Alert.alert('Photo is too large', 'Choose a smaller image (under 2 MB after compression).');
        return;
      }
      updateDraft({ photoDataUrl });
    } catch (error) {
      Alert.alert('Unable to open photos', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setPickingPhoto(false);
    }
  }

  function selectChoice(value: string) {
    if (choice === 'category') {
      const nextCategory = categories.find((item) => item.name === value);
      updateDraft({ category: value, serviceName: nextCategory?.services[0] ?? value });
    } else if (choice === 'service') {
      updateDraft({ serviceName: value });
    } else if (choice === 'pricing') {
      updateDraft({ pricingType: value === 'Starting at' ? 'starting' : 'fixed' });
    } else if (choice === 'duration') {
      updateDraft({ duration: value });
    }
    setChoice(null);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.pageHeader}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="location" size={31} color={colors.brand} />
          </View>
          <Text style={styles.brandName}>LocalConnect</Text>
        </View>
        <View style={styles.titleRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={28} color={colors.text} />
          </Pressable>
          <Text style={styles.pageTitle}>Create service</Text>
          <View style={styles.backButtonSpacer} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionBanner}>
          <Ionicons name="briefcase-outline" size={27} color={colors.text} />
          <Text style={styles.sectionTitle}>Service details</Text>
        </View>

        <ChoiceField
          icon="grid-outline"
          label="Category"
          required
          value={draft.category.replace(/\s+Services$/, '')}
          onPress={() => setChoice('category')}
        />
        <ChoiceField
          icon="construct-outline"
          label="Service"
          required
          value={draft.serviceName}
          onPress={() => setChoice('service')}
        />

        <FieldLabel icon="document-text-outline" label="Description" required />
        <TextInput
          accessibilityLabel="Service description"
          maxLength={800}
          placeholder="Description"
          placeholderTextColor={colors.inactive}
          value={draft.description}
          onChangeText={(description) => updateDraft({ description })}
          style={styles.input}
        />
        <FieldLabel icon="checkmark-circle-outline" label="What’s included" required />
        <TextInput
          accessibilityLabel="What is included in this service?"
          maxLength={2000}
          placeholder="List the work, materials, or tasks included"
          placeholderTextColor={colors.inactive}
          value={draft.includedItems}
          onChangeText={(includedItems) => updateDraft({ includedItems })}
          style={styles.input}
        />

        <FieldLabel icon="image-outline" label="Add photo" optional />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={draft.photoDataUrl ? 'Change service photo' : 'Add optional service photo'}
          disabled={pickingPhoto}
          onPress={() => void choosePhoto()}
          style={({ pressed }) => [styles.photoDropzone, pressed && styles.pressed]}
        >
          {draft.photoDataUrl ? (
            <Image source={{ uri: draft.photoDataUrl }} style={styles.dropzoneImage} />
          ) : (
            <>
              <Ionicons name="images-outline" size={34} color={colors.textMuted} />
              <Text style={styles.dropzoneText}>
                {pickingPhoto ? 'Opening photos…' : 'Add photo (optional)'}
              </Text>
            </>
          )}
        </Pressable>
        {draft.photoDataUrl ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove service photo"
            onPress={() => updateDraft({ photoDataUrl: null })}
            style={styles.removePhoto}
          >
            <Ionicons name="close-circle" size={22} color={colors.textMuted} />
            <Text style={styles.removePhotoText}>Remove photo</Text>
          </Pressable>
        ) : null}

        <View style={styles.priceRow}>
          <View style={styles.priceTypeColumn}>
            <FieldLabel icon="wallet-outline" label="Pricing type" required />
            <ChoiceField
              value={draft.pricingType === 'starting' ? 'Starting at' : 'Fixed price'}
              onPress={() => setChoice('pricing')}
              compact
            />
          </View>
          <View style={styles.priceAmountColumn}>
            <FieldLabel icon="pricetag-outline" label={draft.pricingType === 'starting' ? 'Starting price' : 'Price'} required />
            <View style={styles.priceInputShell}>
              <Text style={styles.currency}>₹</Text>
              <TextInput
                accessibilityLabel="Service price in rupees"
                keyboardType="number-pad"
                placeholder="299"
                placeholderTextColor={colors.inactive}
                value={draft.price}
                onChangeText={(price) => updateDraft({ price: price.replace(/\D/g, '') })}
                style={styles.priceInput}
              />
            </View>
          </View>
        </View>

        <FieldLabel icon="time-outline" label="Estimated duration" required />
        <ChoiceField
          value={draft.duration}
          onPress={() => setChoice('duration')}
          compact
        />

        <FieldLabel icon="information-circle-outline" label="Extra charges" />
        <TextInput
          accessibilityLabel="Extra charges"
          placeholder="e.g. Replacement parts quoted separately"
          placeholderTextColor={colors.inactive}
          value={draft.extraCharges}
          onChangeText={(extraCharges) => updateDraft({ extraCharges })}
          style={styles.input}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <Pressable
          accessibilityRole="button"
          onPress={continueToAvailability}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonText}>Continue</Text>
        </Pressable>
      </View>

      <Modal visible={choice !== null} transparent animationType="fade" onRequestClose={() => setChoice(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setChoice(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>{choiceTitle}</Text>
            <ScrollView style={styles.optionList} keyboardShouldPersistTaps="handled">
              {choices.map((item) => (
                <Pressable key={item} onPress={() => selectChoice(item)} style={styles.option}>
                  <Text style={styles.optionText}>{item}</Text>
                  {(choice === 'category'
                    ? draft.category === item
                    : choice === 'service'
                      ? draft.serviceName === item
                      : choice === 'pricing'
                        ? (draft.pricingType === 'starting' ? 'Starting at' : 'Fixed price') === item
                        : draft.duration === item)
                    ? <Ionicons name="checkmark-circle" size={21} color={colors.brand} />
                    : null}
                </Pressable>
              ))}
            </ScrollView>
            <Pressable accessibilityRole="button" onPress={() => setChoice(null)} style={styles.modalCancel}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function FieldLabel({ icon, label, optional = false, required = false }: { icon: ComponentProps<typeof Ionicons>['name']; label: string; optional?: boolean; required?: boolean }) {
  return (
    <View style={styles.labelRow}>
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text style={styles.fieldLabel}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>
      {optional ? <Text style={styles.optionalLabel}>(optional)</Text> : null}
    </View>
  );
}

function ChoiceField({
  icon,
  label,
  required = false,
  value,
  onPress,
  compact = false,
}: {
  icon?: ComponentProps<typeof Ionicons>['name'];
  label?: string;
  required?: boolean;
  value: string;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <View style={styles.field}>
      {label ? <FieldLabel icon={icon ?? 'ellipse-outline'} label={label} required={required} /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label ?? 'Select'}: ${value}`}
        onPress={onPress}
        style={({ pressed }) => [styles.choiceField, compact && styles.choiceCompact, pressed && styles.pressed]}
      >
        <Text numberOfLines={1} style={styles.choiceText}>{value}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  pageHeader: { paddingHorizontal: spacing.lg },
  brandRow: { height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  brandMark: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.brandSoft },
  brandName: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  titleRow: { height: 56, flexDirection: 'row', alignItems: 'center' },
  backButton: { width: 42, height: 44, justifyContent: 'center' },
  backButtonSpacer: { width: 42 },
  pageTitle: { flex: 1, color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  scroll: { flex: 1 },
  form: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.md },
  sectionBanner: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.brandSoft },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  field: { gap: spacing.xs },
  labelRow: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fieldLabel: { color: colors.text, fontSize: 15, fontWeight: '800' },
  requiredMark: { color: '#D32F2F' },
  optionalLabel: { color: colors.textMuted, fontSize: 14 },
  input: {
    minHeight: 44,
    borderWidth: 1.4,
    borderColor: '#9897B1',
    borderRadius: 10,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  photoDropzone: {
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#8C86D9',
    borderRadius: radius.md,
    backgroundColor: '#F8F7FF',
    overflow: 'hidden',
  },
  dropzoneImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  dropzoneText: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },
  removePhoto: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: -spacing.sm },
  removePhotoText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  priceRow: { flexDirection: 'row', gap: spacing.md },
  priceTypeColumn: { flex: 1.05, gap: spacing.xs },
  priceAmountColumn: { flex: 1, gap: spacing.xs },
  priceInputShell: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1.4,
    borderColor: '#9897B1',
    borderRadius: 10,
    paddingHorizontal: spacing.md + 2,
    backgroundColor: colors.surface,
  },
  currency: { color: colors.text, fontSize: 17, fontWeight: '600' },
  priceInput: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: spacing.sm },
  choiceField: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderWidth: 1.4,
    borderColor: '#9897B1',
    borderRadius: 10,
    paddingHorizontal: spacing.md + 2,
    backgroundColor: colors.surface,
  },
  choiceCompact: { minHeight: 44 },
  choiceText: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '500' },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, backgroundColor: colors.surface },
  primaryButton: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.brand },
  primaryButtonText: { color: colors.surface, fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: '#0F172A88' },
  modalCard: { maxHeight: '80%', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  optionList: { flexGrow: 0 },
  option: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border },
  optionText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  modalCancel: { alignItems: 'center', paddingVertical: spacing.sm },
  modalCancelText: { color: colors.brand, fontWeight: '700', fontSize: 15 },
});
