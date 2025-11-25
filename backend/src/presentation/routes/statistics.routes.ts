import { Router } from 'express';
import { StatisticsController } from '../controllers/StatisticsController';

export const createStatisticsRoutes = (statisticsController: StatisticsController): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/statistics:
   *   get:
   *     summary: Obtener estadísticas del usuario autenticado
   *     tags: [Statistics]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Estadísticas del usuario
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 totalProjects:
   *                   type: integer
   *                 totalTasks:
   *                   type: integer
   *                 tasksByStatus:
   *                   type: object
   *                 tasksByPriority:
   *                   type: object
   */
  router.get('/', statisticsController.getUserStatistics);

  return router;
};

