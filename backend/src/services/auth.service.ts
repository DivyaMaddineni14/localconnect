import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../env';
import { HttpError, isUniqueViolation } from '../http';
import { UserRepository } from '../repositories/user.repository';
import type {
  AccessTokenPayload,
  AuthResult,
  LoginInput,
  PublicUser,
  RegisterInput,
} from '../types';
import { toPublicUser } from '../types';

const SALT_ROUNDS = 10;

function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret);

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof (decoded as AccessTokenPayload).sub !== 'string' ||
    ((decoded as AccessTokenPayload).role !== 'CUSTOMER' &&
      (decoded as AccessTokenPayload).role !== 'PROVIDER')
  ) {
    throw new Error('Malformed token payload');
  }

  const { sub, role } = decoded as AccessTokenPayload;
  return { sub, role };
}

/**
 * Core authentication logic (signup, login, current user). It knows nothing
 * about HTTP — controllers translate requests/responses for it. All SQL lives
 * in `UserRepository`.
 */
export class AuthService {
  constructor(private readonly users = new UserRepository()) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const passwordHash = await hashPassword(input.password);

    try {
      const user = await this.users.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
      });

      return { user, token: signAccessToken({ sub: user.id, role: user.role }) };
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new HttpError(409, 'An account with this email already exists.');
      }
      throw error;
    }
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const row = await this.users.findByEmail(input.email);
    if (!row || !(await verifyPassword(input.password, row.password_hash))) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const user = toPublicUser(row);

    if (input.role && input.role !== user.role) {
      const accountType = user.role === 'PROVIDER' ? 'provider' : 'customer';
      throw new HttpError(
        403,
        `This account is registered as a ${accountType}. Please select the matching account type.`,
      );
    }

    return { user, token: signAccessToken({ sub: user.id, role: user.role }) };
  }

  /** Loads the current user for a token subject id (used by the auth guard). */
  async getCurrentUser(id: string): Promise<PublicUser | null> {
    return this.users.findById(id);
  }
}
