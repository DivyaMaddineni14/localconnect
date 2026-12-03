import { pool } from '../db';
import type { CreateUserInput, PublicUser, UserRow } from '../types';
import { toPublicUser } from '../types';

const USER_COLUMNS = 'id, name, email, password_hash, role, created_at, updated_at';

/**
 * Data access for the `users` table. Keeps SQL isolated from services and
 * controllers so query changes never leak into business logic.
 */
export class UserRepository {
  async create(input: CreateUserInput): Promise<PublicUser> {
    const { rows } = await pool.query<UserRow>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING ${USER_COLUMNS}`,
      [input.name, input.email, input.passwordHash, input.role],
    );
    return toPublicUser(rows[0]);
  }

  /** Returns the full row (including the password hash) for authentication. */
  async findByEmail(email: string): Promise<UserRow | null> {
    const { rows } = await pool.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
      [email],
    );
    return rows[0] ?? null;
  }

  async findById(id: string): Promise<PublicUser | null> {
    const { rows } = await pool.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [id],
    );
    return rows[0] ? toPublicUser(rows[0]) : null;
  }
}
