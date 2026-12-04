import type { Request, Response } from 'express';
import { hash } from 'bcryptjs';
import { USER_ROLES } from '../auth/roles';
import { prisma } from '../db/prisma';
import { DomainError } from '../errors/domain.error';
import { object, option, text, uuid } from './catalog-input';

const publicFields = {
  id: true, email: true, nombre: true, rol: true, activo: true, created_at: true
} as const;

export class userController {
  static async createuser(req: Request, res: Response): Promise<void> {
    const input = object(req.body, ['email', 'nombre', 'rol', 'password']);
    const email = text(input.email, 'email', 255).toLowerCase();
    const nombre = text(input.nombre, 'nombre', 150);
    const rol = option(input.rol, USER_ROLES, 'rol');
    const { password } = input;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new DomainError('VALIDATION_ERROR', 'El correo no es válido.');
    }
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
      throw new DomainError('VALIDATION_ERROR', 'La contraseña debe tener al menos 8 caracteres y hasta 72 bytes.');
    }
    const passwordHash = await hash(password, 12);
    const data = await prisma.users.create({
      data: { email, nombre, rol, passwordHash },
      select: publicFields
    });
    res.status(201).json({ success: true, data });
  }

  static async getusersByFilter(req: Request, res: Response): Promise<void> {
    const query = object(req.query, ['rol', 'activo']);
    const guard = req.user?.rol === 'GUARDA';
    const rol = query.rol === undefined ? undefined : option(query.rol, USER_ROLES, 'rol');
    const activo = query.activo === undefined ? undefined : option(query.activo, ['true', 'false'], 'activo') === 'true';
    if (guard && ((rol !== undefined && rol !== 'INSTRUCTOR') || activo === false)) {
      throw new DomainError('FORBIDDEN', 'El guarda solo puede buscar instructores activos.');
    }
    const data = await prisma.users.findMany({
      where: guard ? { rol: 'INSTRUCTOR', activo: true } : { rol, activo },
      select: publicFields,
      orderBy: [{ nombre: 'asc' }, { id: 'asc' }]
    });
    res.json({ success: true, data });
  }

  static async getuserById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const data = await prisma.users.findUniqueOrThrow({
      where: { id: uuid(req.params.id) },
      select: publicFields
    });
    res.json({ success: true, data });
  }

  static async acceptuserInventory(req: Request<{ id: string }>, res: Response): Promise<void> {
    const data = await prisma.users.update({
      where: { id: uuid(req.params.id) },
      data: { activo: true },
      select: publicFields
    });
    res.json({ success: true, data });
  }

  static async inactivateuserById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const id = uuid(req.params.id);
    if (req.user?.id === id) {
      throw new DomainError('CONFLICT', 'No puedes inactivar tu propia cuenta.');
    }
    const data = await prisma.users.update({
      where: { id },
      data: { activo: false },
      select: publicFields
    });
    res.json({ success: true, data });
  }
}
