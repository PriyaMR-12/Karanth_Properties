import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/apiError';

export function validate(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (!result.success) {
      next(
        new ApiError(
          400,
          'Please check the highlighted fields',
          result.error.issues.map((issue) => ({
            field: issue.path.filter((part) => part !== 'body' && part !== 'query' && part !== 'params').join('.'),
            message: issue.message,
          })),
        ),
      );
      return;
    }
    req.validated = result.data;
    next();
  };
}

export function getBody<T>(req: Request) {
  return (req.validated as { body: T }).body;
}

export function getQuery<T>(req: Request) {
  return (req.validated as { query: T }).query;
}

export function getParams<T>(req: Request) {
  return (req.validated as { params: T }).params;
}
