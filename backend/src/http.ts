import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError } from 'zod';
import { isProduction } from './env';

/** An error carrying an HTTP status code and optional details for the client. */
export class HttpError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

/** True when a PostgreSQL error is a unique-constraint violation (code 23505). */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === '23505'
  );
}

type Handler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<unknown> | unknown;

/** Wraps async route handlers so rejected promises reach the error middleware. */
export function asyncHandler(handler: Handler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/** Responds 404 for any route that was not matched. */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ message: 'Route not found.' });
}

/** Central error handler: maps every thrown error to a consistent JSON shape. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: error.issues[0]?.message ?? 'Validation failed.',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message, details: error.details });
    return;
  }

  console.error('[api] unhandled error', error);
  res.status(500).json({
    message: 'Something went wrong. Please try again.',
    ...(isProduction ? {} : { debug: error instanceof Error ? error.message : String(error) }),
  });
};
