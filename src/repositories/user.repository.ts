import type { AuthenticatedUser } from '../auth/authenticated-user';

export interface AuthUser extends AuthenticatedUser {
  activo: boolean;
  passwordHash: string | null;
}

export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  isActiveInstructor(id: string): Promise<boolean>;
}