import type { Request, Response } from 'express';
import { prisma } from '../db/prisma';
import { DomainError } from '../errors/domain.error';
import { object, option, text, uuid } from './catalog-input';

const ROOM_STATES = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'] as const;

export class labsController {
  static async createlabs(req: Request, res: Response): Promise<void> {
    const input = object(req.body, ['nombre', 'bloque', 'capacidadPcs']);
    const nombre = text(input.nombre, 'nombre', 100);
    const bloque = text(input.bloque, 'bloque', 50);
    const { capacidadPcs } = input;
    if (typeof capacidadPcs !== 'number' || !Number.isInteger(capacidadPcs) ||
        capacidadPcs < 0 || capacidadPcs > 2147483647) {
      throw new DomainError('VALIDATION_ERROR', 'capacidadPcs debe ser un entero entre 0 y 2147483647.');
    }
    const data = await prisma.rooms.create({ data: { nombre, bloque, capacidad_pcs: capacidadPcs } });
    res.status(201).json({ success: true, data });
  }

  static async getlabsByFilter(req: Request, res: Response): Promise<void> {
    const query = object(req.query, ['nombre', 'bloque', 'estado']);
    const nombre = query.nombre === undefined ? undefined : text(query.nombre, 'nombre', 100);
    const bloque = query.bloque === undefined ? undefined : text(query.bloque, 'bloque', 50);
    const estado = query.estado === undefined ? undefined : option(query.estado, ROOM_STATES, 'estado');
    const data = await prisma.rooms.findMany({
      where: { nombre: nombre && { contains: nombre, mode: 'insensitive' }, bloque, estado },
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data });
  }

  static async acceptlabsInventory(req: Request<{ id: string }>, res: Response): Promise<void> {
    const data = await prisma.rooms.update({
      where: { id: uuid(req.params.id) },
      data: { estado: 'OPERATIVO' }
    });
    res.json({ success: true, data });
  }
}
