import { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters, TaskSortOptions } from '../entities/Task';
import { PaginationOptions, PaginatedResult } from './IProjectRepository';

export interface ITaskRepository {
  create(data: CreateTaskDTO, createdById: string): Promise<Task>;
  findById(id: string): Promise<Task | null>;
  findByProjectId(projectId: string, options?: PaginationOptions): Promise<PaginatedResult<Task>>;
  findByUserId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Task>>;
  findWithFilters(
    userId: string,
    filters: TaskFilters,
    sort?: TaskSortOptions,
    options?: PaginationOptions
  ): Promise<PaginatedResult<Task>>;
  update(id: string, data: UpdateTaskDTO): Promise<Task>;
  delete(id: string): Promise<void>;
  countByProjectId(projectId: string): Promise<number>;
  countByStatus(userId: string, status: string): Promise<number>;
  countByPriority(userId: string, priority: string): Promise<number>;
  countAllByUserId(userId: string): Promise<number>;
  countAssignedTasks(userId: string): Promise<number>;
}

