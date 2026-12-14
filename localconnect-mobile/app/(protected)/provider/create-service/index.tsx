import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getDemoCategories } from '@/features/customer/home-catalog';
import { StepProgress } from '@/features/provider/StepProgress';
import { useProviderServiceStore } from '@/features/provider/service-store';
import { colors, radius, spacing } from '@/theme';

type Choice = 'category' | 'service' | 'pricing' | 'duration' | null;
const durations = ['15–30 min', '30–45 min', '45–60 min', '60–90 min', '90+ min'];
const categories = getDemoCategories();
const maxServicePhotos = 10;
const maxPhotoDataUrlLength = 650_000;
const maxPhotoPayloadLength = 3_250_000;

export default function CreateServiceDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const draft = useProviderServiceStore((state) => state.draft);
  const editingServiceId = useProviderServiceStore((state) => state.editingServiceId);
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
    const remainingSlots = maxServicePhotos - draft.photoDataUrls.length;
    if (remainingSlots <= 0) {
      Alert.alert('Photo limit reached', `You can add up to ${maxServicePhotos} photos.`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Allow photo access to add an image to this service.');
      return;
    }

    setPickingPhoto(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        quality: 0.45,
        base64: true,
        preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (result.canceled) return;

      const selectedPhotos: string[] = [];
      const currentPhotoPayloadLength = draft.photoDataUrls.reduce((total, photo) => total + photo.length, 0);
      let selectedPayloadLength = 0;
      let unsupportedCount = 0;
      let oversizedCount = 0;
      let duplicateCount = 0;
      for (const asset of result.assets.slice(0, remainingSlots)) {
        const mimeType = asset.mimeType;
        if (!asset.base64 || !mimeType || !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
          unsupportedCount += 1;
          continue;
        }

        const photoDataUrl = `data:${mimeType};base64,${asset.base64}`;
        if (
          photoDataUrl.length > maxPhotoDataUrlLength
          || currentPhotoPayloadLength + selectedPayloadLength + photoDataUrl.length > maxPhotoPayloadLength
        ) {
          oversizedCount += 1;
          continue;
        }
        if (draft.photoDataUrls.includes(photoDataUrl) || selectedPhotos.includes(photoDataUrl)) {
          duplicateCount += 1;
          continue;
        }
        selectedPhotos.push(photoDataUrl);
        selectedPayloadLength += photoDataUrl.length;
      }

      if (selectedPhotos.length) {
        updateDraft({ photoDataUrls: [...draft.photoDataUrls, ...selectedPhotos] });
      }

      const skippedReasons = [
        unsupportedCount ? `${unsupportedCount} unsupported` : '',
        oversizedCount ? `${oversizedCount} too large` : '',
        duplicateCount ? `${duplicateCount} already added` : '',
      ].filter(Boolean);
      if (skippedReasons.length) {
        Alert.alert(
          'Some photos were skipped',
          `${skippedReasons.join(', ')}. Use JPEG, PNG, or WebP photos under 650 KB each and keep the total upload under 3.25 MB.`,
        );
      }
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
      style={[styles.screen, { paddingTop: insets.top + spacing.lg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.pageHeader}>
        <View style={styles.titleRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.replace('/(protected)/provider/services')}
            hitSlop={8}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={styles.pageTitle}>{editingServiceId ? 'Edit service' : 'Create service'}</Text>
        </View>
        <Text style={styles.subtitle}>Add details and pricing for your service.</Text>
        <StepProgress activeStep={1} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionBanner}>
          <View style={styles.sectionBannerIcon}>
            <Ionicons name="briefcase-outline" size={24} color={colors.brand} />
          </View>
          <View style={styles.sectionBannerCopy}>
            <Text style={styles.sectionTitle}>Build your service listing</Text>
            <Text style={styles.sectionHint}>Start with the details customers look for.</Text>
          </View>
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

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionHeadingTitle}>Describe your service</Text>
          <Text style={styles.sectionHeadingHint}>Be clear about the work and what customers receive.</Text>
        </View>
        <FieldLabel icon="document-text-outline" label="Description" required />
        <TextInput
          accessibilityLabel="Service description"
          maxLength={800}
          multiline
          placeholder="Explain what you do and what customers can expect"
          placeholderTextColor={colors.inactive}
          value={draft.description}
          onChangeText={(description) => updateDraft({ description })}
          style={[styles.input, styles.multilineInput]}
        />
        <FieldLabel icon="checkmark-circle-outline" label="What’s included" required />
        <TextInput
          accessibilityLabel="What is included in this service?"
          maxLength={2000}
          multiline
          placeholder="List the tasks, materials, or steps included"
          placeholderTextColor={colors.inactive}
          value={draft.includedItems}
          onChangeText={(includedItems) => updateDraft({ includedItems })}
          style={[styles.input, styles.multilineInput]}
        />

        <FieldLabel icon="image-outline" label="Photos" optional />
        <Text style={styles.photoCount}>{draft.photoDataUrls.length} of {maxServicePhotos} selected</Text>
        <View style={styles.photoGrid}>
          {draft.photoDataUrls.map((photoDataUrl, index) => (
            <View key={`${index}-${photoDataUrl.slice(-24)}`} style={styles.photoTile}>
              <Image source={{ uri: photoDataUrl }} style={styles.photoThumbnail} />
              {index === 0 ? (
                <View style={styles.coverBadge}>
                  <Text style={styles.coverBadgeText}>Cover</Text>
                </View>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                onPress={() => updateDraft({
                  photoDataUrls: draft.photoDataUrls.filter((_, photoIndex) => photoIndex !== index),
                })}
                style={({ pressed }) => [styles.removePhotoButton, pressed && styles.pressed]}
              >
                <Ionicons name="close" size={16} color={colors.surface} />
              </Pressable>
            </View>
          ))}
          {draft.photoDataUrls.length < maxServicePhotos ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add photos, ${draft.photoDataUrls.length} of ${maxServicePhotos} selected`}
              disabled={pickingPhoto}
              onPress={() => void choosePhoto()}
              style={({ pressed }) => [styles.photoAddTile, pressed && styles.pressed]}
            >
              <Ionicons name={pickingPhoto ? 'hourglass-outline' : 'add'} size={27} color={colors.brand} />
              <Text style={styles.photoAddLabel}>{pickingPhoto ? 'Opening' : 'Add photos'}</Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.photoHint}>
          Add up to {maxServicePhotos} JPEG, PNG, or WebP photos (650 KB each, 3.25 MB total). The first photo is your cover.
        </Text>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionHeadingTitle}>Pricing and timing</Text>
          <Text style={styles.sectionHeadingHint}>Set expectations before customers book.</Text>
        </View>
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
          <Ionicons name="arrow-forward" size={19} color={colors.surface} />
        </Pressable>
      </View>

      <Modal visible={choice !== null} transparent animationType="fade" onRequestClose={() => setChoice(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setChoice(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeading}>
              <Text style={styles.modalTitle}>{choiceTitle}</Text>
              <Text style={styles.modalHint}>Choose the option that best fits your service.</Text>
            </View>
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
  screen: { flex: 1, backgroundColor: colors.background },
  pageHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  titleRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center' },
  backButton: {
    width: 42,
    height: 42,
    marginRight: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: { flex: 1, color: colors.text, fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { marginTop: -spacing.xs, color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  scroll: { flex: 1 },
  form: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl },
  sectionBanner: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.brandSoft,
  },
  sectionBannerIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  sectionBannerCopy: { flex: 1, gap: 3 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  sectionHint: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  sectionHeading: { gap: spacing.xs, marginTop: spacing.sm },
  sectionHeadingTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  sectionHeadingHint: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  field: { gap: spacing.xs },
  labelRow: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fieldLabel: { color: colors.text, fontSize: 15, fontWeight: '800' },
  requiredMark: { color: '#D32F2F' },
  optionalLabel: { color: colors.textMuted, fontSize: 14 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
  },
  photoCount: { alignSelf: 'flex-end', marginTop: -spacing.xs, color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoTile: {
    position: 'relative',
    width: '31%',
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: radius.md,
    backgroundColor: colors.brandSoft,
  },
  photoThumbnail: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverBadge: {
    position: 'absolute',
    left: spacing.xs,
    bottom: spacing.sm,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: '#0F172ACC',
  },
  coverBadgeText: { color: colors.surface, fontSize: 10, fontWeight: '800' },
  removePhotoButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: '#0F172ACC',
  },
  photoAddTile: {
    width: '31%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#BFDBFE',
    borderRadius: radius.md,
    backgroundColor: colors.brandSoft,
  },
  photoAddLabel: { color: colors.brand, fontSize: 12, fontWeight: '700' },
  photoHint: { marginTop: -spacing.xs, color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  priceRow: { flexDirection: 'row', gap: spacing.md },
  priceTypeColumn: { flex: 1.05, gap: spacing.xs },
  priceAmountColumn: { flex: 1, gap: spacing.xs },
  priceInputShell: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md + 2,
    backgroundColor: colors.surface,
  },
  currency: { color: colors.brand, fontSize: 18, fontWeight: '700' },
  priceInput: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: spacing.sm },
  choiceField: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  choiceCompact: { minHeight: 48 },
  choiceText: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '500' },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    elevation: 8,
    shadowColor: colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -3 },
  },
  primaryButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
  },
  primaryButtonText: { color: colors.surface, fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: '#0F172A88' },
  modalCard: { maxHeight: '80%', backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md, elevation: 8 },
  modalHeading: { gap: spacing.xs },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  modalHint: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  optionList: { flexGrow: 0 },
  option: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border },
  optionText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  modalCancel: { alignItems: 'center', paddingVertical: spacing.sm },
  modalCancelText: { color: colors.brand, fontWeight: '700', fontSize: 15 },
});
