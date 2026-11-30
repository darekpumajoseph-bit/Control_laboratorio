import { Prisma } from '../generated/prisma/client';
import type { Loan as PrismaLoan, PrismaClient } from '../generated/prisma/client';
import type { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import type { Loan, LoanFilters, LoanRepository, LoanStatus } from './loan.repository';

export class PrismaLoanRepository implements LoanRepository {
  constructor(private readonly database: PrismaClient) {}

  async create(input: ICreateLoanDTO): Promise<Loan> {
    try {
      const loan = await this.database.loan.create({
        data: {
          roomId: input.roomId,
          instructorId: input.instructorId,
          guardaId: input.guardaId,
          numeroPc: input.numeroPc
        }
      });

      return this.toDomain(loan);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2003' || error.code === 'P2004')
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'Los datos del préstamo incumplen una restricción de la base de datos.'
        );
      }

      throw error;
    }
  }

    async findAll(filters?: LoanFilters): Promise<Loan[]> {
    const where: Prisma.LoanWhereInput = {};

    if (filters?.roomId) {
      where.roomId = filters.roomId;
    }

    if (filters?.guardaId) {
      where.guardaId = filters.guardaId;
    }

    if (filters?.instructorId) {
      where.instructorId = filters.instructorId;
    }

    const loans = await this.database.loan.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    return loans.map((loan) => this.toDomain(loan));
  }

  async findById(id: string): Promise<Loan | null> {
    const loan = await this.database.loan.findUnique({
      where: { id: BigInt(id) }
    });

    return loan ? this.toDomain(loan) : null;
  }

  async updateStatus(
    id: string,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const [loan] = await this.database.loan.updateManyAndReturn({
      where: { id: BigInt(id), estado: expectedStatus },
      data: {
        estado: status,
        acceptedAt: status === 'APROBADO_Y_FIRMADO' ? new Date() : null
      }
    });

    return loan ? this.toDomain(loan) : null;
  }

  private toDomain(loan: PrismaLoan): Loan {
    const { estado } = loan;

    if (estado !== 'PENDIENTE_APROBACION' && estado !== 'APROBADO_Y_FIRMADO') {
      throw new Error('El préstamo tiene un estado desconocido.');
    }

    return {
      id: loan.id.toString(),
      roomId: loan.roomId,
      instructorId: loan.instructorId,
      guardaId: loan.guardaId,
      numeroPc: loan.numeroPc,
      estado,
      createdAt: loan.createdAt.toISOString(),
      acceptedAt: loan.acceptedAt?.toISOString() ?? null
    };
  }
}