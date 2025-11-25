import apiClient from './client';

export interface UserStatistics {
  totalProjects: number;
  totalTasks: number;
  tasksByStatus: {
    pendiente: number;
    'en progreso': number;
    completada: number;
  };
  tasksByPriority: {
    baja: number;
    media: number;
    alta: number;
  };
  assignedTasks: number;
  projectsWhereCollaborator: number;
  recentActivity: {
    projectsCreated: number;
    tasksCompleted: number;
  };
}

export const statisticsApi = {
  getUserStatistics: async (): Promise<UserStatistics> => {
    const response = await apiClient.get<UserStatistics>('/statistics');
    return response.data;
  },
};

