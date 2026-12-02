import cors from 'cors';
import express from 'express';
import type { Express } from 'express';
import { env } from './env';
import { errorHandler, notFoundHandler } from './http';
import { createRoutes } from './routes';

/** Builds and configures the Express application (used by tests and `main.ts`). */
export function createApp(): Express {
  const app = express();

  app.set('trust proxy', true);
  app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',') }));
  app.use(express.json({ limit: '1mb' }));

  app.use(createRoutes());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
