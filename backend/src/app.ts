import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { errorMiddleware } from './presentation/middlewares/error.middleware';
import { createAuthRoutes } from './presentation/routes/auth.routes';
import { createProjectRoutes } from './presentation/routes/project.routes';
import { createTaskRoutes } from './presentation/routes/task.routes';
import { createUserRoutes } from './presentation/routes/user.routes';
import { createStatisticsRoutes } from './presentation/routes/statistics.routes';
import { AuthController } from './presentation/controllers/AuthController';
import { ProjectController } from './presentation/controllers/ProjectController';
import { TaskController } from './presentation/controllers/TaskController';
import { UserController } from './presentation/controllers/UserController';
import { StatisticsController } from './presentation/controllers/StatisticsController';
import { AuthService } from './application/services/AuthService';
import { ProjectService } from './application/services/ProjectService';
import { TaskService } from './application/services/TaskService';
import { UserService } from './application/services/UserService';
import { StatisticsService } from './application/services/StatisticsService';
import { UserRepository } from './infrastructure/repositories/UserRepository';
import { ProjectRepository } from './infrastructure/repositories/ProjectRepository';
import { TaskRepository } from './infrastructure/repositories/TaskRepository';
import { authMiddleware } from './presentation/middlewares/auth.middleware';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Project Manager API',
      version: '1.0.0',
      description: 'API REST para gestión de proyectos y tareas colaborativa',
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/presentation/routes/*.ts', './src/presentation/controllers/*.ts'],
};

export function createApp(): Express {
  const app = express();

  // Middlewares de seguridad
  app.use(helmet());
  app.use(cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost',
      'http://localhost:80',
      'http://localhost:5173',
    ],
    credentials: true,
  }));

  // Rate limiting - más permisivo en desarrollo
  const isDevelopment = process.env.NODE_ENV !== 'production';
  
  // Rate limiter general - más permisivo en desarrollo
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: isDevelopment ? 1000 : 100, // 1000 en desarrollo, 100 en producción
    message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.',
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Rate limiter para autenticación - más permisivo
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: isDevelopment ? 50 : 20, // 50 intentos en desarrollo, 20 en producción
    message: 'Demasiados intentos de autenticación desde esta IP, intenta de nuevo más tarde.',
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // No contar requests exitosos
  });

  // Aplicar rate limiting
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
  app.use('/api/', generalLimiter);

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Swagger
  const swaggerSpec = swaggerJsdoc(swaggerOptions);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Inicializar repositorios
  const userRepository = new UserRepository();
  const projectRepository = new ProjectRepository();
  const taskRepository = new TaskRepository();

  // Inicializar servicios
  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const authService = new AuthService(userRepository, jwtSecret, jwtExpiresIn);
  const userService = new UserService(userRepository);
  const projectService = new ProjectService(projectRepository, userRepository);
  const taskService = new TaskService(taskRepository, projectRepository);
  const statisticsService = new StatisticsService(projectRepository, taskRepository);

  // Inicializar controladores
  const authController = new AuthController(authService);
  const userController = new UserController(userService);
  const projectController = new ProjectController(projectService);
  const taskController = new TaskController(taskService);
  const statisticsController = new StatisticsController(statisticsService);

  // Middleware de autenticación
  const auth = authMiddleware(authService);

  // Rutas
  app.use('/api/auth', createAuthRoutes(authController, authService));
  app.use('/api/users', auth, createUserRoutes(userController, userRepository));
  app.use('/api/projects', auth, createProjectRoutes(projectController));
  app.use('/api/tasks', auth, createTaskRoutes(taskController));
  app.use('/api/statistics', auth, createStatisticsRoutes(statisticsController));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Manejo de errores (debe ser el último middleware)
  app.use(errorMiddleware);

  return app;
}

