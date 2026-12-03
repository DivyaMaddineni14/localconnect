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

router.get('/me', requireAuth, (req, res) => {
  const { user } = req as AuthedRequest;
  res.json({ user });
});

router.post('/logout', (_req, res) => {
  res.json({ success: true });
});

/** Auth routes, mounted at `/api/auth` in `routes.ts`. */
export const authController = router;
