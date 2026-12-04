import type { Request, Response, NextFunction } from 'express';
import { DomainError, type DomainErrorCode } from '../errors/domain.error';
import { Prisma } from '../generated/prisma/client';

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
  const error = catalogDatabaseError(err) ?? err;
  if (error instanceof DomainError) {
    res.status(domainErrorStatus[error.code]).json({
      success: false,
      code: error.code,
      error: error.message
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

function catalogDatabaseError(error: unknown): DomainError | undefined {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return undefined;
  }

  switch (error.code) {
    case 'P2002':
      return new DomainError('CONFLICT', 'Ya existe un registro con ese dato único.');
    case 'P2003':
      return new DomainError('VALIDATION_ERROR', 'El registro relacionado no existe.');
    case 'P2025':
      return new DomainError('NOT_FOUND', 'El registro solicitado no existe.');
    default:
      return undefined;
  }
}
