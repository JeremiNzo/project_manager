import { DataSource } from 'typeorm';
import { UserEntity } from './entities/UserEntity';
import { ProjectEntity } from './entities/ProjectEntity';
import { TaskEntity } from './entities/TaskEntity';
import { ProjectCollaboratorEntity } from './entities/ProjectCollaboratorEntity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'project_manager_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [UserEntity, ProjectEntity, TaskEntity, ProjectCollaboratorEntity],
  migrations: ['src/infrastructure/database/migrations/*.ts'],
  subscribers: [],
});

