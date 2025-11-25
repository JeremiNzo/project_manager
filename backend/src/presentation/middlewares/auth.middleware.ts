import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@application/services/AuthService';

export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = (authService: AuthService) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Token de autenticación requerido' });
        return;
      }

      const token = authHeader.substring(7);
      const { userId } = authService.verifyToken(token);
      req.userId = userId;
      next();
    } catch (error) {
      res.status(401).json({ error: 'Token inválido o expirado' });
    }
  };
};

