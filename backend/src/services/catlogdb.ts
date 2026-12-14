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

CREATE TABLE IF NOT EXISTS provider_services (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category           TEXT NOT NULL,
  service_name       TEXT NOT NULL,
  description        TEXT NOT NULL,
  included_items     TEXT NOT NULL,
  photo_data_url     TEXT,
  photo_data_urls    TEXT[] NOT NULL DEFAULT '{}',
  price_amount       NUMERIC(10, 2) NOT NULL CHECK (price_amount > 0),
  pricing_type       TEXT NOT NULL CHECK (pricing_type IN ('starting', 'fixed')),
  duration           TEXT NOT NULL,
  extra_charges      TEXT NOT NULL DEFAULT '',
  service_area       TEXT NOT NULL,
  area_latitude      DOUBLE PRECISION NOT NULL CHECK (area_latitude BETWEEN -90 AND 90),
  area_longitude     DOUBLE PRECISION NOT NULL CHECK (area_longitude BETWEEN -180 AND 180),
  radius_km          INTEGER NOT NULL CHECK (radius_km BETWEEN 1 AND 100),
  available_days     TEXT[] NOT NULL CHECK (cardinality(available_days) > 0),
  start_time         TEXT NOT NULL,
  end_time           TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'paused')),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE provider_services
  ADD COLUMN IF NOT EXISTS photo_data_urls TEXT[] NOT NULL DEFAULT '{}';

UPDATE provider_services
SET photo_data_urls = ARRAY[photo_data_url], photo_data_url = NULL
WHERE photo_data_url IS NOT NULL AND cardinality(photo_data_urls) = 0;

CREATE INDEX IF NOT EXISTS provider_services_provider_created_idx
  ON provider_services (provider_id, created_at DESC);
`;

/** Creates every table (and index) in the catalog. Called once at startup. */
export async function createTables(): Promise<void> {
  await pool.query(CATALOG_SQL);
}
