import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import type { ApiErrorDetail } from '../types/api.types';
import { AppError } from '../utils/app-error';

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export function validate(schemas: ValidationSchemas) {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    const errors: ApiErrorDetail[] = [];

    if (schemas.body) {
      const result = await schemas.body.safeParseAsync(req.body);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'body',
            message: issue.message,
          });
        }
      } else {
        req.body = result.data;
      }
    }

    if (schemas.params) {
      const result = await schemas.params.safeParseAsync(req.params);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'params',
            message: issue.message,
          });
        }
      } else {
        req.params = result.data as Request['params'];
      }
    }

    if (schemas.query) {
      const result = await schemas.query.safeParseAsync(req.query);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join('.') || 'query',
            message: issue.message,
          });
        }
      }
    }

    if (errors.length > 0) {
      next(new AppError('Validation failed', 400, errors));
      return;
    }

    next();
  };
}
