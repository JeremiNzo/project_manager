import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus, TaskPriority } from '@/api/tasks.api';
import { Collaborator } from '@/api/projects.api';
import { KanbanTaskCard } from './KanbanTaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  assignedUsers: Collaborator[];
  getAssignedUser: (task: Task) => Collaborator | null;
  onEdit: (task: Task) => void;
  onAssign: (taskId: string, userId: string | null) => void;
  getProjectName: (projectId: string) => string;
  getPriorityColor: (priority: TaskPriority) => string;
}

export function KanbanColumn({
  status,
  tasks,
  assignedUsers,
  getAssignedUser,
  onEdit,
  onAssign,
  getProjectName,
  getPriorityColor,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PENDING:
        return 'Pendiente';
      case TaskStatus.IN_PROGRESS:
        return 'En Progreso';
      case TaskStatus.COMPLETED:
        return 'Completada';
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 bg-gray-50 rounded-lg p-4 min-h-[500px] ${
        isOver ? 'bg-gray-100 ring-2 ring-primary-500' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">{getStatusLabel(status)}</h3>
        <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {tasks.map((task) => (
            <KanbanTaskCard
              key={task.id}
              task={task}
              assignedUser={getAssignedUser(task)}
              onEdit={onEdit}
              onAssign={onAssign}
              allCollaborators={assignedUsers}
              getProjectName={getProjectName}
              getPriorityColor={getPriorityColor}
            />
          ))}
          {tasks.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">
              No hay tareas
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

