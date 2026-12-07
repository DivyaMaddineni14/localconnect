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
  user_id               UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash             TEXT NOT NULL UNIQUE,
  expires_at            TIMESTAMPTZ NOT NULL,
  attempts              INTEGER NOT NULL DEFAULT 0,
  otp_sent_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified_token_hash   TEXT,
  verified_expires_at   TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'password_reset_tokens'
      AND column_name = 'token_hash'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'password_reset_tokens'
      AND column_name = 'code_hash'
  ) THEN
    ALTER TABLE password_reset_tokens RENAME COLUMN token_hash TO code_hash;
  END IF;
END $$;

ALTER TABLE password_reset_tokens
  ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS otp_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verified_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS verified_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS password_reset_verified_token_hash_key
  ON password_reset_tokens (verified_token_hash)
  WHERE verified_token_hash IS NOT NULL;
`;

/** Creates every table (and index) in the catalog. Called once at startup. */
export async function createTables(): Promise<void> {
  await pool.query(CATALOG_SQL);
}
