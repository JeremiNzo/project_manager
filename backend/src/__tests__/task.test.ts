import { TaskService } from '../application/services/TaskService';
import { TaskRepository } from '../infrastructure/repositories/TaskRepository';
import { ProjectRepository } from '../infrastructure/repositories/ProjectRepository';
import { Task, TaskStatus, TaskPriority } from '../domain/entities/Task';

jest.mock('../infrastructure/repositories/TaskRepository');
jest.mock('../infrastructure/repositories/ProjectRepository');

describe('TaskService', () => {
  let taskService: TaskService;
  let mockTaskRepository: jest.Mocked<TaskRepository>;
  let mockProjectRepository: jest.Mocked<ProjectRepository>;

  beforeEach(() => {
    mockTaskRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    mockProjectRepository = {
      findById: jest.fn(),
      isOwner: jest.fn(),
      isCollaborator: jest.fn(),
    } as any;

    taskService = new TaskService(mockTaskRepository, mockProjectRepository, {} as any);
  });

  describe('createTask', () => {
    it('debe crear una tarea exitosamente', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'Test Description',
        projectId: 'project-id',
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
      };
      const createdById = 'user-id';

      (mockProjectRepository.findById as jest.Mock).mockResolvedValue({
        id: 'project-id',
        name: 'Test Project',
        description: null,
        ownerId: 'owner-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(true);

      const mockTask: Task = {
        id: 'task-id',
        ...taskData,
        assignedToId: null,
        createdById,
        dueDate: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockTaskRepository.create as jest.Mock).mockResolvedValue(mockTask);

      const result = await taskService.createTask(taskData, createdById);

      expect(result).toEqual(mockTask);
    });

    it('debe lanzar error si el proyecto no existe', async () => {
      const taskData = {
        title: 'Test Task',
        projectId: 'non-existent-project',
      };
      const createdById = 'user-id';

      (mockProjectRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(taskService.createTask(taskData, createdById)).rejects.toThrow(
        'Proyecto no encontrado'
      );
    });
  });

  describe('updateTask', () => {
    it('debe actualizar una tarea exitosamente', async () => {
      const taskId = 'task-id';
      const userId = 'user-id';
      const updateData = { status: TaskStatus.COMPLETED };

      const mockTask: Task = {
        id: taskId,
        title: 'Test Task',
        description: null,
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        projectId: 'project-id',
        assignedToId: null,
        createdById: userId,
        dueDate: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockTaskRepository.findById as jest.Mock).mockResolvedValue(mockTask);
      (mockProjectRepository.isOwner as jest.Mock).mockResolvedValue(true);
      (mockTaskRepository.update as jest.Mock).mockResolvedValue({
        ...mockTask,
        ...updateData,
      });

      const result = await taskService.updateTask(taskId, updateData, userId);

      expect(result.status).toBe(TaskStatus.COMPLETED);
    });
  });
});

