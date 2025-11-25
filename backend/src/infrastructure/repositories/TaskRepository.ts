import { Repository } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { ITaskRepository } from '@domain/repositories/ITaskRepository';
import { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters, TaskSortOptions } from '@domain/entities/Task';
import { PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';
import { TaskEntity } from '../database/entities/TaskEntity';
import { ProjectCollaboratorEntity } from '../database/entities/ProjectCollaboratorEntity';

export class TaskRepository implements ITaskRepository {
  private repository: Repository<TaskEntity>;

  constructor() {
    this.repository = AppDataSource.getRepository(TaskEntity);
  }

  async create(data: CreateTaskDTO, createdById: string): Promise<Task> {
    const task = this.repository.create({
      ...data,
      createdById,
    });
    return await this.repository.save(task);
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.repository.findOne({ where: { id } });
    return task || null;
  }

  async findByProjectId(projectId: string, options?: PaginationOptions): Promise<PaginatedResult<Task>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      where: { projectId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByUserId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Task>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      where: { assignedToId: userId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findWithFilters(
    userId: string,
    filters: TaskFilters,
    sort?: TaskSortOptions,
    options?: PaginationOptions
  ): Promise<PaginatedResult<Task>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const queryBuilder = this.repository
      .createQueryBuilder('task')
      .leftJoin('task.project', 'project')
      .leftJoin(ProjectCollaboratorEntity, 'collab', 'collab.projectId = project.id')
      .where(
        '(project.ownerId = :userId OR collab.userId = :userId OR task.assignedToId = :userId OR task.createdById = :userId)',
        { userId }
      );

    if (filters.status) {
      queryBuilder.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: filters.priority });
    }

    if (filters.projectId) {
      queryBuilder.andWhere('task.projectId = :projectId', { projectId: filters.projectId });
    }

    if (filters.assignedToId) {
      if (filters.assignedToId === 'null') {
        queryBuilder.andWhere('task.assignedToId IS NULL');
      } else {
        queryBuilder.andWhere('task.assignedToId = :assignedToId', { assignedToId: filters.assignedToId });
      }
    }

    if (filters.search) {
      queryBuilder.andWhere(
        '(task.title LIKE :search OR task.description LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    if (sort) {
      const order = sort.order === 'ASC' ? 'ASC' : 'DESC';
      queryBuilder.orderBy(`task.${sort.field}`, order);
    } else {
      queryBuilder.orderBy('task.createdAt', 'DESC');
    }

    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdateTaskDTO): Promise<Task> {
    await this.repository.update(id, data);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error('Tarea no encontrada después de actualizar');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async countByProjectId(projectId: string): Promise<number> {
    return await this.repository.count({ where: { projectId } });
  }

  async countByStatus(userId: string, status: string): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('task')
      .leftJoin('task.project', 'project')
      .leftJoin(ProjectCollaboratorEntity, 'collab', 'collab.projectId = project.id')
      .where(
        '(project.ownerId = :userId OR collab.userId = :userId OR task.assignedToId = :userId OR task.createdById = :userId)',
        { userId }
      )
      .andWhere('task.status = :status', { status });

    return await queryBuilder.getCount();
  }

  async countByPriority(userId: string, priority: string): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('task')
      .leftJoin('task.project', 'project')
      .leftJoin(ProjectCollaboratorEntity, 'collab', 'collab.projectId = project.id')
      .where(
        '(project.ownerId = :userId OR collab.userId = :userId OR task.assignedToId = :userId OR task.createdById = :userId)',
        { userId }
      )
      .andWhere('task.priority = :priority', { priority });

    return await queryBuilder.getCount();
  }

  async countAllByUserId(userId: string): Promise<number> {
    const queryBuilder = this.repository
      .createQueryBuilder('task')
      .leftJoin('task.project', 'project')
      .leftJoin(ProjectCollaboratorEntity, 'collab', 'collab.projectId = project.id')
      .where(
        '(project.ownerId = :userId OR collab.userId = :userId OR task.assignedToId = :userId OR task.createdById = :userId)',
        { userId }
      );

    return await queryBuilder.getCount();
  }

  async countAssignedTasks(userId: string): Promise<number> {
    return await this.repository.count({
      where: { assignedToId: userId },
    });
  }
}

