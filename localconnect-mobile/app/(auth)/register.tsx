import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { registerRequest } from '@/features/auth/api';
import { ACCOUNT_ROLES } from '@/features/auth/roles';
import type { UserRole } from '@/features/auth/types';
import { getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing, type } from '@/theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [showRolePicker, setShowRolePicker] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { width } = useWindowDimensions();
  const stackRoles = width < 360;

  const setSession = useAuthStore((state) => state.setSession);

  const selectedRole = ACCOUNT_ROLES.find((option) => option.value === role) ?? ACCOUNT_ROLES[0];

  function validate(): string | null {
    if (name.trim().length < 2) return 'Enter your full name.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (password !== confirmPassword) return 'Passwords do not match.';
    return null;
  }

  async function handleRegister() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const session = await registerRequest({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      await setSession(session);
      const firstName = session.user.name.split(' ')[0] || 'there';
      toast.success(
        session.user.role === 'PROVIDER'
          ? `Account created! Welcome, ${firstName} — you're signed in as a provider.`
          : `Account created! Welcome, ${firstName} — you're signed in as a customer.`,
      );
      router.replace(
        session.user.role === 'PROVIDER'
          ? '/(protected)/provider/dashboard'
          : '/(protected)/customer/home',
      );
    } catch (registerError) {
      setError(getApiErrorMessage(registerError, 'Unable to create your account.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(auth)/login'))}
            hitSlop={12}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>

          <View style={styles.header}>
            <View style={styles.logo}>
              <Ionicons name="flash" size={26} color={colors.surface} />
            </View>
            <Text style={styles.brand}>LocalConnect</Text>
          </View>

          <View style={styles.heading}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={type.muted}>Create your account to get started.</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setShowRolePicker((value) => !value)}
            style={styles.roleBanner}
          >
            <View style={styles.roleBannerLeft}>
              <View style={styles.roleBannerIcon}>
                <Ionicons name={selectedRole.icon} size={20} color={colors.brand} />
              </View>
              <Text style={styles.roleBannerTitle}>{selectedRole.title}</Text>
            </View>
            <Text style={styles.roleBannerChange}>Change</Text>
          </Pressable>

          {showRolePicker ? (
            <View style={[styles.roleRow, stackRoles && styles.roleRowStacked]}>
              {ACCOUNT_ROLES.map((option) => {
                const selected = role === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setRole(option.value);
                      setShowRolePicker(false);
                      setError(null);
                    }}
                    style={[styles.roleCard, selected && styles.roleCardSelected]}
                  >
                    <View style={styles.roleTopRow}>
                      <Ionicons
                        name={option.icon}
                        size={24}
                        color={selected ? colors.brand : colors.inactive}
                      />
                      {selected ? (
                        <View style={styles.roleCheck}>
                          <Ionicons name="checkmark" size={14} color={colors.surface} />
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.roleTitle, selected && styles.roleTitleSelected]}>
                      {option.title}
                    </Text>
                    <Text style={styles.roleDescription}>{option.description}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <TextField
            label="Full name"
            placeholder="Full name"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            leadingIcon={<Ionicons name="person-outline" size={20} color={colors.inactive} />}
            value={name}
            onChangeText={(value) => {
              setName(value);
              setError(null);
            }}
          />

          <TextField
            label="Email"
            placeholder="Email address"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            leadingIcon={<Ionicons name="mail-outline" size={20} color={colors.inactive} />}
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError(null);
            }}
          />

          <TextField
            label="Password"
            placeholder={`Password (at least ${MIN_PASSWORD_LENGTH} characters)`}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            leadingIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.inactive} />}
            trailingIcon={
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowPassword((value) => !value)}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.inactive}
                />
              </Pressable>
            }
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setError(null);
            }}
          />

          <TextField
            label="Confirm password"
            placeholder="Confirm password"
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            leadingIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.inactive} />}
            trailingIcon={
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowConfirmPassword((value) => !value)}
                hitSlop={8}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.inactive}
                />
              </Pressable>
            }
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              setError(null);
            }}
            onSubmitEditing={handleRegister}
            returnKeyType="go"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Create Account"
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={handleRegister}
            style={styles.submitButton}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => toast.info('Google sign-up is coming soon.')}
            style={({ pressed }) => [styles.googleButton, pressed && styles.googleButtonPressed]}
          >
            <Ionicons name="logo-google" size={20} color="#4285f4" />
            <Text style={styles.googleText}>Continue with Google</Text>
          </Pressable>

          <Link href="/(auth)/login" style={styles.link}>
            Already have an account? <Text style={styles.linkStrong}>Sign in</Text>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.xl, gap: spacing.md },
  backButton: { alignSelf: 'flex-start' },
  header: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  logo: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 22, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  heading: { marginTop: spacing.md, gap: spacing.xs },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.brandSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  roleBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  roleBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBannerTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  roleBannerChange: { fontSize: 14, fontWeight: '600', color: colors.brand },
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  roleRowStacked: { flexDirection: 'column' },
  roleCard: {
    flex: 1,
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleCardSelected: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  roleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  roleTitleSelected: { color: colors.brand },
  roleDescription: { fontSize: 12, lineHeight: 16, color: colors.textMuted },
  roleCheck: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: { paddingVertical: spacing.lg },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 13 },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  googleButtonPressed: { opacity: 0.7 },
  googleText: { fontSize: 15, fontWeight: '600', color: colors.text },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorText: { flex: 1, color: colors.danger, fontSize: 13, lineHeight: 18 },
  link: { textAlign: 'center', color: colors.textMuted, fontSize: 14, marginTop: spacing.md },
  linkStrong: { color: colors.brand, fontWeight: '600' },
});

