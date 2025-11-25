import { Repository, In } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { IProjectRepository, PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';
import { Project, CreateProjectDTO, UpdateProjectDTO, ProjectCollaborator } from '@domain/entities/Project';
import { ProjectEntity } from '../database/entities/ProjectEntity';
import { ProjectCollaboratorEntity } from '../database/entities/ProjectCollaboratorEntity';

export class ProjectRepository implements IProjectRepository {
  private projectRepository: Repository<ProjectEntity>;
  private collaboratorRepository: Repository<ProjectCollaboratorEntity>;

  constructor() {
    this.projectRepository = AppDataSource.getRepository(ProjectEntity);
    this.collaboratorRepository = AppDataSource.getRepository(ProjectCollaboratorEntity);
  }

  async create(data: CreateProjectDTO, ownerId: string): Promise<Project> {
    const project = this.projectRepository.create({
      ...data,
      ownerId,
    });
    return await this.projectRepository.save(project);
  }

  async findById(id: string): Promise<Project | null> {
    const project = await this.projectRepository.findOne({ where: { id } });
    return project || null;
  }

  async findByOwnerId(ownerId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.projectRepository.findAndCount({
      where: { ownerId },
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

  async findByCollaboratorId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const collaborators = await this.collaboratorRepository.find({
      where: { userId },
      skip,
      take: limit,
    });

    const projectIds = collaborators.map((c) => c.projectId);
    const [data, total] = await this.projectRepository.findAndCount({
      where: { id: In(projectIds) },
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

  async findAllByUserId(userId: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [ownedProjects, totalOwned] = await this.projectRepository.findAndCount({
      where: { ownerId: userId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const collaborators = await this.collaboratorRepository.find({
      where: { userId },
    });
    const collaboratorProjectIds = collaborators.map((c) => c.projectId);

    const [collaboratedProjects, totalCollaborated] = await this.projectRepository.findAndCount({
      where: { id: In(collaboratorProjectIds) },
      order: { createdAt: 'DESC' },
    });

    const allProjects = [...ownedProjects, ...collaboratedProjects];
    const uniqueProjects = Array.from(new Map(allProjects.map((p) => [p.id, p])).values());
    const total = totalOwned + totalCollaborated;

    return {
      data: uniqueProjects.slice(0, limit),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: UpdateProjectDTO): Promise<Project> {
    await this.projectRepository.update(id, data);
    const updated = await this.projectRepository.findOne({ where: { id } });
    if (!updated) {
      throw new Error('Proyecto no encontrado después de actualizar');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.projectRepository.delete(id);
  }

  async isOwner(projectId: string, userId: string): Promise<boolean> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, ownerId: userId },
    });
    return !!project;
  }

  async addCollaborator(projectId: string, userId: string): Promise<ProjectCollaborator> {
    const collaborator = this.collaboratorRepository.create({
      projectId,
      userId,
    });
    return await this.collaboratorRepository.save(collaborator);
  }

  async removeCollaborator(projectId: string, userId: string): Promise<void> {
    await this.collaboratorRepository.delete({ projectId, userId });
  }

  async getCollaborators(projectId: string): Promise<string[]> {
    const collaborators = await this.collaboratorRepository.find({
      where: { projectId },
    });
    return collaborators.map((c) => c.userId);
  }

  async getCollaboratorsWithDetails(projectId: string): Promise<Array<{ id: string; email: string; firstName: string; lastName: string }>> {
    const collaborators = await this.collaboratorRepository.find({
      where: { projectId },
      relations: ['user'],
    });

    return collaborators
      .filter((c) => c.user) // Filtrar colaboradores con usuario válido
      .map((c) => ({
        id: c.user.id,
        email: c.user.email,
        firstName: c.user.firstName,
        lastName: c.user.lastName,
      }));
  }

  async isCollaborator(projectId: string, userId: string): Promise<boolean> {
    const collaborator = await this.collaboratorRepository.findOne({
      where: { projectId, userId },
    });
    return !!collaborator;
  }

  async search(userId: string, searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<Project>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    // Obtener proyectos donde el usuario es owner o colaborador
    const collaboratorProjectIds = await this.collaboratorRepository
      .createQueryBuilder('pc')
      .select('pc.project_id', 'projectId')
      .where('pc.user_id = :userId', { userId })
      .getRawMany();

    const collaboratorIds = collaboratorProjectIds.map((row) => row.projectId);

    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .where('(project.ownerId = :userId OR project.id IN (:...collaboratorIds))', {
        userId,
        collaboratorIds: collaboratorIds.length > 0 ? collaboratorIds : [''],
      })
      .andWhere('(project.name LIKE :search OR project.description LIKE :search)', {
        search: `%${searchTerm}%`,
      })
      .orderBy('project.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}

