import { prisma } from './db/prisma';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';
import { PrismaUserRepository } from './repositories/prisma-user.repository';

const loanRepository = new PrismaLoanRepository(prisma);

export const loanService = new LoanService( loanRepository, new PrismaUserRepository(prisma)
);