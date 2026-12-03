import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Loads `<backend>/.env` no matter which directory the process was started from
 * (falls back to the current working directory if none is found).
 */
function findDotenv(startDir: string): string | undefined {
  let dir = startDir;
  for (let i = 0; i < 6; i += 1) {
    const candidate = path.join(dir, '.env');
    if (fs.existsSync(candidate)) return candidate;

    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return undefined;
}

dotenv.config({ path: findDotenv(__dirname) });

function readString(name: string, fallback?: string): string {
  const value = process.env[name]?.trim() || fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 9004),
  host: process.env.HOST ?? '0.0.0.0',
  databaseUrl: readString(
    'DATABASE_URL',
    'postgres://localconnect:localconnect@127.0.0.1:5433/localconnect',
  ),
  jwtSecret: readString('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
} as const;

export const isProduction = process.env.NODE_ENV === 'production';
