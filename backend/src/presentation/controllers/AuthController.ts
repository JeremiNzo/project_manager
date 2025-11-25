import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@application/services/AuthService';
import { AppError } from '../middlewares/error.middleware';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.register(req.body);
      res.status(201).json(result);
    } catch (error) {
      const appError = error as AppError;
      appError.statusCode = appError.message.includes('ya está registrado') ? 409 : 400;
      next(appError);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      const appError = error as AppError;
      appError.statusCode = 401;
      next(appError);
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Token de autenticación requerido' });
        return;
      }
      const token = authHeader.substring(7);
      const { userId } = this.authService.verifyToken(token);
      const user = await this.authService.getMe(userId);
      res.status(200).json(user);
    } catch (error) {
      const appError = error as AppError;
      appError.statusCode = 401;
      next(appError);
    }
  };
}

