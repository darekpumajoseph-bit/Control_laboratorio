import type { Request, Response } from 'express';
import { authService } from '../auth-container';
import type { LoginDTO } from '../dtos/auth.dto';
import { DomainError } from '../errors/domain.error';

export class AuthController {
  public static login = async (
    req: Request<Record<string, string>, unknown, LoginDTO>,
    res: Response
  ): Promise<void> => {
    const { email, password } = req.body;
    const session = await authService.login(email, password);

    res.status(200).json({ success: true, data: session });
  };
  public static me = (req: Request, res: Response): void => {
  if (!req.user) {
    throw new DomainError('UNAUTHORIZED', 'Se requiere iniciar sesión.');
  }

  res.status(200).json({ success: true, data: req.user });
  };
}