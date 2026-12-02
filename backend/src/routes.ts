import { Router } from 'express';
import { authController } from './controllers/auth.controller';
import { healthController } from './controllers/health.controller';

/**
 * Central registry of every API route. New modules mount here, and `app.ts`
 * stays unchanged as the app grows.
 */
export function createRoutes(): Router {
  const router = Router();

  router.use('/health', healthController);
  router.use('/api/auth', authController);

  return router;
}
