import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { statisticsApi, UserStatistics } from '@/api/statistics.api';
import { FolderKanban, CheckSquare, TrendingUp, Clock, User, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [statistics, setStatistics] = useState<UserStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const data = await statisticsApi.getUserStatistics();
        setStatistics(data);
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar estadísticas';
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!statistics) {
    return null;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 sm:mt-2 text-sm text-gray-600">
          Resumen de tus proyectos y tareas
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-primary-500 rounded-md p-2 sm:p-3">
              <FolderKanban className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Total Proyectos</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">{statistics.totalProjects}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-500 rounded-md p-2 sm:p-3">
              <CheckSquare className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Total Tareas</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">{statistics.totalTasks}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-500 rounded-md p-2 sm:p-3">
              <User className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Tareas Asignadas</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">{statistics.assignedTasks}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-indigo-500 rounded-md p-2 sm:p-3">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Como Colaborador</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">
                  {statistics.projectsWhereCollaborator}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-500 rounded-md p-2 sm:p-3">
              <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">En Progreso</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">
                  {statistics.tasksByStatus['en progreso']}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-500 rounded-md p-2 sm:p-3">
              <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <div className="ml-3 sm:ml-5 flex-1 min-w-0">
              <dl>
                <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Completadas</dt>
                <dd className="text-base sm:text-lg font-medium text-gray-900">
                  {statistics.tasksByStatus.completada}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Tareas por Estado</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Pendientes</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByStatus.pendiente}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">En Progreso</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByStatus['en progreso']}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Completadas</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByStatus.completada}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Tareas por Prioridad</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Baja</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByPriority.baja}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Media</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByPriority.media}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Alta</span>
              <span className="text-sm font-medium text-gray-900">
                {statistics.tasksByPriority.alta}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <Link
          to="/projects"
          className="btn btn-primary text-center"
        >
          Ver Proyectos
        </Link>
        <Link
          to="/tasks"
          className="btn btn-secondary text-center"
        >
          Ver Tareas
        </Link>
      </div>
    </div>
  );
}

