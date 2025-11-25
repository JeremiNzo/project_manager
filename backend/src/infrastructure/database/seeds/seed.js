const { AppDataSource } = require('../../data-source');
const { UserEntity } = require('../../entities/UserEntity');
const { ProjectEntity } = require('../../entities/ProjectEntity');
const { TaskEntity } = require('../../entities/TaskEntity');
const { ProjectCollaboratorEntity } = require('../../entities/ProjectCollaboratorEntity');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Base de datos conectada');

    // Limpiar datos existentes
    const taskRepo = AppDataSource.getRepository(TaskEntity);
    const collabRepo = AppDataSource.getRepository(ProjectCollaboratorEntity);
    const projectRepo = AppDataSource.getRepository(ProjectEntity);
    const userRepo = AppDataSource.getRepository(UserEntity);

    await taskRepo.delete({});
    await collabRepo.delete({});
    await projectRepo.delete({});
    await userRepo.delete({});

    // Crear usuarios
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user1 = userRepo.create({
      email: 'john.doe@example.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
    });

    const user2 = userRepo.create({
      email: 'jane.smith@example.com',
      password: hashedPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'user',
    });

    const user3 = userRepo.create({
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
    });

    const savedUsers = await userRepo.save([user1, user2, user3]);
    console.log('Usuarios creados');

    // Crear proyectos
    const project1 = projectRepo.create({
      name: 'Proyecto E-commerce',
      description: 'Desarrollo de plataforma de comercio electrónico',
      ownerId: savedUsers[0].id,
    });

    const project2 = projectRepo.create({
      name: 'App Móvil',
      description: 'Aplicación móvil para gestión de tareas',
      ownerId: savedUsers[0].id,
    });

    const project3 = projectRepo.create({
      name: 'Sistema de Reportes',
      description: 'Dashboard de análisis y reportes',
      ownerId: savedUsers[1].id,
    });

    const savedProjects = await projectRepo.save([project1, project2, project3]);
    console.log('Proyectos creados');

    // Agregar colaboradores
    const collaborator1 = collabRepo.create({
      projectId: savedProjects[0].id,
      userId: savedUsers[1].id,
    });

    const collaborator2 = collabRepo.create({
      projectId: savedProjects[0].id,
      userId: savedUsers[2].id,
    });

    await collabRepo.save([collaborator1, collaborator2]);
    console.log('Colaboradores agregados');

    // Crear tareas
    const tasks = [
      {
        title: 'Diseñar wireframes',
        description: 'Crear wireframes para las páginas principales',
        status: 'completada',
        priority: 'alta',
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Implementar autenticación',
        description: 'Sistema de login y registro',
        status: 'en progreso',
        priority: 'alta',
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[0].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Configurar base de datos',
        description: 'Crear esquema y migraciones',
        status: 'pendiente',
        priority: 'media',
        projectId: savedProjects[0].id,
        assignedToId: savedUsers[2].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Diseñar UI/UX',
        description: 'Crear mockups y prototipos',
        status: 'en progreso',
        priority: 'media',
        projectId: savedProjects[1].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Implementar API REST',
        description: 'Endpoints para gestión de datos',
        status: 'pendiente',
        priority: 'alta',
        projectId: savedProjects[1].id,
        assignedToId: savedUsers[0].id,
        createdById: savedUsers[0].id,
      },
      {
        title: 'Generar reportes',
        description: 'Dashboard con métricas y gráficos',
        status: 'pendiente',
        priority: 'baja',
        projectId: savedProjects[2].id,
        assignedToId: savedUsers[1].id,
        createdById: savedUsers[1].id,
      },
    ];

    await taskRepo.save(tasks.map((task) => taskRepo.create(task)));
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
    process.exit(0);
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
}

seed();


