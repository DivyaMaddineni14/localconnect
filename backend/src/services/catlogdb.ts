import { pool } from '../db';

/**
 * Catalog of every table in the database, created together on startup.
 * "IF NOT EXISTS" keeps re-runs safe, so booting the app is always idempotent.
 */
const CATALOG_SQL = `
-- Users: both customers and providers. role is CUSTOMER or PROVIDER.
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'PROVIDER')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Emails are stored lower-cased by the API, so a plain UNIQUE constraint is enough,
-- but the index below also protects against rows inserted by hand with mixed case.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key ON users (lower(email));

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  user_id    UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

/** Creates every table (and index) in the catalog. Called once at startup. */
export async function createTables(): Promise<void> {
  await pool.query(CATALOG_SQL);
}
