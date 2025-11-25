import { Response, NextFunction } from 'express';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { UserRole } from '@domain/entities/User';
import { AuthRequest } from './auth.middleware';

export const adminMiddleware = (userRepository: IUserRepository) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'Usuario no autenticado' });
        return;
      }

      const user = await userRepository.findById(req.userId);
      if (!user) {
        res.status(401).json({ error: 'Usuario no encontrado' });
        return;
      }

      if (user.role !== UserRole.ADMIN) {
        res.status(403).json({ error: 'Acceso denegado. Se requieren permisos de administrador' });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Error al verificar permisos de administrador' });
    }
  };
};

