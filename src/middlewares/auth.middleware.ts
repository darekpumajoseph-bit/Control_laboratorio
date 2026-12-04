import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../auth/jwt';
import { DomainError } from '../errors/domain.error';
import type { UserRole } from '../auth/roles';
import { prisma } from '../db/prisma';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authorization = req.get('Authorization');
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    next(new DomainError('UNAUTHORIZED', 'Se requiere un token de acceso.'));
    return;
  }

  let user;
  try {
    user = verifyAccessToken(token);
  } catch {
    next(new DomainError('UNAUTHORIZED', 'Token inválido o vencido.'));
    return;
  }

  const account = await prisma.users.findUnique({
    where: { id: user.id },
    select: { activo: true, rol: true }
  });
  if (!account?.activo || account.rol !== user.rol) {
    next(new DomainError('UNAUTHORIZED', 'La sesión ya no es válida.'));
    return;
  }

  req.user = user;
  next();
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new DomainError('UNAUTHORIZED', 'Se requiere iniciar sesión.'));
      return;
    }

    if (!roles.includes(req.user.rol)) {
      next(new DomainError('FORBIDDEN', 'Tu rol no permite esta operación.'));
      return;
    }

    next();
  };
}
