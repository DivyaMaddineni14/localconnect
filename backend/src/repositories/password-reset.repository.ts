import { pool } from '../db';

export class PasswordResetRepository {
  async createOrReplace(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await pool.query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO UPDATE
       SET token_hash = EXCLUDED.token_hash,
           expires_at = EXCLUDED.expires_at,
           created_at = now()`,
      [userId, tokenHash, expiresAt],
    );
  }

  async deleteByHash(tokenHash: string): Promise<void> {
    await pool.query('DELETE FROM password_reset_tokens WHERE token_hash = $1', [tokenHash]);
  }

  async consume(tokenHash: string, passwordHash: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<{ user_id: string }>(
        `SELECT user_id
         FROM password_reset_tokens
         WHERE token_hash = $1 AND expires_at > now()
         FOR UPDATE`,
        [tokenHash],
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
