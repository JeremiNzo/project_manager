import { useEffect, useState } from 'react';
import { tasksApi, Task, TaskFilters, TaskStatus, TaskPriority, CreateTaskDTO, UpdateTaskDTO } from '@/api/tasks.api';
import { projectsApi, Project, Collaborator } from '@/api/projects.api';
import { Plus, Filter, ArrowUpDown, X, User, LayoutGrid, List, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { KanbanColumn } from '@/components/KanbanColumn';
import { ConfirmModal } from '@/components/ConfirmModal';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [allCollaborators, setAllCollaborators] = useState<Collaborator[]>([]);
  const [projectCollaborators, setProjectCollaborators] = useState<Collaborator[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; taskId: string | null }>({
    isOpen: false,
    taskId: null,
  });
  const [newTask, setNewTask] = useState<CreateTaskDTO>({
    title: '',
    description: '',
    projectId: '',
    status: TaskStatus.PENDING,
    priority: TaskPriority.MEDIUM,
    assignedToId: null,
  });

  useEffect(() => {
    fetchTasks();
    fetchProjects();
    fetchAllCollaborators();
  }, [filters]);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const response = await tasksApi.getAll(filters);
      setTasks(response.data);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al cargar tareas';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await projectsApi.getAll();
      setProjects(response.data);
    } catch (error: any) {
      // Silently fail
    }
  };

  const fetchAllCollaborators = async () => {
    try {
      // Obtener colaboradores de todos los proyectos
      const collaboratorsMap = new Map<string, Collaborator>();
      
      for (const project of projects) {
        try {
          const response = await projectsApi.getCollaborators(project.id, true);
          const collabs = response.collaborators as Collaborator[];
          collabs.forEach((collab) => {
            if (!collaboratorsMap.has(collab.id)) {
              collaboratorsMap.set(collab.id, collab);
            }
          });
        } catch (error) {
          // Silently fail
        }
      }
      
      setAllCollaborators(Array.from(collaboratorsMap.values()));
    } catch (error) {
      // Silently fail
    }
  };

  const getCollaboratorsForProject = async (projectId: string): Promise<Collaborator[]> => {
    try {
      const response = await projectsApi.getCollaborators(projectId, true);
      return response.collaborators as Collaborator[];
    } catch (error) {
      return [];
    }
  };

  useEffect(() => {
    if (projects.length > 0) {
      fetchAllCollaborators();
    }
  }, [projects]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await tasksApi.create(newTask);
      toast.success('Tarea creada exitosamente');
      setShowTaskModal(false);
      setNewTask({
        title: '',
        description: '',
        projectId: '',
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
        projectId: '',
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

  const handleEditTask = async (task: Task) => {
    setEditingTask(task);
    setNewTask({
      title: task.title,
      description: task.description || '',
      projectId: task.projectId,
      status: task.status,
      priority: task.priority,
      assignedToId: task.assignedToId,
    });
    // Obtener colaboradores del proyecto de la tarea
    const collabs = await getCollaboratorsForProject(task.projectId);
    setProjectCollaborators(collabs);
    setShowTaskModal(true);
  };

  const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
    try {
      await tasksApi.update(taskId, { status });
      toast.success('Estado actualizado');
      fetchTasks();
    } catch (error: any) {
      toast.error('Error al actualizar tarea');
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Determinar el nuevo estado
    // Si over.id es un TaskStatus válido (columna), usarlo directamente
    // Si no, buscar la tarea y usar su estado (arrastrar sobre otra tarea)
    let newStatus: TaskStatus | null = null;
    
    const validStatuses = Object.values(TaskStatus);
    if (validStatuses.includes(over.id as TaskStatus)) {
      // Se arrastró sobre una columna
      newStatus = over.id as TaskStatus;
    } else {
      // Se arrastró sobre otra tarea, obtener el estado de esa tarea
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) {
        newStatus = overTask.status;
      }
    }

    // Si no se pudo determinar el nuevo estado o es el mismo, no hacer nada
    if (!newStatus || task.status === newStatus) return;

    // Actualizar estado optimísticamente
    setTasks((prevTasks) =>
      prevTasks.map((t) => (t.id === taskId ? { ...t, status: newStatus! } : t))
    );

    // Actualizar en el backend
    try {
      // Asegurarse de que el status sea uno de los valores válidos
      const validStatus = Object.values(TaskStatus).includes(newStatus) ? newStatus : task.status;
      await tasksApi.update(taskId, { status: validStatus });
      toast.success('Estado actualizado');
    } catch (error: any) {
      // Revertir en caso de error
      fetchTasks();
      const errorDetails = error.response?.data?.details;
      const errorMessage = errorDetails?.[0]?.msg || error.response?.data?.error || 'Error al actualizar estado';
      console.error('Error al actualizar tarea:', error.response?.data);
      toast.error(errorMessage);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        delay: 100, // Esperar 200ms antes de activar el drag (mantener presionado)
        tolerance: 5, // Permitir 5px de movimiento antes de cancelar
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((task) => task.status === status);
  };

  const handleDeleteClick = (taskId: string) => {
    setConfirmDelete({ isOpen: true, taskId });
  };

  const handleDelete = async () => {
    if (!confirmDelete.taskId) return;
    try {
      await tasksApi.delete(confirmDelete.taskId);
      toast.success('Tarea eliminada');
      fetchTasks();
      setConfirmDelete({ isOpen: false, taskId: null });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al eliminar tarea';
      toast.error(errorMessage);
    }
  };

  const handleAssignTask = async (taskId: string, userId: string | null) => {
    try {
      await tasksApi.update(taskId, { assignedToId: userId });
      toast.success('Tarea asignada');
      fetchTasks();
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Error al asignar tarea';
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
    }
  };

  const getAssignedUser = (task: Task) => {
    if (!task.assignedToId) return null;
    return allCollaborators.find((c) => c.id === task.assignedToId) || null;
  };

  const getProjectName = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.name || 'Proyecto desconocido';
  };

  const handleSort = (field: 'createdAt' | 'updatedAt' | 'priority' | 'dueDate') => {
    const currentOrder = filters.sortField === field && filters.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setFilters({
      ...filters,
      sortField: field,
      sortOrder: currentOrder,
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Tareas</h1>
          <p className="mt-1 sm:mt-2 text-sm text-gray-600">Gestiona todas tus tareas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditingTask(null);
              setNewTask({
                title: '',
                description: '',
                projectId: projects[0]?.id || '',
                status: TaskStatus.PENDING,
                priority: TaskPriority.MEDIUM,
                assignedToId: null,
              });
              setShowTaskModal(true);
            }}
            className="btn btn-primary inline-flex items-center justify-center sm:justify-start"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nueva Tarea
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn btn-secondary inline-flex items-center justify-center sm:justify-start"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </button>
          <div className="flex border rounded-md overflow-hidden">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-2 inline-flex items-center ${
                viewMode === 'kanban'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              title="Vista Kanban"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 inline-flex items-center ${
                viewMode === 'list'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
              title="Vista Lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="card">
          <h3 className="font-semibold mb-4">Filtros y Ordenamiento</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select
                value={filters.status || ''}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value as TaskStatus || undefined })
                }
                className="input"
              >
                <option value="">Todos</option>
                {Object.values(TaskStatus).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
              <select
                value={filters.priority || ''}
                onChange={(e) =>
                  setFilters({ ...filters, priority: e.target.value as TaskPriority || undefined })
                }
                className="input"
              >
                <option value="">Todas</option>
                {Object.values(TaskPriority).map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proyecto</label>
              <select
                value={filters.projectId || ''}
                onChange={(e) =>
                  setFilters({ ...filters, projectId: e.target.value || undefined })
                }
                className="input"
              >
                <option value="">Todos</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Asignado a</label>
              <select
                value={filters.assignedToId || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'unassigned') {
                    // Enviar un valor especial que el backend pueda interpretar
                    setFilters({ ...filters, assignedToId: 'null' as any });
                  } else {
                    setFilters({ ...filters, assignedToId: value || undefined });
                  }
                }}
                className="input"
              >
                <option value="">Todos</option>
                <option value="unassigned">Sin asignar</option>
                {allCollaborators.map((collab) => (
                  <option key={collab.id} value={collab.id}>
                    {collab.firstName} {collab.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
              <input
                type="text"
                value={filters.search || ''}
                onChange={(e) => setFilters({ ...filters, search: e.target.value || undefined })}
                placeholder="Buscar..."
                className="input"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Ordenar por</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSort('priority')}
                className={`btn btn-sm ${
                  filters.sortField === 'priority' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                <ArrowUpDown className="w-4 h-4 mr-1" />
                Prioridad {filters.sortField === 'priority' && (filters.sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSort('createdAt')}
                className={`btn btn-sm ${
                  filters.sortField === 'createdAt' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                <ArrowUpDown className="w-4 h-4 mr-1" />
                Fecha Creación {filters.sortField === 'createdAt' && (filters.sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSort('updatedAt')}
                className={`btn btn-sm ${
                  filters.sortField === 'updatedAt' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                <ArrowUpDown className="w-4 h-4 mr-1" />
                Última Actualización {filters.sortField === 'updatedAt' && (filters.sortOrder === 'ASC' ? '↑' : '↓')}
              </button>
            </div>
          </div>
          <button
            onClick={() => setFilters({})}
            className="mt-4 text-sm text-primary-600 hover:text-primary-700"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingTask ? 'Editar Tarea' : 'Crear Tarea'}</h2>
              <button
                onClick={() => {
                  setShowTaskModal(false);
                  setEditingTask(null);
                  setNewTask({
                    title: '',
                    description: '',
                    projectId: '',
                    status: TaskStatus.PENDING,
                    priority: TaskPriority.MEDIUM,
                    assignedToId: null,
                  });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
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
                    Proyecto *
                  </label>
                  <select
                    value={newTask.projectId}
                    onChange={async (e) => {
                      const projectId = e.target.value;
                      setNewTask({ ...newTask, projectId, assignedToId: null });
                      if (projectId && !editingTask) {
                        const collabs = await getCollaboratorsForProject(projectId);
                        setProjectCollaborators(collabs);
                      }
                    }}
                    className="input"
                    required
                    disabled={!!editingTask}
                  >
                    <option value="">Seleccionar proyecto</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Asignar a
                  </label>
                  <select
                    value={newTask.assignedToId || ''}
                    onChange={(e) =>
                      setNewTask({ ...newTask, assignedToId: e.target.value || null })
                    }
                    className="input"
                  >
                    <option value="">Sin asignar</option>
                    {(editingTask ? allCollaborators : projectCollaborators).map((collab) => (
                      <option key={collab.id} value={collab.id}>
                        {collab.firstName} {collab.lastName} ({collab.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-between">
                {editingTask && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowTaskModal(false);
                      setEditingTask(null);
                      handleDeleteClick(editingTask.id);
                    }}
                    className="btn btn-danger"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Eliminar
                  </button>
                )}
                <div className="flex gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTaskModal(false);
                      setEditingTask(null);
                      setNewTask({
                        title: '',
                        description: '',
                        projectId: '',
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
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500">No hay tareas disponibles</p>
        </div>
      ) : viewMode === 'kanban' ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.values(TaskStatus).map((status) => {
              const statusTasks = getTasksByStatus(status);
              return (
                <KanbanColumn
                  key={status}
                  status={status}
                  tasks={statusTasks}
                  assignedUsers={allCollaborators}
                  getAssignedUser={getAssignedUser}
                  onEdit={handleEditTask}
                  onAssign={handleAssignTask}
                  getProjectName={getProjectName}
                  getPriorityColor={getPriorityColor}
                />
              );
            })}
          </div>
          <DragOverlay>
            {activeTask ? (
              <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-64">
                <h3 className="font-semibold text-gray-900 text-sm">{activeTask.title}</h3>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => {
            const assignedUser = getAssignedUser(task);
            return (
              <div key={task.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{task.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{getProjectName(task.projectId)}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditTask(task)}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                      title="Editar"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDeleteClick(task.id)}
                      className="text-red-600 hover:text-red-700"
                      title="Eliminar"
                    >
                      ×
                    </button>
                  </div>
                </div>
                {task.description && (
                  <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                )}
                <div className="flex gap-2 mb-3 flex-wrap">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
                {assignedUser && (
                  <div className="mb-3 flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-500" />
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
                    className="input input-sm text-xs"
                  >
                    <option value="">Sin asignar</option>
                    {allCollaborators.map((collab) => (
                      <option key={collab.id} value={collab.id}>
                        {collab.firstName} {collab.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.values(TaskStatus).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleUpdateStatus(task.id, status)}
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

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        title="Eliminar Tarea"
        message="¿Estás seguro de eliminar esta tarea? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete({ isOpen: false, taskId: null })}
      />
    </div>
  );
}
