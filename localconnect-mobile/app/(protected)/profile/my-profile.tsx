import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { LocalOnlyNotice, ProfileAvatar, ProfilePage, ProfileSecondaryButton, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { toast } from '@/store/toast-store';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

export default function MyProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const updateUserLocally = useAuthStore((state) => state.updateUserLocally);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phoneNumber ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name ?? '');
    setPhone(user?.phoneNumber ?? '');
  }, [user]);

  function cancelEdit() {
    setName(user?.name ?? '');
    setPhone(user?.phoneNumber ?? '');
    setError('');
    setEditing(false);
  }

  function saveProfile() {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName) {
      setError('Enter your name.');
      return;
    }
    if (trimmedPhone && !/^\+?[0-9\s()-]{7,20}$/.test(trimmedPhone)) {
      setError('Enter a valid phone number.');
      return;
    }

    updateUserLocally({
      name: trimmedName,
      phoneNumber: trimmedPhone || undefined,
    });
    setError('');
    setEditing(false);
    toast.info('Name and mobile number updated for this session only. The profile update API is not connected.');
  }

  return (
    <ProfilePage title="My Profile">
      <View style={styles.hero}>
        <ProfileAvatar user={user} size={86} />
        <View style={styles.heroInfo}>
          <Text style={styles.name}>{user?.name || 'Name not provided'}</Text>
          <Text style={styles.muted}>{user?.email || 'Email not provided'}</Text>
          <Text style={styles.customerId}>Customer ID · {user?.id || 'Not available'}</Text>
        </View>
      </View>

      <LocalOnlyNotice />

      {editing ? (
        <Card style={styles.form}>
          <Text style={styles.formTitle}>Personal information</Text>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" />
          <Detail icon="mail-outline" label="Email address · Read only" value={user?.email || 'Not provided'} />
          <Field label="Mobile number" value={phone} onChangeText={setPhone} placeholder="Add your mobile number" keyboardType="phone-pad" />
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <View style={styles.buttonRow}>
            <ProfileSecondaryButton title="Cancel" onPress={cancelEdit} style={styles.flexButton} />
            <Button title="Save changes" onPress={saveProfile} style={styles.saveButton} />
          </View>
        </Card>
      ) : (
        <Card style={styles.details}>
          <Detail icon="person-outline" label="Name" value={user?.name || 'Not provided'} />
          <Detail icon="mail-outline" label="Email address · Read only" value={user?.email || 'Not provided'} />
          <Detail icon="call-outline" label="Mobile number" value={user?.phoneNumber || 'Not added'} />
          <Detail icon="card-outline" label="Customer ID" value={user?.id || 'Not available'} />
          <Button title="Edit profile information" onPress={() => setEditing(true)} style={styles.saveButton} />
        </Card>
      )}
    </ProfilePage>
  );
}

function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        style={styles.input}
        placeholderTextColor={colors.inactive}
        maxLength={label === 'Mobile number' ? 20 : 100}
      />
    </View>
  );
}

function Detail({ icon, label, value }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={18} color={PROFILE_ACCENT} />
      <View style={styles.detailText}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  heroInfo: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 17, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: 12 },
  customerId: { color: colors.inactive, fontSize: 10, marginTop: 2 },
  form: { gap: spacing.md },
  formTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
  fieldGroup: { gap: spacing.xs },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  input: { minHeight: 46, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: '#FFFFFF', fontSize: 14 },
  error: { color: colors.danger, fontSize: 12 },
  buttonRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  flexButton: { flex: 1 },
  saveButton: { flex: 1, backgroundColor: PROFILE_ACCENT },
  details: { gap: spacing.lg },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  detailText: { flex: 1, gap: 4 },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.75 },
});
