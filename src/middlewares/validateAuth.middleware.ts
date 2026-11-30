import type { NextFunction, Request, Response } from 'express';

export function validateLoginPayload(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const body: unknown = req.body;

  if (typeof body === 'object' && body !== null && !Array.isArray(body)) {
    const { email, password, ...extra } = body as Record<string, unknown>;

    if (
      Object.keys(extra).length === 0 &&
      typeof email === 'string' &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
      typeof password === 'string' &&
      password.length > 0 &&
      Buffer.byteLength(password, 'utf8') <= 72
    ) {
      next();
      return;
    }
  }

  res.status(400).json({
    success: false,
    code: 'VALIDATION_ERROR',
    error: 'Envía un correo válido y una contraseña de hasta 72 bytes.'
  });
}