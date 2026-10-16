import { Request, Response } from 'express';

export class userController {
    public static createuser = (req: Request, res: Response): void => {
    // TODO: llamar al servicio con req.body y responder 201 con el préstamo creado.
    res.status(501).json({
        success: false,
        message: 'El registro de usuarios todavía no está implementado.'
    });
    };

  public static getusersByFilter = (req: Request, res: Response): void => {
    // TODO: tomar los filtros de req.query, llamar al servicio y responder con los resultados.
    res.status(501).json({
      success: false,
      message: 'La consulta de los usuarios todavía no está implementada.'
    });
  };

  public static getuserById = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id a la operación de consulta y responder con el usuario encontrado.
    res.status(501).json({
      success: false,
      message: `La consulta del usuario ${id} todavía no está implementada.`
    });
  };

  public static acceptuserInventory = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id a la operación de aceptación y responder con el resultado.
    res.status(501).json({
      success: false,
      message: `La aceptación del usuario ${id} todavía no está implementada.`
    });
  };
  public static inactivateuserById = (req: Request, res: Response): void => {
    const { id } = req.params;
    // TODO: pasar id a la operación de inactivación y responder con el resultado.
    res.status(501).json({
      success: false,
      message: `La inactivación del usuario ${id} todavía no está implementada.`
    });
  };
}
       