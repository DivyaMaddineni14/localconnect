import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/common/Card';
import { LocalOnlyNotice, ProfilePage, PROFILE_ACCENT } from '@/features/customer/profile-ui';
import { useProfileData, type NotificationPreference } from '@/features/customer/profile-store';
import { useAuthStore } from '@/store/auth-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing } from '@/theme';

const LANGUAGES = ['English', 'తెలుగు', 'हिन्दी'];

export default function AccountSettingsScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const preferences = useProfileData((state) => state.notificationPreferences);
  const setPreference = useProfileData((state) => state.setNotificationPreference);
  const language = useProfileData((state) => state.language);
  const setLanguage = useProfileData((state) => state.setLanguage);

  function changePassword() {
    if (!user?.email) {
      toast.error('Your account does not have an email address for password verification.');
      return;
    }
    router.push({ pathname: '/(auth)/reset-password', params: { email: user.email, returnTo: 'profile' } });
  }

  function showUnavailable(item: string) {
    toast.info(`${item} is not configured in this app yet.`);
  }

  function confirmDeleteAccount() {
    Alert.alert(
      'Delete account',
      'Account deletion is not connected to the backend. No account data will be changed.',
      [
        { text: 'Keep account', style: 'cancel' },
        { text: 'Continue', style: 'destructive', onPress: () => toast.info('No account changes were made.') },
      ],
    );
  }

  return (
    <ProfilePage title="Account Settings">
      <LocalOnlyNotice>
        Password reset uses the existing email verification API. Notification preferences and language choice are kept for this app session only.
      </LocalOnlyNotice>

      <Section title="ACCOUNT">
        <ActionRow icon="lock-closed-outline" title="Change password" subtitle="Verify your email and set a new password" onPress={changePassword} last />
      </Section>

      <Section title="PREFERENCES">
        <PreferenceRow
          icon="notifications-outline"
          title="Push notifications"
          value={preferences.push}
          onValueChange={(enabled) => setPreference('push', enabled)}
        />
        <PreferenceRow
          icon="mail-outline"
          title="Email notifications"
          value={preferences.email}
          onValueChange={(enabled) => setPreference('email', enabled)}
        />
        <PreferenceRow
          icon="chatbubble-outline"
          title="SMS notifications"
          value={preferences.sms}
          onValueChange={(enabled) => setPreference('sms', enabled)}
        />
        <View style={styles.languageSection}>
          <View style={styles.row}>
            <View style={styles.iconWrap}><Ionicons name="language-outline" size={18} color={PROFILE_ACCENT} /></View>
            <View style={styles.rowInfo}>
              <Text style={styles.rowTitle}>Language</Text>
              <Text style={styles.rowSubtitle}>Language preference (session only)</Text>
            </View>
          </View>
          <View style={styles.languageOptions}>
            {LANGUAGES.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: language === item }}
                onPress={() => {
                  setLanguage(item);
                  toast.info('Language preference updated for this session. App translations are not implemented yet.');
                }}
                style={[styles.languageOption, language === item && styles.languageSelected]}
              >
                <Text style={[styles.languageText, language === item && styles.languageTextSelected]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Section>

      <Section title="PRIVACY & SECURITY">
        <ActionRow icon="shield-checkmark-outline" title="Privacy settings" subtitle="Privacy controls are not available yet" onPress={() => showUnavailable('Privacy settings')} />
        <ActionRow icon="document-text-outline" title="Terms & Conditions" subtitle="Terms document is not configured" onPress={() => showUnavailable('Terms & Conditions')} />
        <ActionRow icon="document-lock-outline" title="Privacy Policy" subtitle="Privacy policy is not configured" onPress={() => showUnavailable('Privacy Policy')} last />
        <Pressable accessibilityRole="button" onPress={confirmDeleteAccount} style={styles.deleteRow}>
          <View style={styles.deleteIcon}><Ionicons name="trash-outline" size={18} color={colors.danger} /></View>
          <View style={styles.rowInfo}>
            <Text style={styles.deleteTitle}>Delete account</Text>
            <Text style={styles.rowSubtitle}>Requires backend support and confirmation</Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color={colors.inactive} />
        </Pressable>
      </Section>
    </ProfilePage>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Card style={styles.sectionCard}>{children}</Card>
    </View>
  );
}

function ActionRow({ icon, title, subtitle, onPress, last = false }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.row, !last && styles.divider]}>
      <View style={styles.iconWrap}><Ionicons name={icon} size={18} color={PROFILE_ACCENT} /></View>
      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text numberOfLines={1} style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.inactive} />
    </Pressable>
  );
}

function PreferenceRow({ icon, title, value, onValueChange }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  value: boolean;
  onValueChange: (enabled: boolean) => void;
}) {
  return (
    <View style={[styles.row, styles.divider]}>
      <View style={styles.iconWrap}><Ionicons name={icon} size={18} color={PROFILE_ACCENT} /></View>
      <Text style={styles.rowTitleFlex}>{title}</Text>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#CBD5E1', true: '#F6B17F' }}
        thumbColor={value ? PROFILE_ACCENT : '#FFFFFF'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  sectionTitle: { color: colors.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginLeft: spacing.xs },
  sectionCard: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, gap: 0 },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconWrap: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: '#FFF1E5' },
  rowInfo: { flex: 1, gap: 3 },
  rowTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  rowTitleFlex: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '700' },
  rowSubtitle: { color: colors.textMuted, fontSize: 10 },
  languageSection: { paddingVertical: spacing.md, gap: spacing.md },
  languageOptions: { flexDirection: 'row', gap: spacing.sm },
  languageOption: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  languageSelected: { borderColor: PROFILE_ACCENT, backgroundColor: '#FFF8F0' },
  languageText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  languageTextSelected: { color: '#B95719' },
  deleteRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  deleteIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.dangerSoft },
  deleteTitle: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});
