import { Response, NextFunction } from 'express';
import { ProjectService } from '@application/services/ProjectService';
import { AuthRequest } from '../middlewares/auth.middleware';
import { AppError } from '../middlewares/error.middleware';

export class ProjectController {
  constructor(private projectService: ProjectService) {}

  create = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const project = await this.projectService.createProject(req.body, req.userId);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.projectService.getProjects(req.userId, { page, limit });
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
      const project = await this.projectService.getProjectById(req.params.id, req.userId);
      res.status(200).json(project);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const project = await this.projectService.updateProject(req.params.id, req.body, req.userId);
      res.status(200).json(project);
    } catch (error) {
      const appError = error as AppError;
      if (appError.message.includes('Solo el creador')) {
        appError.statusCode = 403;
      }
      next(error);
    }
  };

  delete = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      await this.projectService.deleteProject(req.params.id, req.userId);
      res.status(204).send();
    } catch (error) {
      const appError = error as AppError;
      if (appError.message.includes('Solo el creador')) {
        appError.statusCode = 403;
      }
      next(error);
    }
  };

  addCollaborator = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      // Aceptar tanto email como userId para retrocompatibilidad
      if (req.body.userId) {
        await this.projectService.addCollaboratorById(req.params.id, req.body.userId, req.userId);
      } else if (req.body.email) {
        await this.projectService.addCollaborator(req.params.id, req.body.email, req.userId);
      } else {
        throw new Error('Se requiere email o userId');
      }
      res.status(200).json({ message: 'Colaborador agregado exitosamente' });
    } catch (error) {
      next(error);
    }
  };

  removeCollaborator = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      await this.projectService.removeCollaborator(req.params.id, req.body.userId, req.userId);
      res.status(200).json({ message: 'Colaborador removido exitosamente' });
    } catch (error) {
      next(error);
    }
  };

  getCollaborators = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      // Si se solicita con detalles, devolver información completa
      if (req.query.details === 'true') {
        const collaborators = await this.projectService.getCollaboratorsWithDetails(req.params.id, req.userId);
        res.status(200).json({ collaborators });
      } else {
        const collaborators = await this.projectService.getCollaborators(req.params.id, req.userId);
        res.status(200).json({ collaborators });
      }
    } catch (error) {
      next(error);
    }
  };

  search = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const searchTerm = req.query.q as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.projectService.searchProjects(req.userId, searchTerm, { page, limit });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getAvailableCollaborators = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.userId) {
        throw new Error('Usuario no autenticado');
      }
      const users = await this.projectService.getAvailableCollaborators(req.params.id, req.userId);
      res.status(200).json({ users });
    } catch (error) {
      next(error);
    }
  };
}

