import { USER_ROLES } from '../auth/roles';
import type { PrismaClient } from '../generated/prisma/client';
import type { AuthUser, UserRepository } from './user.repository';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  async findByEmail(email: string): Promise<AuthUser | null> {
    const user = await this.database.users.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        rol: true,
        activo: true,
        passwordHash: true
      }
    
    });

    

    

    if (!user) {
      return null;
    }

    const rol = USER_ROLES.find((role) => role === user.rol);
    if (!rol) {
      throw new Error('El usuario tiene un rol no reconocido.');
    }

    return { ...user, rol };
  }

  async isActiveInstructor(id: string): Promise<boolean> {
  const instructor = await this.database.users.findFirst({
    where: { id, activo: true, rol: 'INSTRUCTOR' },
    select: { id: true }
  });

  return instructor !== null;
}
}