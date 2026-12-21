import { NextFunction, Request, Response } from 'express';

interface HttpError extends Error {
  statusCode?: number;
  status?: number;
  code?: string;
  type?: string;
}

export const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('[Error]:', err);

  const rawStatus = err.statusCode ?? err.status ?? 500;
  const statusCode =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599
      ? rawStatus
      : 500;

  const isBodyTooLarge = err.type === 'entity.too.large';
  const isInvalidJson = err instanceof SyntaxError && statusCode === 400;

  const message = isBodyTooLarge
    ? 'Request body is too large'
    : isInvalidJson
      ? 'Request body must be valid JSON'
      : statusCode >= 500
        ? 'Internal Server Error'
        : err.message || 'Request failed';

  res.status(statusCode).json({
    success: false,
    code: isBodyTooLarge
      ? 'BODY_TOO_LARGE'
      : isInvalidJson
        ? 'INVALID_JSON'
        : err.code || 'REQUEST_FAILED',
    message
  });
};
