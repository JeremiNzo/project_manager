import { ITaskRepository } from '@domain/repositories/ITaskRepository';
import { IProjectRepository } from '@domain/repositories/IProjectRepository';
import { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters, TaskSortOptions } from '@domain/entities/Task';
import { PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';

export class TaskService {
  constructor(
    private taskRepository: ITaskRepository,
    private projectRepository: IProjectRepository
  ) {}

  async createTask(data: CreateTaskDTO, createdById: string): Promise<Task> {
    const project = await this.projectRepository.findById(data.projectId);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    const isOwner = await this.projectRepository.isOwner(data.projectId, createdById);
    const isCollaborator = await this.projectRepository.isCollaborator(data.projectId, createdById);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a este proyecto');
    }

    if (data.assignedToId) {
      const canAssign = await this.projectRepository.isCollaborator(data.projectId, data.assignedToId) ||
                       await this.projectRepository.isOwner(data.projectId, data.assignedToId);
      if (!canAssign) {
        throw new Error('El usuario asignado no tiene acceso al proyecto');
      }
    }

    return await this.taskRepository.create(data, createdById);
  }

  async getTasks(
    userId: string,
    filters: TaskFilters,
    sort?: TaskSortOptions,
    options?: PaginationOptions
  ): Promise<PaginatedResult<Task>> {
    return await this.taskRepository.findWithFilters(userId, filters, sort, options);
  }

  async getTaskById(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Tarea no encontrada');
    }

    const isOwner = await this.projectRepository.isOwner(task.projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(task.projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a esta tarea');
    }

    return task;
  }

  async updateTask(taskId: string, data: UpdateTaskDTO, userId: string): Promise<Task> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Tarea no encontrada');
    }

    const isOwner = await this.projectRepository.isOwner(task.projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(task.projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a esta tarea');
    }

    if (data.assignedToId) {
      const canAssign = await this.projectRepository.isCollaborator(task.projectId, data.assignedToId) ||
                       await this.projectRepository.isOwner(task.projectId, data.assignedToId);
      if (!canAssign) {
        throw new Error('El usuario asignado no tiene acceso al proyecto');
      }
    }

    return await this.taskRepository.update(taskId, data);
  }

  async deleteTask(taskId: string, userId: string): Promise<void> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Tarea no encontrada');
    }

    const isOwner = await this.projectRepository.isOwner(task.projectId, userId);
    if (!isOwner && task.createdById !== userId) {
      throw new Error('Solo el creador o el dueño del proyecto pueden eliminar la tarea');
    }

    await this.taskRepository.delete(taskId);
  }

  async getTasksByProject(projectId: string, userId: string, options?: PaginationOptions): Promise<PaginatedResult<Task>> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a este proyecto');
    }

    return await this.taskRepository.findByProjectId(projectId, options);
  }
}

