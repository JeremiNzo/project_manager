import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectsApi, Project, Collaborator } from '@/api/projects.api';
import { tasksApi, Task, CreateTaskDTO, UpdateTaskDTO, TaskStatus, TaskPriority } from '@/api/tasks.api';
import { usersApi, User } from '@/api/users.api';
import { Plus, ArrowLeft, Users, X, Search, Edit, Trash2, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/auth.store';
import { ConfirmModal } from '@/components/ConfirmModal';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [availableUsers, setAvailableUsers] = useState<Collaborator[]>([]);
  const [projectOwner, setProjectOwner] = useState<User | null>(null);
  const [assignableUsers, setAssignableUsers] = useState<(Collaborator | User)[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState<{ isOpen: boolean; taskId: string | null }>({
    isOpen: false,
    taskId: null,
  });
  const [confirmRemoveCollaborator, setConfirmRemoveCollaborator] = useState<{ isOpen: boolean; userId: string | null }>({
    isOpen: false,
    userId: null,
  });
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showCollaboratorModal, setShowCollaboratorModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState<CreateTaskDTO>({
    title: '',
    description: '',
    projectId: id || '',
    status: TaskStatus.PENDING,
    priority: TaskPriority.MEDIUM,
    assignedToId: null,
  });

  useEffect(() => {
    if (id) {
      fetchProject();
      fetchTasks();
      fetchCollaborators();
    }
  }, [id]);

  useEffect(() => {
    if (project && collaborators.length >= 0) {
      buildAssignableUsers();
    }
  }, [project, collaborators]);

  const fetchProject = async () => {
    if (!id) return;
    try {
      const data = await projectsApi.getById(id);
      setProject(data);
      // Si el usuario actual es el owner, usar su información
      if (data.ownerId && user && data.ownerId === user.id) {
        setProjectOwner({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          createdAt: '',
          updatedAt: '',
        });
      } else if (data.ownerId) {
        // Intentar obtener información del owner (solo si es admin)
        try {
          const owner = await usersApi.getById(data.ownerId);
          setProjectOwner(owner);
        } catch (error) {
          // Silenciar error si no es admin - no podemos obtener info del owner
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar proyecto';
      toast.error(errorMessage);
    }
  };

  const buildAssignableUsers = () => {
    if (!project) return;
    const users: (Collaborator | User)[] = [];
    
    // Agregar owner si existe
    if (projectOwner) {
      users.push({
        id: projectOwner.id,
        email: projectOwner.email,
        firstName: projectOwner.firstName,
        lastName: projectOwner.lastName,
      });
    } else if (project.ownerId && user && project.ownerId === user.id) {
      // Si no tenemos projectOwner pero el usuario actual es el owner, usarlo
      users.push({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
    }
    
    // Agregar colaboradores
    collaborators.forEach(collab => {
      // Evitar duplicados si el owner también es colaborador
      if (!users.find(u => u.id === collab.id)) {
        users.push(collab);
      }
    });
    
    setAssignableUsers(users);
  };

  const fetchTasks = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const response = await tasksApi.getByProject(id);
      setTasks(response.data);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar tareas';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCollaborators = async () => {
    if (!id) return;
    try {
      const response = await projectsApi.getCollaborators(id, true);
      const collabs = response.collaborators as Collaborator[];
      setCollaborators(collabs);
    } catch (error: any) {
      // Silenciar error si no es dueño del proyecto
      if (error.response?.status !== 403) {
        const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar colaboradores';
        toast.error(errorMessage);
      }
    }
  };

  const fetchAvailableUsers = async () => {
    if (!id) return;
    try {
      const response = await projectsApi.getAvailableCollaborators(id);
      setAvailableUsers(response.users);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar usuarios disponibles';
      toast.error(errorMessage);
    }
  };

  const handleAddCollaborator = async (userId: string) => {
    if (!id) return;
    try {
      await projectsApi.addCollaboratorById(id, userId);
      toast.success('Colaborador agregado exitosamente');
      fetchCollaborators();
      fetchAvailableUsers();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al agregar colaborador';
      toast.error(errorMessage);
    }
  };

  const handleRemoveCollaboratorClick = (userId: string) => {
    setConfirmRemoveCollaborator({ isOpen: true, userId });
  };

  const handleRemoveCollaborator = async () => {
    if (!id || !confirmRemoveCollaborator.userId) return;
    try {
      await projectsApi.removeCollaborator(id, confirmRemoveCollaborator.userId);
      toast.success('Colaborador removido exitosamente');
      fetchCollaborators();
      fetchAvailableUsers();
      setConfirmRemoveCollaborator({ isOpen: false, userId: null });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al remover colaborador';
      toast.error(errorMessage);
    }
  };

  const isOwner = project?.ownerId === user?.id;

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await tasksApi.create({ ...newTask, projectId: id });
      toast.success('Tarea creada exitosamente');
      setShowTaskModal(false);
      setEditingTask(null);
      setNewTask({
        title: '',
        description: '',
        projectId: id,
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        assignedToId: null,
      });
      fetchTasks();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al crear tarea';
      toast.error(errorMessage);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    try {
      const updateData: UpdateTaskDTO = {
        title: newTask.title,
        description: newTask.description,
        status: newTask.status,
        priority: newTask.priority,
        assignedToId: newTask.assignedToId,
      };
      await tasksApi.update(editingTask.id, updateData);
      toast.success('Tarea actualizada exitosamente');
      setShowTaskModal(false);
      setEditingTask(null);
      setNewTask({
        title: '',
        description: '',
        projectId: id || '',
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        assignedToId: null,
      });
      fetchTasks();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al actualizar tarea';
      toast.error(errorMessage);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setNewTask({
      title: task.title,
      description: task.description || '',
      projectId: task.projectId,
      status: task.status,
      priority: task.priority,
      assignedToId: task.assignedToId,
    });
    setShowTaskModal(true);
  };

  const handleDeleteTaskClick = (taskId: string) => {
    setConfirmDeleteTask({ isOpen: true, taskId });
  };

  const handleDeleteTask = async () => {
    if (!confirmDeleteTask.taskId) return;
    try {
      await tasksApi.delete(confirmDeleteTask.taskId);
      toast.success('Tarea eliminada exitosamente');
      fetchTasks();
      setConfirmDeleteTask({ isOpen: false, taskId: null });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al eliminar tarea';
      toast.error(errorMessage);
    }
  };

  const handleAssignTask = async (taskId: string, userId: string | null) => {
    try {
      await tasksApi.update(taskId, { assignedToId: userId });
      toast.success('Asignación actualizada');
      fetchTasks();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al actualizar asignación';
      toast.error(errorMessage);
    }
  };

  const getAssignedUser = (task: Task) => {
    if (!task.assignedToId) return null;
    return assignableUsers.find(u => u.id === task.assignedToId) || null;
  };

  const handleUpdateTaskStatus = async (taskId: string, status: TaskStatus) => {
    try {
      await tasksApi.update(taskId, { status });
      toast.success('Estado actualizado');
      fetchTasks();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al actualizar tarea';
      toast.error(errorMessage);
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case TaskStatus.IN_PROGRESS:
        return 'bg-blue-100 text-blue-800';
      case TaskStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.LOW:
        return 'bg-gray-100 text-gray-800';
      case TaskPriority.MEDIUM:
        return 'bg-yellow-100 text-yellow-800';
      case TaskPriority.HIGH:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading && !project) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <Link to="/projects" className="inline-flex items-center text-primary-600 hover:text-primary-700 text-sm sm:text-base">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Volver a Proyectos
      </Link>

      {project && (
        <>
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{project.name}</h1>
                {project.description && (
                  <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">{project.description}</p>
                )}
              </div>
              {isOwner && (
                <button
                  onClick={() => {
                    setShowCollaboratorModal(true);
                    fetchAvailableUsers();
                  }}
                  className="btn btn-secondary inline-flex items-center justify-center sm:justify-start"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Gestionar Colaboradores
                </button>
              )}
            </div>

            {collaborators.length > 0 && (
              <div className="mt-4 card">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Colaboradores ({collaborators.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {collaborators.map((collab) => (
                    <div
                      key={collab.id}
                      className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-full text-sm"
                    >
                      <span className="text-gray-700">
                        {collab.firstName} {collab.lastName}
                      </span>
                      <span className="text-gray-500">({collab.email})</span>
                      {isOwner && (
                        <button
                          onClick={() => handleRemoveCollaboratorClick(collab.id)}
                          className="ml-1 text-red-600 hover:text-red-700"
                          title="Remover colaborador"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h2 className="text-xl font-semibold">Tareas</h2>
            <button
              onClick={() => setShowTaskModal(true)}
              className="btn btn-primary inline-flex items-center justify-center sm:justify-start"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nueva Tarea
            </button>
          </div>

          {showTaskModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">{editingTask ? 'Editar Tarea' : 'Crear Tarea'}</h2>
                <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Título *
                    </label>
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descripción
                    </label>
                    <textarea
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      className="input"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Estado
                      </label>
                      <select
                        value={newTask.status}
                        onChange={(e) => setNewTask({ ...newTask, status: e.target.value as TaskStatus })}
                        className="input"
                      >
                        {Object.values(TaskStatus).map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Prioridad
                      </label>
                      <select
                        value={newTask.priority}
                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}
                        className="input"
                      >
                        {Object.values(TaskPriority).map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Asignar a
                    </label>
                    <select
                      value={newTask.assignedToId || ''}
                      onChange={(e) => setNewTask({ ...newTask, assignedToId: e.target.value || null })}
                      className="input"
                    >
                      <option value="">Sin asignar</option>
                      {assignableUsers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.firstName} {user.lastName} {user.id === project?.ownerId ? '(Owner)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTaskModal(false);
                        setEditingTask(null);
                        setNewTask({
                          title: '',
                          description: '',
                          projectId: id || '',
                          status: TaskStatus.PENDING,
                          priority: TaskPriority.MEDIUM,
                          assignedToId: null,
                        });
                      }}
                      className="btn btn-secondary"
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingTask ? 'Actualizar' : 'Crear'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showCollaboratorModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Gestionar Colaboradores</h2>
                  <button
                    onClick={() => {
                      setShowCollaboratorModal(false);
                      setSearchTerm('');
                    }}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="input pl-10"
                      placeholder="Buscar usuarios por nombre o email..."
                    />
                  </div>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {availableUsers.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>No hay usuarios disponibles para agregar</p>
                      <p className="text-sm mt-2">Todos los usuarios ya son colaboradores o eres el único usuario</p>
                    </div>
                  ) : (
                    availableUsers
                      .filter((user) => {
                        const search = searchTerm.toLowerCase();
                        return (
                          user.firstName.toLowerCase().includes(search) ||
                          user.lastName.toLowerCase().includes(search) ||
                          user.email.toLowerCase().includes(search)
                        );
                      })
                      .map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div>
                            <p className="font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                          <button
                            onClick={() => handleAddCollaborator(user.id)}
                            className="btn btn-primary btn-sm"
                          >
                            Agregar
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tasks.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500">No hay tareas en este proyecto</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tasks.map((task) => {
                const assignedUser = getAssignedUser(task);
                return (
                  <div key={task.id} className="card">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{task.title}</h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditTask(task)}
                          className="text-primary-600 hover:text-primary-700 p-1 rounded-full hover:bg-primary-100"
                          title="Editar tarea"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTaskClick(task.id)}
                          className="text-red-600 hover:text-red-700 p-1 rounded-full hover:bg-red-100"
                          title="Eliminar tarea"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                    )}
                    <div className="flex gap-2 mb-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    {assignedUser && (
                      <div className="mb-3 flex items-center gap-2 text-sm">
                        <UserIcon className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">
                          {assignedUser.firstName} {assignedUser.lastName}
                        </span>
                      </div>
                    )}
                    <div className="mb-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Asignar a:
                      </label>
                      <select
                        value={task.assignedToId || ''}
                        onChange={(e) => handleAssignTask(task.id, e.target.value || null)}
                        className="input input-sm text-xs w-full"
                      >
                        <option value="">Sin asignar</option>
                        {assignableUsers.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.firstName} {user.lastName} {user.id === project?.ownerId ? '(Owner)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Object.values(TaskStatus).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleUpdateTaskStatus(task.id, status)}
                          className={`text-xs px-2 py-1 rounded ${
                            task.status === status
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={confirmDeleteTask.isOpen}
        title="Eliminar Tarea"
        message="¿Estás seguro de eliminar esta tarea? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleDeleteTask}
        onCancel={() => setConfirmDeleteTask({ isOpen: false, taskId: null })}
      />

      <ConfirmModal
        isOpen={confirmRemoveCollaborator.isOpen}
        title="Remover Colaborador"
        message="¿Estás seguro de remover este colaborador del proyecto?"
        confirmText="Remover"
        cancelText="Cancelar"
        variant="warning"
        onConfirm={handleRemoveCollaborator}
        onCancel={() => setConfirmRemoveCollaborator({ isOpen: false, userId: null })}
      />
    </div>
  );
}

