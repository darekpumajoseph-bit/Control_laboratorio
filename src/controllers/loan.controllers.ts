import type { Request, Response } from 'express';
import type { AuthenticatedUser } from '../auth/authenticated-user';
import { loanService } from '../container';
import type { CreateLoanBody } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';

function requireAuthenticatedUser(req: Request): AuthenticatedUser {
  if (!req.user) {
    throw new DomainError('UNAUTHORIZED', 'Se requiere iniciar sesión.');
  }

  return req.user;
}

export class LoanController {
  public static createLoan = async (
    req: Request<Record<string, string>, unknown, CreateLoanBody>,
    res: Response
  ): Promise<void> => {
    const user = requireAuthenticatedUser(req);

    const loan = await loanService.createLoan({
      roomId: req.body.roomId,
      instructorId: req.body.instructorId,
      numeroPc: req.body.numeroPc,
      guardaId: user.id
    });

    res.status(201).json({ success: true, data: loan });
  };

  public static getLoansByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const user = requireAuthenticatedUser(req);
    const roomId =
      typeof req.query.roomId === 'string' ? req.query.roomId : undefined;

    const loans = await loanService.getLoansByFilter(user, roomId);
    res.status(200).json({ success: true, data: loans });
  };

  public static getLoanById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireAuthenticatedUser(req);
    const loan = await loanService.getLoanDetail(req.params.id, user);
    res.status(200).json({ success: true, data: loan });
  };

  public static acceptLoanInventory = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const user = requireAuthenticatedUser(req);
    const loan = await loanService.acceptLoan(req.params.id, user);
    res.status(200).json({ success: true, data: loan });
  };
}