import * as jwt from 'jsonwebtoken';
import type { AuthenticatedUser } from './authenticated-user';
import { USER_ROLES, type UserRole } from './roles';

const ISSUER = 'controllabs-api';
const AUDIENCE = 'controllabs-client';
export const TOKEN_DURATION_SECONDS = 900;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe estar configurado con al menos 32 bytes.');
  }

  return secret;
}

function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.some((role) => role === value);
}

export function signAccessToken(user: AuthenticatedUser): string {
  return jwt.sign({ email: user.email, rol: user.rol }, getJwtSecret(), {
    algorithm: 'HS256',
    subject: user.id,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: TOKEN_DURATION_SECONDS
  });
}

export function verifyAccessToken(token: string): AuthenticatedUser {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: AUDIENCE
  });

  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.email !== 'string' ||
    typeof payload.exp !== 'number' ||
    !isUserRole(payload.rol)
  ) {
    throw new Error('El token no contiene una identidad válida.');
  }

  return {
    id: payload.sub,
    email: payload.email,
    rol: payload.rol
  };
}