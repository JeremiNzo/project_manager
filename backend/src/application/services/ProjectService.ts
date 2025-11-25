import { IProjectRepository } from '@domain/repositories/IProjectRepository';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { Project, CreateProjectDTO, UpdateProjectDTO } from '@domain/entities/Project';
import { PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';

export class ProjectService {
  constructor(
    private projectRepository: IProjectRepository,
    private userRepository: IUserRepository
  ) {}

  async createProject(data: CreateProjectDTO, ownerId: string): Promise<Project> {
    return await this.projectRepository.create(data, ownerId);
  }

  async getProjects(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    return await this.projectRepository.findAllByUserId(userId, options);
  }

  async getProjectById(projectId: string, userId: string): Promise<Project> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a este proyecto');
    }

    return project;
  }

  async updateProject(projectId: string, data: UpdateProjectDTO, userId: string): Promise<Project> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    if (!isOwner) {
      throw new Error('Solo el creador puede editar el proyecto');
    }

    return await this.projectRepository.update(projectId, data);
  }

  async deleteProject(projectId: string, userId: string): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    if (!isOwner) {
      throw new Error('Solo el creador puede eliminar el proyecto');
    }

    await this.projectRepository.delete(projectId);
  }

  async addCollaborator(projectId: string, collaboratorEmail: string, ownerId: string): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, ownerId);
    if (!isOwner) {
      throw new Error('Solo el creador puede agregar colaboradores');
    }

    const collaborator = await this.userRepository.findByEmail(collaboratorEmail);
    if (!collaborator) {
      throw new Error('Usuario no encontrado');
    }

    if (collaborator.id === ownerId) {
      throw new Error('No puedes agregarte a ti mismo como colaborador');
    }

    const isAlreadyCollaborator = await this.projectRepository.isCollaborator(projectId, collaborator.id);
    if (isAlreadyCollaborator) {
      throw new Error('El usuario ya es colaborador del proyecto');
    }

    await this.projectRepository.addCollaborator(projectId, collaborator.id);
  }

  async addCollaboratorById(projectId: string, collaboratorId: string, ownerId: string): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, ownerId);
    if (!isOwner) {
      throw new Error('Solo el creador puede agregar colaboradores');
    }

    if (collaboratorId === ownerId) {
      throw new Error('No puedes agregarte a ti mismo como colaborador');
    }

    const isAlreadyCollaborator = await this.projectRepository.isCollaborator(projectId, collaboratorId);
    if (isAlreadyCollaborator) {
      throw new Error('El usuario ya es colaborador del proyecto');
    }

    await this.projectRepository.addCollaborator(projectId, collaboratorId);
  }

  async removeCollaborator(projectId: string, collaboratorId: string, ownerId: string): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, ownerId);
    if (!isOwner) {
      throw new Error('Solo el creador puede remover colaboradores');
    }

    await this.projectRepository.removeCollaborator(projectId, collaboratorId);
  }

  async getCollaborators(projectId: string, userId: string): Promise<string[]> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a este proyecto');
    }

    return await this.projectRepository.getCollaborators(projectId);
  }

  async getCollaboratorsWithDetails(projectId: string, userId: string): Promise<Array<{ id: string; email: string; firstName: string; lastName: string }>> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    const isCollaborator = await this.projectRepository.isCollaborator(projectId, userId);

    if (!isOwner && !isCollaborator) {
      throw new Error('No tienes acceso a este proyecto');
    }

    return await this.projectRepository.getCollaboratorsWithDetails(projectId);
  }

  async searchProjects(userId: string, searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    return await this.projectRepository.search(userId, searchTerm, options);
  }

  async getAvailableCollaborators(projectId: string, userId: string): Promise<Array<{ id: string; email: string; firstName: string; lastName: string }>> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    if (!isOwner) {
      throw new Error('Solo el creador puede ver usuarios disponibles');
    }

    // Obtener todos los usuarios (con límite alto para obtener todos)
    const allUsersResult = await this.userRepository.findAll({ page: 1, limit: 1000 });
    
    // Obtener el proyecto para conocer al dueño
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new Error('Proyecto no encontrado');
    }

    // Obtener colaboradores existentes
    const existingCollaborators = await this.projectRepository.getCollaborators(projectId);

    // Filtrar: excluir al dueño y a los colaboradores existentes
    const availableUsers = allUsersResult.data
      .filter((user) => user.id !== project.ownerId && !existingCollaborators.includes(user.id))
      .map((user) => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      }));

    return availableUsers;
  }
}

