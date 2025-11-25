import { ITaskRepository } from '@domain/repositories/ITaskRepository';
import { IProjectRepository } from '@domain/repositories/IProjectRepository';
import { UserStatistics } from '@domain/entities/Statistics';
import { TaskStatus, TaskPriority } from '@domain/entities/Task';

export class StatisticsService {
  constructor(
    private projectRepository: IProjectRepository,
    private taskRepository: ITaskRepository
  ) {}

  async getUserStatistics(userId: string): Promise<UserStatistics> {
    const [ownedProjects, collaboratedProjects] = await Promise.all([
      this.projectRepository.findByOwnerId(userId),
      this.projectRepository.findByCollaboratorId(userId),
    ]);

    const totalProjects = ownedProjects.total + collaboratedProjects.total;

    const [
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      lowPriorityTasks,
      mediumPriorityTasks,
      highPriorityTasks,
      assignedTasks,
    ] = await Promise.all([
      this.taskRepository.countAllByUserId(userId),
      this.taskRepository.countByStatus(userId, TaskStatus.PENDING),
      this.taskRepository.countByStatus(userId, TaskStatus.IN_PROGRESS),
      this.taskRepository.countByStatus(userId, TaskStatus.COMPLETED),
      this.taskRepository.countByPriority(userId, TaskPriority.LOW),
      this.taskRepository.countByPriority(userId, TaskPriority.MEDIUM),
      this.taskRepository.countByPriority(userId, TaskPriority.HIGH),
      this.taskRepository.countAssignedTasks(userId),
    ]);

    return {
      totalProjects,
      totalTasks,
      tasksByStatus: {
        pendiente: pendingTasks,
        'en progreso': inProgressTasks,
        completada: completedTasks,
      },
      tasksByPriority: {
        baja: lowPriorityTasks,
        media: mediumPriorityTasks,
        alta: highPriorityTasks,
      },
      assignedTasks,
      projectsWhereCollaborator: collaboratedProjects.total,
      recentActivity: {
        projectsCreated: ownedProjects.total,
        tasksCompleted: completedTasks,
      },
    };
  }
}

