import { body, param, query } from 'express-validator';

export const createProjectValidator = [
  body('name').notEmpty().withMessage('El nombre del proyecto es requerido'),
  body('description').optional().isString(),
];

export const updateProjectValidator = [
  param('id').isUUID().withMessage('ID de proyecto inválido'),
  body('name').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
  body('description').optional().isString(),
];

export const projectIdValidator = [
  param('id').isUUID().withMessage('ID de proyecto inválido'),
];

export const paginationValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('La página debe ser un número mayor a 0'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100'),
];

