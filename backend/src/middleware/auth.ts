import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../http';
import { verifyAccessToken } from '../services/auth.service';
import type { AuthService } from '../services/auth.service';
import type { PublicUser } from '../types';

export interface AuthedRequest extends Request {
  user?: PublicUser;
}

/** Builds a guard that rejects requests without a valid bearer token. */
export function createRequireAuth(authService: AuthService) {
  return async function requireAuth(
    req: AuthedRequest,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const header = req.headers.authorization ?? '';
      const [scheme, token] = header.split(' ');

      if (scheme !== 'Bearer' || !token) {
        throw new HttpError(401, 'Authentication required.');
      }

      let payload;
      try {
        payload = verifyAccessToken(token);
      } catch {
        throw new HttpError(401, 'Session expired, please sign in again.');
      }

      const user = await authService.getCurrentUser(payload.sub);
      if (!user) {
        throw new HttpError(401, 'Account no longer exists.');
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}
