import { timingSafeEqual } from 'node:crypto';
import { pool } from '../db';

export class PasswordResetRepository {
  async issueCode(
    userId: string,
    codeHash: string,
    expiresAt: Date,
    resendCooldownSeconds: number,
  ): Promise<boolean> {
    const { rows } = await pool.query<{ user_id: string }>(
      `INSERT INTO password_reset_tokens (user_id, code_hash, expires_at, attempts, otp_sent_at)
       VALUES ($1, $2, $3, 0, now())
       ON CONFLICT (user_id) DO UPDATE
       SET code_hash = EXCLUDED.code_hash,
           expires_at = EXCLUDED.expires_at,
           attempts = 0,
           otp_sent_at = now(),
           verified_token_hash = NULL,
           verified_expires_at = NULL,
           created_at = now()
       WHERE password_reset_tokens.otp_sent_at IS NULL
          OR password_reset_tokens.otp_sent_at <= now() - ($4 * INTERVAL '1 second')
       RETURNING user_id`,
      [userId, codeHash, expiresAt, resendCooldownSeconds],
    );
    return rows.length > 0;
  }

  async verifyCode(
    userId: string,
    codeHash: string,
    resetTokenHash: string,
    resetTokenExpiresAt: Date,
    maxAttempts: number,
  ): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<{
        code_hash: string;
        expires_at: Date;
        attempts: number;
      }>(
        `SELECT code_hash, expires_at, attempts
         FROM password_reset_tokens
         WHERE user_id = $1
         FOR UPDATE`,
        [userId],
      );

      const reset = rows[0];
      if (!reset || reset.expires_at <= new Date() || reset.attempts >= maxAttempts) {
        await client.query('COMMIT');
        return false;
      }

      const storedHash = Buffer.from(reset.code_hash, 'hex');
      const submittedHash = Buffer.from(codeHash, 'hex');
      const matches =
        storedHash.length === submittedHash.length &&
        timingSafeEqual(storedHash, submittedHash);

      if (!matches) {
        await client.query(
          'UPDATE password_reset_tokens SET attempts = attempts + 1 WHERE user_id = $1',
          [userId],
        );
        await client.query('COMMIT');
        return false;
      }

      await client.query(
        `UPDATE password_reset_tokens
         SET expires_at = now(),
             verified_token_hash = $1,
             verified_expires_at = $2
         WHERE user_id = $3`,
        [resetTokenHash, resetTokenExpiresAt, userId],
      );
      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteByHash(codeHash: string): Promise<void> {
    await pool.query('DELETE FROM password_reset_tokens WHERE code_hash = $1', [codeHash]);
  }

  async consume(resetTokenHash: string, passwordHash: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<{ user_id: string }>(
        `SELECT user_id
         FROM password_reset_tokens
         WHERE verified_token_hash = $1 AND verified_expires_at > now()
         FOR UPDATE`,
        [resetTokenHash],
      );

      if (!rows[0]) {
        await client.query('COMMIT');
        return false;
      }

      await client.query(
        'UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2',
        [passwordHash, rows[0].user_id],
      );
      await client.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [rows[0].user_id]);
      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
