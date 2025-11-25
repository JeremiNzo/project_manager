import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from '../data-source';
import { UserEntity } from '../entities/UserEntity';
import { ProjectEntity } from '../entities/ProjectEntity';
import { TaskEntity } from '../entities/TaskEntity';
import { ProjectCollaboratorEntity } from '../entities/ProjectCollaboratorEntity';
import { UserRole } from '../../../domain/entities/User';
import { TaskStatus, TaskPriority } from '../../../domain/entities/Task';
import bcrypt from 'bcryptjs';

dotenv.config();

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Base de datos conectada');

    // Limpiar datos existentes
    await AppDataSource.getRepository(TaskEntity).delete({});
    await AppDataSource.getRepository(ProjectCollaboratorEntity).delete({});
    await AppDataSource.getRepository(ProjectEntity).delete({});
    await AppDataSource.getRepository(UserEntity).delete({});

    // Crear usuarios
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user1 = AppDataSource.getRepository(UserEntity).create({
      email: 'john.doe@example.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.USER,
    });

    const user2 = AppDataSource.getRepository(UserEntity).create({
      email: 'jane.smith@example.com',
      password: hashedPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: UserRole.USER,
    });

    const user3 = AppDataSource.getRepository(UserEntity).create({
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
    });

    const savedUsers = await AppDataSource.getRepository(UserEntity).save([user1, user2, user3]);
    console.log('Usuarios creados');

    // Crear proyectos
    const project1 = AppDataSource.getRepository(ProjectEntity).create({
      name: 'Proyecto E-commerce',
      description: 'Desarrollo de plataforma de comercio electrónico',
      ownerId: savedUsers[0].id,
    });

    const project2 = AppDataSource.getRepository(ProjectEntity).create({
      name: 'App Móvil',
      description: 'Aplicación móvil para gestión de tareas',
      ownerId: savedUsers[0].id,
    });

    const project3 = AppDataSource.getRepository(ProjectEntity).create({
      name: 'Sistema de Reportes',
      description: 'Dashboard de análisis y reportes',
      ownerId: savedUsers[1].id,
    });

    const savedProjects = await AppDataSource.getRepository(ProjectEntity).save([
      project1,
      project2,
      project3,
    ]);
    console.log('Proyectos creados');

    // Agregar colaboradores
    const collaborator1 = AppDataSource.getRepository(ProjectCollaboratorEntity).create({
      projectId: savedProjects[0].id,
      userId: savedUsers[1].id,
    });

    const collaborator2 = AppDataSource.getRepository(ProjectCollaboratorEntity).create({
      projectId: savedProjects[0].id,
      userId: savedUsers[2].id,
    });

    await AppDataSource.getRepository(ProjectCollaboratorEntity).save([collaborator1, collaborator2]);
    console.log('Colaboradores agregados');

    // Crear tareas
    const tasks = [
      {
        title: 'Diseñar wireframes',
        description: 'Crear wireframes para las páginas principales',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Implementar autenticación',
        description: 'Sistema de login y registro',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[0].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Configurar base de datos',
        description: 'Crear esquema y migraciones',
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[2].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Diseñar UI/UX',
        description: 'Crear mockups y prototipos',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: savedProjects[1].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Implementar API REST',
        description: 'Endpoints para gestión de datos',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        projectId: savedProjects[1].id,
        assignedToId: savedUsers[0].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Generar reportes',
        description: 'Dashboard con métricas y gráficos',
        status: TaskStatus.PENDING,
        priority: TaskPriority.LOW,
        projectId: savedProjects[2].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[1].id,
      },
    ];

    await AppDataSource.getRepository(TaskEntity).save(
      tasks.map((task) => AppDataSource.getRepository(TaskEntity).create(task))
    );
    console.log('Tareas creadas');

    console.log('\nSeed completado exitosamente!');
    console.log('\nCredenciales de prueba:');
    console.log('   Email: john.doe@example.com');
    console.log('   Password: password123');
    console.log('\n   Email: jane.smith@example.com');
    console.log('   Password: password123');
    console.log('\n   Email: admin@example.com');
    console.log('   Password: password123');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
}

seed();

