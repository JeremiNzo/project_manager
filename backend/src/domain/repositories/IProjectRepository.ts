import { Project, CreateProjectDTO, UpdateProjectDTO, ProjectCollaborator } from '../entities/Project';

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IProjectRepository {
  create(data: CreateProjectDTO, ownerId: string): Promise<Project>;
  findById(id: string): Promise<Project | null>;
  findByOwnerId(ownerId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>>;
  findByCollaboratorId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>>;
  findAllByUserId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>>;
  update(id: string, data: UpdateProjectDTO): Promise<Project>;
  delete(id: string): Promise<void>;
  isOwner(projectId: string, userId: string): Promise<boolean>;
  addCollaborator(projectId: string, userId: string): Promise<ProjectCollaborator>;
  removeCollaborator(projectId: string, userId: string): Promise<void>;
  getCollaborators(projectId: string): Promise<string[]>;
  getCollaboratorsWithDetails(projectId: string): Promise<Array<{ id: string; email: string; firstName: string; lastName: string }>>;
  isCollaborator(projectId: string, userId: string): Promise<boolean>;
  search(userId: string, searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<Project>>;
}

