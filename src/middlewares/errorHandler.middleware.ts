import type { Request, Response, NextFunction } from 'express';
import { DomainError, type DomainErrorCode } from '../errors/domain.error';

const domainErrorStatus = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403
} satisfies Record<DomainErrorCode, number>;

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof DomainError) {
  res.status(domainErrorStatus[err.code]).json({
    success: false,
    code: err.code,
    error: err.message
  });
  return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'type' in err &&
    err.type === 'entity.parse.failed'
  ) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo JSON está malformado.'
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    status: 'error',
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};