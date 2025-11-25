import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { body, param, query } from 'express-validator';
import { validate } from '../middlewares/validation.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { IUserRepository } from '@domain/repositories/IUserRepository';

export const createUserRoutes = (userController: UserController, userRepository: IUserRepository): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/users/profile:
   *   get:
   *     summary: Obtener perfil del usuario autenticado
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Perfil del usuario
   */
  router.get('/profile', userController.getProfile);

  /**
   * @swagger
   * /api/users/profile:
   *   put:
   *     summary: Actualizar perfil del usuario autenticado
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               firstName:
   *                 type: string
   *               lastName:
   *                 type: string
   *               email:
   *                 type: string
   *     responses:
   *       200:
   *         description: Perfil actualizado
   */
  router.put(
    '/profile',
    validate([
      body('firstName').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
      body('lastName').optional().notEmpty().withMessage('El apellido no puede estar vacío'),
      body('email').optional().isEmail().withMessage('Email inválido'),
    ]),
    userController.updateProfile
  );

  // Rutas de administración (requieren rol admin)
  /**
   * @swagger
   * /api/users:
   *   post:
   *     summary: Crear un nuevo usuario (solo admin)
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *               - firstName
   *               - lastName
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *               firstName:
   *                 type: string
   *               lastName:
   *                 type: string
   *               role:
   *                 type: string
   *                 enum: [user, admin]
   *     responses:
   *       201:
   *         description: Usuario creado exitosamente
   */
  router.post(
    '/',
    adminMiddleware(userRepository),
    validate([
      body('email').isEmail().withMessage('Email inválido'),
      body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
      body('firstName').notEmpty().withMessage('El nombre es requerido'),
      body('lastName').notEmpty().withMessage('El apellido es requerido'),
      body('role').optional().isIn(['user', 'admin']).withMessage('Rol inválido'),
    ]),
    userController.create
  );

  /**
   * @swagger
   * /api/users:
   *   get:
   *     summary: Listar todos los usuarios (solo admin)
   *     tags: [Users]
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
   *         description: Lista de usuarios
   */
  router.get(
    '/',
    adminMiddleware(userRepository),
    validate([
      query('page').optional().isInt({ min: 1 }).withMessage('La página debe ser un número mayor a 0'),
      query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100'),
    ]),
    userController.getAll
  );

  /**
   * @swagger
   * /api/users/search:
   *   get:
   *     summary: Buscar usuarios (solo admin)
   *     tags: [Users]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   *         description: Término de búsqueda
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
   *         description: Resultados de búsqueda
   */
  router.get(
    '/search',
    adminMiddleware(userRepository),
    validate([
      query('q').notEmpty().withMessage('Término de búsqueda requerido'),
      query('page').optional().isInt({ min: 1 }),
      query('limit').optional().isInt({ min: 1, max: 100 }),
    ]),
    userController.search
  );

  /**
   * @swagger
   * /api/users/{id}:
   *   get:
   *     summary: Obtener usuario por ID (solo admin)
   *     tags: [Users]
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
   *         description: Usuario encontrado
   */
  router.get(
    '/:id',
    adminMiddleware(userRepository),
    validate([param('id').isUUID().withMessage('ID de usuario inválido')]),
    userController.getById
  );

  /**
   * @swagger
   * /api/users/{id}:
   *   put:
   *     summary: Actualizar usuario (solo admin)
   *     tags: [Users]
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
   *               firstName:
   *                 type: string
   *               lastName:
   *                 type: string
   *               email:
   *                 type: string
   *               role:
   *                 type: string
   *                 enum: [user, admin]
   *     responses:
   *       200:
   *         description: Usuario actualizado
   */
  router.put(
    '/:id',
    adminMiddleware(userRepository),
    validate([
      param('id').isUUID().withMessage('ID de usuario inválido'),
      body('firstName').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
      body('lastName').optional().notEmpty().withMessage('El apellido no puede estar vacío'),
      body('email').optional().isEmail().withMessage('Email inválido'),
      body('role').optional().isIn(['user', 'admin']).withMessage('Rol inválido'),
    ]),
    userController.update
  );

  /**
   * @swagger
   * /api/users/{id}:
   *   delete:
   *     summary: Eliminar usuario (solo admin)
   *     tags: [Users]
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
   *         description: Usuario eliminado
   */
  router.delete(
    '/:id',
    adminMiddleware(userRepository),
    validate([param('id').isUUID().withMessage('ID de usuario inválido')]),
    userController.delete
  );

  return router;
};

