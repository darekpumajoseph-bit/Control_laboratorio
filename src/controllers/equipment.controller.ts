import type { Request, Response } from 'express';
import { prisma } from '../db/prisma';
import { object, option, text, uuid } from './catalog-input';

const EQUIPMENT_TYPES = ['COMPUTADOR', 'MOUSE', 'TECLADO', 'CARGADOR', 'TELEVISOR', 'CONTROL_TV'] as const;
const EQUIPMENT_STATES = ['OPERATIVO', 'MANTENIMIENTO', 'FUERA_DE_SERVICIO'] as const;

export class equipmentController {
  static async createequipment(req: Request, res: Response): Promise<void> {
    const input = object(req.body, ['placaSena', 'codigoActivo', 'tipo', 'roomId']);
    const data = await prisma.equipment.create({
      data: {
        placa_sena: text(input.placaSena, 'placaSena', 50),
        codigo_activo: text(input.codigoActivo, 'codigoActivo', 100),
        tipo: option(input.tipo, EQUIPMENT_TYPES, 'tipo'),
        room_id: uuid(input.roomId, 'roomId')
      }
    });
    res.status(201).json({ success: true, data });
  }

  static async getequipmentByFilter(req: Request, res: Response): Promise<void> {
    const query = object(req.query, ['roomId', 'tipo', 'estado']);
    const data = await prisma.equipment.findMany({
      where: {
        room_id: query.roomId === undefined ? undefined : uuid(query.roomId, 'roomId'),
        tipo: query.tipo === undefined ? undefined : option(query.tipo, EQUIPMENT_TYPES, 'tipo'),
        estado: query.estado === undefined ? undefined : option(query.estado, EQUIPMENT_STATES, 'estado')
      },
      orderBy: { placa_sena: 'asc' }
    });
    res.json({ success: true, data });
  }

  static async acceptequipmentInventory(req: Request<{ id: string }>, res: Response): Promise<void> {
    const data = await prisma.equipment.update({
      where: { id: uuid(req.params.id) },
      data: { estado: 'OPERATIVO' }
    });
    res.json({ success: true, data });
  }
}
