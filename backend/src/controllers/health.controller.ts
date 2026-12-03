import { Router } from 'express';
import { asyncHandler } from '../http';
import { getHealth } from '../services/health.service';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  res.json(await getHealth());
}));

/** Health routes, mounted at `/health` in `routes.ts`. */
export const healthController = router;
