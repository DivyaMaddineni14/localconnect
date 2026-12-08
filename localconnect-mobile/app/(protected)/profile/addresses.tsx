import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { LocalOnlyNotice, ProfilePage, ProfileSecondaryButton, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { useProfileData, type AddressKind, type ProfileAddress } from '@/features/customer/profile-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

type AddressDraft = Omit<ProfileAddress, 'id'>;

const EMPTY_DRAFT: AddressDraft = {
  kind: 'Home',
  fullAddress: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
};

const ADDRESS_KINDS: AddressKind[] = ['Home', 'Work', 'Other'];

export default function MyAddressesScreen() {
  const addresses = useProfileData((state) => state.addresses);
  const saveAddress = useProfileData((state) => state.saveAddress);
  const deleteAddress = useProfileData((state) => state.deleteAddress);
  const setDefaultAddress = useProfileData((state) => state.setDefaultAddress);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [draft, setDraft] = useState<AddressDraft>(EMPTY_DRAFT);
  const [error, setError] = useState('');

  function openForm(address?: ProfileAddress) {
    setEditingId(address?.id);
    setDraft(address ? {
      kind: address.kind,
      fullAddress: address.fullAddress,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    } : { ...EMPTY_DRAFT, isDefault: addresses.length === 0 });
    setError('');
    setModalOpen(true);
  }

  function submitAddress() {
    const fullAddress = draft.fullAddress.trim();
    const city = draft.city.trim();
    const state = draft.state.trim();
    const postalCode = draft.postalCode.trim();
    if (!fullAddress || !city || !state) {
      setError('Enter the street address, city and state.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(postalCode)) {
      setError('Enter a valid 6-digit postal code.');
      return;
    }
    saveAddress({ ...draft, fullAddress, city, state, postalCode }, editingId);
    setModalOpen(false);
    toast.info('Address saved for this session only. The address API is not connected.');
  }

  function confirmDelete(address: ProfileAddress) {
    Alert.alert('Delete address?', `Remove your ${address.kind.toLowerCase()} address?`, [
      { text: 'Keep address', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAddress(address.id);
          toast.info('Address removed from this session.');
        },
      },
    ]);
  }

  return (
    <ProfilePage title="My Addresses">
      <LocalOnlyNotice>
        Address data is kept only for this app session. Backend address storage is not available yet.
      </LocalOnlyNotice>
      <Pressable
        accessibilityRole="button"
        onPress={() => openForm()}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Ionicons name="add-circle-outline" size={19} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add new address</Text>
      </Pressable>

      {addresses.length === 0 ? (
        <EmptyState
          icon="location-outline"
          title="No saved addresses"
          message="Add an address to make your next service booking easier."
          accentColor={PROFILE_ACCENT}
          accentSoftColor="#FFF1E5"
        />
      ) : (
        <View style={styles.list}>
          {addresses.map((address) => (
            <Card key={address.id} style={styles.addressCard}>
              <View style={styles.cardHeader}>
                <View style={styles.kindWrap}>
                  <Ionicons
                    name={address.kind === 'Home' ? 'home-outline' : address.kind === 'Work' ? 'briefcase-outline' : 'location-outline'}
                    size={17}
                    color={PROFILE_ACCENT}
                  />
                  <Text style={styles.kind}>{address.kind}</Text>
                </View>
                {address.isDefault ? (
                  <View style={styles.defaultBadge}><Text style={styles.defaultText}>DEFAULT</Text></View>
                ) : null}
              </View>
              <Text style={styles.fullAddress}>{address.fullAddress}</Text>
              <Text style={styles.locality}>{address.city}, {address.state} {address.postalCode}</Text>
              <View style={styles.actions}>
                {!address.isDefault ? (
                  <Pressable accessibilityRole="button" onPress={() => {
                    setDefaultAddress(address.id);
                    toast.info('Default address changed for this session.');
                  }} style={styles.actionButton}>
                    <Text style={styles.actionText}>Set as default</Text>
                  </Pressable>
                ) : null}
                <Pressable accessibilityRole="button" onPress={() => openForm(address)} style={styles.iconAction}>
                  <Ionicons name="create-outline" size={18} color={PROFILE_ACCENT} />
                  <Text style={styles.actionText}>Edit</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => confirmDelete(address)} style={styles.iconAction}>
                  <Ionicons name="trash-outline" size={17} color={colors.danger} />
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            </Card>
          ))}
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? 'Edit address' : 'Add address'}</Text>
              <Pressable accessibilityRole="button" onPress={() => setModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={23} color={colors.textMuted} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
              <Text style={styles.label}>Address type</Text>
              <View style={styles.kindChoices}>
                {ADDRESS_KINDS.map((kind) => (
                  <Pressable
                    key={kind}
                    accessibilityRole="button"
                    accessibilityState={{ selected: draft.kind === kind }}
                    onPress={() => setDraft((current) => ({ ...current, kind }))}
                    style={[styles.kindChoice, draft.kind === kind && styles.kindChoiceSelected]}
                  >
                    <Text style={[styles.kindChoiceText, draft.kind === kind && styles.kindChoiceTextSelected]}>{kind}</Text>
                  </Pressable>
                ))}
              </View>
              <Field label="Full address" value={draft.fullAddress} onChangeText={(fullAddress) => setDraft((current) => ({ ...current, fullAddress }))} placeholder="House, street, area" />
              <Field label="City" value={draft.city} onChangeText={(city) => setDraft((current) => ({ ...current, city }))} placeholder="City" />
              <Field label="State" value={draft.state} onChangeText={(state) => setDraft((current) => ({ ...current, state }))} placeholder="State" />
              <Field label="Postal code" value={draft.postalCode} onChangeText={(postalCode) => setDraft((current) => ({ ...current, postalCode: postalCode.replace(/\D/g, '').slice(0, 6) }))} placeholder="6-digit PIN code" keyboardType="number-pad" />
              <View style={styles.mapNote}>
                <Ionicons name="map-outline" size={17} color={PROFILE_ACCENT} />
                <Text style={styles.mapNoteText}>Map selection isn’t enabled here. Enter the address manually.</Text>
              </View>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: draft.isDefault }}
                onPress={() => setDraft((current) => ({ ...current, isDefault: !current.isDefault }))}
                style={styles.defaultToggle}
              >
                <Ionicons name={draft.isDefault ? 'checkbox' : 'square-outline'} size={20} color={PROFILE_ACCENT} />
                <Text style={styles.defaultToggleText}>Set as default address</Text>
              </Pressable>
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            </ScrollView>
            <View style={styles.modalActions}>
              <ProfileSecondaryButton title="Cancel" onPress={() => setModalOpen(false)} style={styles.flexButton} />
              <Button title="Save address" onPress={submitAddress} style={styles.saveAddressButton} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ProfilePage>
  );
}

function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...props} style={styles.input} placeholderTextColor={colors.inactive} maxLength={150} />
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: PROFILE_ACCENT, borderRadius: radius.md },
  addButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  list: { gap: spacing.md },
  addressCard: { gap: spacing.sm, padding: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kindWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  kind: { color: colors.text, fontSize: 14, fontWeight: '800' },
  defaultBadge: { backgroundColor: '#FFF1E5', borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  defaultText: { color: '#B95719', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  fullAddress: { color: colors.text, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  locality: { color: colors.textMuted, fontSize: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  actionButton: { marginRight: 'auto' },
  iconAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { color: PROFILE_ACCENT, fontSize: 11, fontWeight: '700' },
  deleteText: { color: colors.danger, fontSize: 11, fontWeight: '700' },
  pressed: { opacity: 0.75 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  modalCard: { maxHeight: '90%', gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: '#FFFFFF' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  form: { gap: spacing.md, paddingBottom: spacing.sm },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  kindChoices: { flexDirection: 'row', gap: spacing.sm },
  kindChoice: { flex: 1, alignItems: 'center', paddingVertical: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  kindChoiceSelected: { borderColor: PROFILE_ACCENT, backgroundColor: '#FFF8F0' },
  kindChoiceText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  kindChoiceTextSelected: { color: '#B95719' },
  field: { gap: spacing.xs },
  input: { minHeight: 44, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, color: colors.text, fontSize: 13 },
  mapNote: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, backgroundColor: '#FFF8F0' },
  mapNoteText: { flex: 1, color: colors.textMuted, fontSize: 11 },
  defaultToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  defaultToggleText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12 },
  modalActions: { flexDirection: 'row', gap: spacing.sm },
  flexButton: { flex: 1 },
  saveAddressButton: { flex: 1, backgroundColor: PROFILE_ACCENT },
});
