import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { requestPasswordReset, resetPassword } from '@/features/auth/api';
import { getApiErrorMessage } from '@/services/api';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing, type } from '@/theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export default function ResetPasswordScreen() {
  const { token: routeToken } = useLocalSearchParams<{ token?: string | string[] }>();
  const token = Array.isArray(routeToken) ? routeToken[0] : routeToken;
  const isResetStep = typeof token === 'string' && token.length > 0;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [requestSent, setRequestSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (token) {
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      if (token) {
        await resetPassword(token, password);
        toast.success('Your password has been reset. Please sign in.');
        router.replace('/(auth)/login');
      } else {
        await requestPasswordReset(email.trim().toLowerCase());
        setRequestSent(true);
      }
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          isResetStep ? 'Unable to reset your password.' : 'Unable to send a reset link.',
        ),
      );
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
            <View style={styles.icon}>
              <Ionicons
                name={
                  requestSent
                    ? 'mail-open-outline'
                    : isResetStep
                      ? 'lock-closed-outline'
                      : 'key-outline'
                }
                size={28}
                color={colors.brand}
              />
            </View>
            <Text style={styles.title}>
              {requestSent
                ? 'Check your email'
                : isResetStep
                  ? 'Create a new password'
                  : 'Forgot password?'}
            </Text>
            <Text style={type.muted}>
              {requestSent
                ? 'If an account exists for that email, you’ll receive a link to reset your password.'
                : isResetStep
                  ? 'Choose a new password for your LocalConnect account.'
                  : 'Enter the email address linked to your account and we’ll send you a reset link.'}
            </Text>
          </View>

          {requestSent ? (
            <View style={styles.sentPanel}>
              <Ionicons name="mail-outline" size={22} color={colors.brand} />
              <Text style={styles.sentText}>
                Check your inbox and follow the link. It will expire in one hour.
              </Text>
            </View>
          ) : isResetStep ? (
            <>
              <TextField
                label="New password"
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                leadingIcon={
                  <Ionicons name="lock-closed-outline" size={20} color={colors.inactive} />
                }
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
              />
              <TextField
                label="Confirm new password"
                placeholder="Re-enter your new password"
                secureTextEntry
                autoCapitalize="none"
                textContentType="newPassword"
                leadingIcon={
                  <Ionicons name="lock-closed-outline" size={20} color={colors.inactive} />
                }
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setError(null);
                }}
                onSubmitEditing={handleSubmit}
                returnKeyType="go"
              />
            </>
          ) : (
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
              onSubmitEditing={handleSubmit}
              returnKeyType="go"
            />
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {!requestSent ? (
            <Button
              title={isResetStep ? 'Reset Password' : 'Send Reset Link'}
              loading={isSubmitting}
              disabled={isSubmitting}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          ) : null}

          <Pressable
            accessibilityRole="link"
            onPress={() => router.replace('/(auth)/login')}
            style={styles.loginLink}
          >
            <Text style={styles.loginText}>Back to Sign In</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.xl, gap: spacing.lg },
  backButton: { alignSelf: 'flex-start' },
  header: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.md },
  icon: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  sentPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.brandSoft,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  sentText: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 },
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
  submitButton: { paddingVertical: spacing.lg },
  loginLink: { alignSelf: 'center', padding: spacing.sm },
  loginText: { color: colors.brand, fontWeight: '600', fontSize: 14 },
});
