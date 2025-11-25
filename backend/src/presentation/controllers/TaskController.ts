import { Response, NextFunction } from 'express';
import { TaskService } from '@application/services/TaskService';
import { AuthRequest } from '../middlewares/auth.middleware';
import { TaskFilters, TaskSortOptions } from '@domain/entities/Task';
import { AppError } from '../middlewares/error.middleware';

export class TaskController {
  constructor(private taskService: TaskService) {}

  create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const task = await this.taskService.createTask(req.body, req.userId);
      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }

      const filters: TaskFilters = {
        status: req.query.status as any,
        priority: req.query.priority as any,
        projectId: req.query.projectId as string,
        assignedToId: req.query.assignedToId as string,
        search: req.query.search as string,
      };

      const sort: TaskSortOptions | undefined = req.query.sortField && req.query.sortOrder
        ? {
            field: req.query.sortField as any,
            order: req.query.sortOrder as 'ASC' | 'DESC',
          }
        : undefined;

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.taskService.getTasks(req.userId, filters, sort, { page, limit });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const task = await this.taskService.getTaskById(req.params.id, req.userId);
      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const task = await this.taskService.updateTask(req.params.id, req.body, req.userId);
      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      await this.taskService.deleteTask(req.params.id, req.userId);
      res.status(204).send();
    } catch (error) {
      const appError = error as AppError;
      if (appError.message.includes('Solo el creador')) {
        appError.statusCode = 403;
      }
      next(error);
    }
  };

  getByProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const projectId = req.params.projectId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.taskService.getTasksByProject(projectId, req.userId, { page, limit });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}

