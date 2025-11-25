import { StatisticsService } from '../application/services/StatisticsService';
import { TaskRepository } from '../infrastructure/repositories/TaskRepository';
import { ProjectRepository } from '../infrastructure/repositories/ProjectRepository';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import { TaskStatus, TaskPriority } from '../domain/entities/Task';

jest.mock('../infrastructure/repositories/TaskRepository');
jest.mock('../infrastructure/repositories/ProjectRepository');
jest.mock('../infrastructure/repositories/UserRepository');

describe('StatisticsService', () => {
  let statisticsService: StatisticsService;
  let mockProjectRepository: jest.Mocked<ProjectRepository>;
  let mockTaskRepository: jest.Mocked<TaskRepository>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockProjectRepository = {
      findByOwnerId: jest.fn(),
      findByCollaboratorId: jest.fn(),
    } as any;

    mockTaskRepository = {
      countAllByUserId: jest.fn(),
      countByStatus: jest.fn(),
      countByPriority: jest.fn(),
    } as any;

    mockUserRepository = {} as any;

    statisticsService = new StatisticsService(
      mockProjectRepository,
      mockTaskRepository,
      mockUserRepository
    );
  });

  describe('getUserStatistics', () => {
    it('debe calcular estadísticas correctamente', async () => {
      const userId = 'user-id';

      (mockProjectRepository.findByOwnerId as jest.Mock).mockResolvedValue({
        data: [],
        total: 5,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      (mockProjectRepository.findByCollaboratorId as jest.Mock).mockResolvedValue({
        data: [],
        total: 3,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      (mockTaskRepository.countAllByUserId as jest.Mock).mockResolvedValue(20);
      (mockTaskRepository.countByStatus as jest.Mock)
        .mockResolvedValueOnce(5) // pending
        .mockResolvedValueOnce(8) // in progress
        .mockResolvedValueOnce(7); // completed

      (mockTaskRepository.countByPriority as jest.Mock)
        .mockResolvedValueOnce(10) // low
        .mockResolvedValueOnce(6) // medium
        .mockResolvedValueOnce(4); // high

      const result = await statisticsService.getUserStatistics(userId);

      expect(result.totalProjects).toBe(8);
      expect(result.totalTasks).toBe(20);
      expect(result.tasksByStatus.pendiente).toBe(5);
      expect(result.tasksByStatus['en progreso']).toBe(8);
      expect(result.tasksByStatus.completada).toBe(7);
    });
  });
});

