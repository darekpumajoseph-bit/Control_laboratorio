import { compare } from 'bcryptjs';
import type { AuthenticatedUser } from '../auth/authenticated-user';
import { signAccessToken, TOKEN_DURATION_SECONDS } from '../auth/jwt';
import { DomainError } from '../errors/domain.error';
import type { UserRepository } from '../repositories/user.repository';

export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  async login(
    email: string,
    password: string
  ): Promise<{
    accessToken: string;
    expiresIn: number;
    user: AuthenticatedUser;
  }> {
    const user = await this.userRepository.findByEmail(
      email.trim().toLowerCase()
    );

    if (
      !user ||
      !user.activo ||
      !user.passwordHash ||
      !(await compare(password, user.passwordHash))
    ) {
      throw new DomainError('UNAUTHORIZED', 'Correo o contraseña incorrectos.');
    }

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      rol: user.rol
    };

    return {
      accessToken: signAccessToken(authenticatedUser),
      expiresIn: TOKEN_DURATION_SECONDS,
      user: authenticatedUser
    };
  }
}
