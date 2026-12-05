import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';
import type { ApiErrorDetail, ApiErrorResponse } from '../types/api.types';
import { AppError } from '../utils/app-error';

interface PostgresErrorLike extends Error {
  code?: string;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors: ApiErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
    return;
  }

  const pgError = err as PostgresErrorLike;
  if (pgError.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Resource already exists',
      errors: [],
    });
    return;
  }

  if (pgError.code === '22P02') {
    res.status(400).json({
      success: false,
      message: 'Invalid identifier format',
      errors: [],
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
      errors: [],
    });
    return;
  }

  if (err.message === 'Not allowed by CORS') {
    res.status(403).json({
      success: false,
      message: 'CORS policy: origin not allowed',
      errors: [],
    });
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err);
  }

  res.status(500).json({
    success: false,
    message:
      env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
    errors: [],
  });
}
