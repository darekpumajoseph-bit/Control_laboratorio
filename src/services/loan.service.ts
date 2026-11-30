import type { AuthenticatedUser } from '../auth/authenticated-user';
import type { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import type { Loan, LoanRepository } from '../repositories/loan.repository';
import type { UserRepository } from '../repositories/user.repository';

export class LoanService {
  constructor(
    private readonly loanRepository: LoanRepository,
    private readonly userRepository: UserRepository
  ) {}

  async createLoan(input: ICreateLoanDTO): Promise<Loan> {
    const instructorActivo = await this.userRepository.isActiveInstructor(
      input.instructorId
    );

    if (!instructorActivo) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'Selecciona un instructor activo.'
      );
    }

    return this.loanRepository.create(input);
  }

  getLoansByFilter(user: AuthenticatedUser, roomId?: string): Promise<Loan[]> {
    const filters = roomId === undefined ? {} : { roomId };

    if (user.rol === 'GUARDA') {
      return this.loanRepository.findAll({ ...filters, guardaId: user.id });
    }

    if (user.rol === 'INSTRUCTOR') {
      return this.loanRepository.findAll({ ...filters, instructorId: user.id });
    }

    return this.loanRepository.findAll(filters);
  }

  async getLoanDetail(id: string, user: AuthenticatedUser): Promise<Loan> {
    const loan = await this.findExistingLoan(id);

    const canRead =
      user.rol === 'ADMIN' ||
      (user.rol === 'GUARDA' && loan.guardaId === user.id) ||
      (user.rol === 'INSTRUCTOR' && loan.instructorId === user.id);

    if (!canRead) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para consultar este préstamo.'
      );
    }

    return loan;
  }

  async acceptLoan(id: string, user: AuthenticatedUser): Promise<Loan> {
    const loan = await this.findExistingLoan(id);

    if (user.rol !== 'INSTRUCTOR' || loan.instructorId !== user.id) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para aceptar este préstamo.'
      );
    }

    const updatedLoan = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );

    if (updatedLoan) {
      return updatedLoan;
    }

    throw new DomainError('CONFLICT', 'El préstamo ya fue aceptado.');
  }

  private async findExistingLoan(id: string): Promise<Loan> {
    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un préstamo con identificador ${id}.`
      );
    }

    return loan;
  }
}