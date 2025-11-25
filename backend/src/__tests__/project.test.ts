import { ProjectService } from '../application/services/ProjectService';
import { ProjectRepository } from '../infrastructure/repositories/ProjectRepository';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import { Project } from '../domain/entities/Project';

jest.mock('../infrastructure/repositories/ProjectRepository');
jest.mock('../infrastructure/repositories/UserRepository');

describe('ProjectService', () => {
  let projectService: ProjectService;
  let mockProjectRepository: jest.Mocked<ProjectRepository>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockProjectRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      isOwner: jest.fn(),
      isCollaborator: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      addCollaborator: jest.fn(),
      removeCollaborator: jest.fn(),
      getCollaborators: jest.fn(),
    } as any;

    mockUserRepository = {
      findByEmail: jest.fn(),
    } as any;

    projectService = new ProjectService(mockProjectRepository, mockUserRepository);
  });

  describe('createProject', () => {
    it('debe crear un proyecto exitosamente', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'Test Description',
      };
      const ownerId = 'owner-id';

      const mockProject: Project = {
        id: 'project-id',
        ...projectData,
        ownerId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockProjectRepository.create as jest.Mock).mockResolvedValue(mockProject);

      const result = await projectService.createProject(projectData, ownerId);

      expect(result).toEqual(mockProject);
      expect(mockProjectRepository.create).toHaveBeenCalledWith(projectData, ownerId);
    });
  });

  describe('updateProject', () => {
    it('debe actualizar un proyecto si el usuario es el dueño', async () => {
      const projectId = 'project-id';
      const userId = 'owner-id';
      const updateData = { name: 'Updated Name' };

      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(true);
      (mockProjectRepository.update as jest.Mock).mockResolvedValue({
        id: projectId,
        name: 'Updated Name',
        description: null,
        ownerId: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await projectService.updateProject(projectId, updateData, userId);

      expect(result.name).toBe('Updated Name');
    });

    it('debe lanzar error si el usuario no es el dueño', async () => {
      const projectId = 'project-id';
      const userId = 'not-owner-id';
      const updateData = { name: 'Updated Name' };

      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(false);

      await expect(
        projectService.updateProject(projectId, updateData, userId)
      ).rejects.toThrow('Solo el creador puede editar el proyecto');
    });
  });

  describe('deleteProject', () => {
    it('debe eliminar un proyecto si el usuario es el dueño', async () => {
      const projectId = 'project-id';
      const userId = 'owner-id';

      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(true);
      (mockProjectRepository.delete as jest.Mock).mockResolvedValue(undefined);

      await projectService.deleteProject(projectId, userId);

      expect(mockProjectRepository.delete).toHaveBeenCalledWith(projectId);
    });

    it('debe lanzar error si el usuario no es el dueño', async () => {
      const projectId = 'project-id';
      const userId = 'not-owner-id';

      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(false);

      await expect(projectService.deleteProject(projectId, userId)).rejects.toThrow(
        'Solo el creador puede eliminar el proyecto'
      );
    });
  });
});

