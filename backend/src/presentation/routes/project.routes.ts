import { Router } from 'express';
import { ProjectController } from '../controllers/ProjectController';
import {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  paginationValidator,
} from '../validators/project.validator';
import { validate } from '../middlewares/validation.middleware';
import { body } from 'express-validator';

export const createProjectRoutes = (projectController: ProjectController): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/projects:
   *   post:
   *     summary: Crear un nuevo proyecto
   *     tags: [Projects]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *     responses:
   *       201:
   *         description: Proyecto creado exitosamente
   */
  router.post('/', validate(createProjectValidator), projectController.create);

  /**
   * @swagger
   * /api/projects:
   *   get:
   *     summary: Obtener todos los proyectos del usuario
   *     tags: [Projects]
   *     security:
   *       - bearerAuth: []
   *     parameters:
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
   *         description: Lista de proyectos
   */
  router.get('/', validate(paginationValidator), projectController.getAll);

  /**
   * @swagger
   * /api/projects/search:
   *   get:
   *     summary: Buscar proyectos
   *     tags: [Projects]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: q
   *         schema:
   *           type: string
   *         description: Término de búsqueda
   *     responses:
   *       200:
   *         description: Resultados de búsqueda
   */
  router.get('/search', validate(paginationValidator), projectController.search);

  /**
   * @swagger
   * /api/projects/{id}:
   *   get:
   *     summary: Obtener un proyecto por ID
   *     tags: [Projects]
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
   *         description: Proyecto encontrado
   */
  router.get('/:id', validate(projectIdValidator), projectController.getById);

  /**
   * @swagger
   * /api/projects/{id}:
   *   put:
   *     summary: Actualizar un proyecto
   *     tags: [Projects]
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
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *     responses:
   *       200:
   *         description: Proyecto actualizado
   */
  router.put('/:id', validate([...projectIdValidator, ...updateProjectValidator.slice(1)]), projectController.update);

  /**
   * @swagger
   * /api/projects/{id}:
   *   delete:
   *     summary: Eliminar un proyecto
   *     tags: [Projects]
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
   *         description: Proyecto eliminado
   */
  router.delete('/:id', validate(projectIdValidator), projectController.delete);

  /**
   * @swagger
   * /api/projects/{id}/collaborators:
   *   get:
   *     summary: Obtener colaboradores de un proyecto
   *     tags: [Projects]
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
   *         description: Lista de colaboradores
   */
  router.get('/:id/collaborators', validate(projectIdValidator), projectController.getCollaborators);

  /**
   * @swagger
   * /api/projects/{id}/collaborators:
   *   post:
   *     summary: Agregar un colaborador a un proyecto
   *     tags: [Projects]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *             properties:
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Colaborador agregado
   */
  router.post(
    '/:id/collaborators',
    validate([
      ...projectIdValidator,
      body('email').optional().isEmail().withMessage('Email inválido'),
      body('userId').optional().isUUID().withMessage('ID de usuario inválido'),
      body().custom((value) => {
        if (!value.email && !value.userId) {
          throw new Error('Se requiere email o userId');
        }
        return true;
      }),
    ]),
    projectController.addCollaborator
  );

  /**
   * @swagger
   * /api/projects/{id}/collaborators:
   *   delete:
   *     summary: Remover un colaborador de un proyecto
   *     tags: [Projects]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - userId
   *             properties:
   *               userId:
   *                 type: string
   *     responses:
   *       200:
   *         description: Colaborador removido
   */
  router.delete(
    '/:id/collaborators',
    validate([
      ...projectIdValidator,
      body('userId').isUUID().withMessage('ID de usuario inválido'),
    ]),
    projectController.removeCollaborator
  );

  /**
   * @swagger
   * /api/projects/{id}/collaborators/available:
   *   get:
   *     summary: Obtener usuarios disponibles para colaborar
   *     tags: [Projects]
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
   *         description: Lista de usuarios disponibles
   */
  router.get('/:id/collaborators/available', validate(projectIdValidator), projectController.getAvailableCollaborators);

  return router;
};

