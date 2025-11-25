import { body, param, query } from 'express-validator';
import { TaskStatus, TaskPriority } from '@domain/entities/Task';

export const createTaskValidator = [
  body('title').notEmpty().withMessage('El título de la tarea es requerido'),
  body('description').optional().isString(),
  body('status').optional().isIn(Object.values(TaskStatus)),
  body('priority').optional().isIn(Object.values(TaskPriority)),
  body('projectId').isUUID().withMessage('ID de proyecto inválido'),
  body('assignedToId')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') {
        return true; // Permitir null/undefined/empty para desasignar
      }
      // Validar UUID si se proporciona un valor
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(value)) {
        throw new Error('ID de usuario asignado inválido');
      }
      return true;
    }),
  body('dueDate').optional().isISO8601().withMessage('Fecha inválida'),
];

export const updateTaskValidator = [
  param('id').isUUID().withMessage('ID de tarea inválido'),
  body('title').optional().notEmpty().withMessage('El título no puede estar vacío'),
  body('description').optional().isString(),
  body('status').optional().isIn(Object.values(TaskStatus)),
  body('priority').optional().isIn(Object.values(TaskPriority)),
  body('assignedToId')
    .optional()
    .custom((value) => {
      if (value === null || value === undefined || value === '') {
        return true; // Permitir null/undefined/empty para desasignar
      }
      // Validar UUID si se proporciona un valor
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(value)) {
        throw new Error('ID de usuario asignado inválido');
      }
      return true;
    }),
  body('dueDate').optional().isISO8601().withMessage('Fecha inválida'),
];

export const taskIdValidator = [
  param('id').isUUID().withMessage('ID de tarea inválido'),
];

export const taskFiltersValidator = [
  query('status').optional().isIn(Object.values(TaskStatus)),
  query('priority').optional().isIn(Object.values(TaskPriority)),
  query('projectId').optional().isUUID(),
  query('assignedToId').optional().isUUID(),
  query('search').optional().isString(),
  query('sortField').optional().isIn(['createdAt', 'updatedAt', 'priority', 'dueDate']),
  query('sortOrder').optional().isIn(['ASC', 'DESC']),
];

