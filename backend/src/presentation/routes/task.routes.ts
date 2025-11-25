import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator,
  taskFiltersValidator,
} from '../validators/task.validator';
import { validate } from '../middlewares/validation.middleware';
import { param, query } from 'express-validator';

export const createTaskRoutes = (taskController: TaskController): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/tasks:
   *   post:
   *     summary: Crear una nueva tarea
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - title
   *               - projectId
   *             properties:
   *               title:
   *                 type: string
   *               description:
   *                 type: string
   *               status:
   *                 type: string
   *                 enum: [pendiente, en progreso, completada]
   *               priority:
   *                 type: string
   *                 enum: [baja, media, alta]
   *               projectId:
   *                 type: string
   *               assignedToId:
   *                 type: string
   *               dueDate:
   *                 type: string
   *                 format: date-time
   *     responses:
   *       201:
   *         description: Tarea creada exitosamente
   */
  router.post('/', validate(createTaskValidator), taskController.create);

  /**
   * @swagger
   * /api/tasks:
   *   get:
   *     summary: Obtener todas las tareas del usuario con filtros
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *         description: Filtrar por estado
   *       - in: query
   *         name: priority
   *         schema:
   *           type: string
   *         description: Filtrar por prioridad
   *       - in: query
   *         name: projectId
   *         schema:
   *           type: string
   *         description: Filtrar por proyecto
   *       - in: query
   *         name: assignedToId
   *         schema:
   *           type: string
   *         description: Filtrar por usuario asignado
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *         description: Buscar en título y descripción
   *       - in: query
   *         name: sortField
   *         schema:
   *           type: string
   *         description: Campo para ordenar
   *       - in: query
   *         name: sortOrder
   *         schema:
   *           type: string
   *           enum: [ASC, DESC]
   *         description: Orden ascendente o descendente
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *         description: Número de página
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *         description: Límite de resultados por página
   *     responses:
   *       200:
   *         description: Lista de tareas
   */
  router.get('/', validate(taskFiltersValidator), taskController.getAll);

  /**
   * @swagger
   * /api/tasks/{id}:
   *   get:
   *     summary: Obtener una tarea por ID
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Tarea encontrada
   */
  router.get('/:id', validate(taskIdValidator), taskController.getById);

  /**
   * @swagger
   * /api/tasks/{id}:
   *   put:
   *     summary: Actualizar una tarea
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               title:
   *                 type: string
   *               description:
   *                 type: string
   *               status:
   *                 type: string
   *               priority:
   *                 type: string
   *               assignedToId:
   *                 type: string
   *               dueDate:
   *                 type: string
   *     responses:
   *       200:
   *         description: Tarea actualizada
   */
  router.put('/:id', validate([...taskIdValidator, ...updateTaskValidator.slice(1)]), taskController.update);

  /**
   * @swagger
   * /api/tasks/{id}:
   *   delete:
   *     summary: Eliminar una tarea
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       204:
   *         description: Tarea eliminada
   */
  router.delete('/:id', validate(taskIdValidator), taskController.delete);

  /**
   * @swagger
   * /api/tasks/project/{projectId}:
   *   get:
   *     summary: Obtener tareas de un proyecto
   *     tags: [Tasks]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: projectId
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Lista de tareas del proyecto
   */
  router.get(
    '/project/:projectId',
    validate([
      param('projectId').isUUID().withMessage('ID de proyecto inválido'),
      query('page').optional().isInt({ min: 1 }),
      query('limit').optional().isInt({ min: 1, max: 100 }),
    ]),
    taskController.getByProject
  );

  return router;
};

