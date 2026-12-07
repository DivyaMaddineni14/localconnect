import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../http';
import { createRequireAuth, type AuthedRequest } from '../middleware/auth';
import { AuthService } from '../services/auth.service';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72, 'Password is too long'),
  role: z.enum(['CUSTOMER', 'PROVIDER']).default('CUSTOMER'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['CUSTOMER', 'PROVIDER']).optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
});

const verifyResetCodeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

const resetPasswordSchema = z.object({
  resetToken: z.string().regex(/^[a-f0-9]{64}$/i, 'Verify your email before resetting your password'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/,
      'Use uppercase and lowercase letters, a number, and a symbol',
    ),
});

const authService = new AuthService();
const requireAuth = createRequireAuth(authService);

const router = Router();

router.post('/register', asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body ?? {});
  res.status(201).json(await authService.register(input));
}));

router.post('/login', asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body ?? {});
  res.json(await authService.login(input));
}));

router.post('/forgot-password', asyncHandler(async (req, res) => {
  const input = forgotPasswordSchema.parse(req.body ?? {});
  await authService.requestPasswordReset(input.email);
  res.json({ message: 'If an account exists for that email, a verification code has been sent.' });
}));

router.post('/verify-reset-code', asyncHandler(async (req, res) => {
  const input = verifyResetCodeSchema.parse(req.body ?? {});
  res.json(await authService.verifyPasswordResetCode(input.email, input.code));
}));

router.post('/reset-password', asyncHandler(async (req, res) => {
  const input = resetPasswordSchema.parse(req.body ?? {});
  await authService.resetPassword(input.resetToken, input.password);
  res.json({ message: 'Your password has been reset. You can now sign in.' });
}));

router.get('/me', requireAuth, (req, res) => {
  const { user } = req as AuthedRequest;
  res.json({ user });
});

router.post('/logout', (_req, res) => {
  res.json({ success: true });
});

/** Auth routes, mounted at `/api/auth` in `routes.ts`. */
export const authController = router;
