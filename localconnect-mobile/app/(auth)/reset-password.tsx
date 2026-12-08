import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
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
import {
  requestPasswordReset,
  resetPassword,
  verifyPasswordResetCode,
} from '@/features/auth/api';
import { getApiErrorMessage } from '@/services/api';
import { toast } from '@/store/toast-store';
import { colors, radius, spacing, type } from '@/theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_PATTERN = /^\d{6}$/;
const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;
const STRONG_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,72}$/;

type ResetStep = 'email' | 'verify' | 'password' | 'success';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string; returnTo?: string }>();
  const returnToProfile = params.returnTo === 'profile';
  const [step, setStep] = useState<ResetStep>('email');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (step !== 'verify' || resendCountdown === 0) return;

    const timer = setTimeout(() => {
      setResendCountdown((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown, step]);

  useEffect(() => {
    if (typeof params.email === 'string') setEmail(params.email);
  }, [params.email]);

  async function handleSendCode() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await requestPasswordReset(normalizedEmail);
      setEmail(normalizedEmail);
      setCode('');
      setResendCountdown(RESEND_SECONDS);
      setStep('verify');
      toast.success('If your account exists, a verification code is on its way.');
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, 'Unable to send a verification code. Please try again.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode() {
    if (!OTP_PATTERN.test(code)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const verifiedResetToken = await verifyPasswordResetCode(email, code);
      setResetToken(verifiedResetToken);
      setStep('password');
      toast.success('Email verified. Create your new password.');
    } catch (verifyError) {
      setError(getApiErrorMessage(verifyError, 'The code is invalid or has expired.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendCode() {
    if (resendCountdown > 0) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setCode('');
      setResendCountdown(RESEND_SECONDS);
      toast.success('A new verification code has been sent.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to resend the code. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword() {
    if (!STRONG_PASSWORD_PATTERN.test(password)) {
      setError('Use at least 8 characters with uppercase, lowercase, a number, and a symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await resetPassword(resetToken, password);
      setStep('success');
      toast.success('Your password has been reset successfully.');
    } catch (resetError) {
      setError(getApiErrorMessage(resetError, 'Unable to reset your password. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit() {
    if (step === 'email') return handleSendCode();
    if (step === 'verify') return handleVerifyCode();
    if (step === 'password') return handleResetPassword();
  }

  function changeEmail() {
    setStep('email');
    setCode('');
    setResetToken('');
    setResendCountdown(0);
    setError(null);
  }

  function handleBack() {
    if (step === 'email' || step === 'success') {
      router.replace(returnToProfile ? '/(protected)/profile/account-settings' : '/(auth)/login');
      return;
    }
    changeEmail();
  }

  const stepNumber = step === 'email' ? 1 : step === 'verify' ? 2 : step === 'password' ? 3 : 4;
  const resendLabel =
    resendCountdown > 0
      ? `Resend code in ${String(Math.floor(resendCountdown / 60)).padStart(2, '0')}:${String(resendCountdown % 60).padStart(2, '0')}`
      : 'Resend OTP';
  const stepNames = ['EMAIL', 'VERIFY', 'PASSWORD', 'DONE'];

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
            onPress={handleBack}
            hitSlop={12}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>

          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${stepNumber} of 4`}
            accessibilityValue={{ min: 1, max: 4, now: stepNumber }}
            style={styles.progress}
          >
            {stepNames.map((name, index) => (
              <View
                key={name}
                style={[
                  styles.progressSegment,
                  index < stepNumber && styles.progressSegmentActive,
                ]}
              />
            ))}
          </View>

          <View style={styles.header}>
            <View style={[styles.icon, step === 'success' && styles.successIcon]}>
              <Ionicons
                name={
                  step === 'success'
                    ? 'checkmark'
                    : step === 'password'
                      ? 'lock-closed-outline'
                      : step === 'verify'
                        ? 'shield-checkmark-outline'
                        : 'key-outline'
                }
                size={28}
                color={step === 'success' ? colors.success : colors.brand}
              />
            </View>
            <Text style={styles.stepLabel}>
              STEP {stepNumber} OF 4{' '}
              <Text style={styles.stepName}>· {stepNames[stepNumber - 1]}</Text>
            </Text>
            <Text style={styles.title}>
              {step === 'email'
                ? returnToProfile ? 'Change password' : 'Forgot password?'
                : step === 'verify'
                  ? 'Verify your email'
                  : step === 'password'
                    ? 'Create a new password'
                    : 'Password reset successful!'}
            </Text>
            <Text style={type.muted}>
              {step === 'email'
                ? 'Enter the email address linked to your account and we’ll send you a verification code.'
                : step === 'verify'
                  ? `If an account exists for ${email}, a 6-digit code will arrive. Enter it below; the code expires in 10 minutes.`
                  : step === 'password'
                    ? 'Choose a strong password you have not used before.'
                    : 'Your password has been changed. You can now sign in with your new password.'}
            </Text>
          </View>

          {step === 'email' ? (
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
              onSubmitEditing={handleSendCode}
              returnKeyType="go"
            />
          ) : step === 'verify' ? (
            <>
              <TextField
                label="6-digit OTP"
                placeholder="000000"
                autoCapitalize="none"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                keyboardType="number-pad"
                maxLength={OTP_LENGTH}
                style={styles.otpInput}
                value={code}
                onChangeText={(value) => {
                  setCode(value.replace(/\D/g, '').slice(0, OTP_LENGTH));
                  setError(null);
                }}
                onSubmitEditing={handleVerifyCode}
                returnKeyType="go"
              />
              <View style={styles.otpActions}>
                <Pressable accessibilityRole="button" onPress={changeEmail}>
                  <Text style={styles.actionLink}>Change email</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={resendCountdown > 0 || isSubmitting}
                  onPress={handleResendCode}
                >
                  <Text
                    style={[
                      styles.actionLink,
                      (resendCountdown > 0 || isSubmitting) && styles.actionLinkDisabled,
                    ]}
                  >
                    {resendLabel}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : step === 'password' ? (
            <>
              <TextField
                label="New password"
                placeholder="At least 8 characters"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                trailingIcon={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword((visible) => !visible)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={colors.inactive}
                    />
                  </Pressable>
                }
                leadingIcon={
                  <Ionicons name="lock-closed-outline" size={20} color={colors.inactive} />
                }
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError(null);
                }}
              />
              <Text style={styles.passwordHint}>
                Use at least 8 characters with uppercase and lowercase letters, a number, and a
                symbol.
              </Text>
              <TextField
                label="Confirm new password"
                placeholder="Re-enter your new password"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                trailingIcon={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showConfirmPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowConfirmPassword((visible) => !visible)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={colors.inactive}
                    />
                  </Pressable>
                }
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
            <View style={styles.successPanel}>
              <Ionicons name="checkmark-circle" size={44} color={colors.success} />
              <Text style={styles.successTitle}>Password changed successfully!</Text>
              <Text style={styles.successText}>
                You can now log in using your new password.
              </Text>
            </View>
          )}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {step === 'success' ? (
            <Button
              title={returnToProfile ? 'Back to Settings' : 'Back to Login'}
              onPress={() => router.replace(returnToProfile ? '/(protected)/profile/account-settings' : '/(auth)/login')}
              style={styles.submitButton}
            />
          ) : (
            <Button
              title={
                step === 'email'
                  ? 'Send OTP'
                  : step === 'verify'
                    ? 'Verify OTP'
                    : 'Reset Password'
              }
              loading={isSubmitting}
              disabled={isSubmitting}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          )}

          {step !== 'success' ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.replace(returnToProfile ? '/(protected)/profile/account-settings' : '/(auth)/login')}
              style={styles.loginLink}
            >
              <Text style={styles.loginText}>{returnToProfile ? 'Back to Settings' : 'Back to Login'}</Text>
            </Pressable>
          ) : null}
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
  progress: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  progressSegmentActive: { backgroundColor: colors.brand },
  header: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.md },
  stepLabel: { color: colors.brand, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  stepName: { color: colors.textMuted, fontWeight: '600' },
  icon: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  successIcon: { backgroundColor: colors.successSoft },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  otpInput: { textAlign: 'center', fontSize: 22, fontWeight: '700', letterSpacing: 8 },
  otpActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionLink: { color: colors.brand, fontWeight: '600', fontSize: 13 },
  actionLinkDisabled: { color: colors.textMuted },
  passwordHint: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: -spacing.sm },
  successPanel: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
  },
  successTitle: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  successText: { color: colors.textMuted, fontSize: 14, lineHeight: 20, textAlign: 'center' },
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
