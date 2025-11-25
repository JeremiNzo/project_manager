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

