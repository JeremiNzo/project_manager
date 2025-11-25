import { Response, NextFunction } from 'express';
import { StatisticsService } from '@application/services/StatisticsService';
import { AuthRequest } from '../middlewares/auth.middleware';

export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}

  getUserStatistics = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const statistics = await this.statisticsService.getUserStatistics(req.userId);
      res.status(200).json(statistics);
    } catch (error) {
      next(error);
    }
  };
}

