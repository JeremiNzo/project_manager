import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskPriority } from '@/api/tasks.api';
import { Collaborator } from '@/api/projects.api';
import { User } from 'lucide-react';

interface KanbanTaskCardProps {
  task: Task;
  assignedUser: Collaborator | null;
  onEdit: (task: Task) => void;
  onAssign: (taskId: string, userId: string | null) => void;
  allCollaborators: Collaborator[];
  getProjectName: (projectId: string) => string;
  getPriorityColor: (priority: TaskPriority) => string;
}

export function KanbanTaskCard({
  task,
  assignedUser,
  onEdit,
  onAssign,
  allCollaborators,
  getProjectName,
  getPriorityColor,
}: KanbanTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const [wasDragged, setWasDragged] = useState(false);

  const handleCardClick = () => {
    // Solo abrir modal si no se arrastró
    if (!wasDragged && !isDragging) {
      onEdit(task);
    }
    // Reset después de un pequeño delay para permitir que el estado se actualice
    setTimeout(() => setWasDragged(false), 100);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 cursor-pointer hover:shadow-md transition-shadow"
      onClick={handleCardClick}
      onDragStart={() => setWasDragged(true)}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-sm mb-1">{task.title}</h3>
          <p className="text-xs text-gray-500">{getProjectName(task.projectId)}</p>
        </div>
      </div>
      {task.description && (
        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
      )}
      <div className="flex gap-1 mb-2 flex-wrap">
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
      </div>
      {assignedUser && (
        <div className="flex items-center gap-1 text-xs mb-2">
          <User className="w-3 h-3 text-gray-500" />
          <span className="text-gray-600 truncate">
            {assignedUser.firstName} {assignedUser.lastName}
          </span>
        </div>
      )}
      <select
        value={task.assignedToId || ''}
        onChange={(e) => {
          e.stopPropagation();
          onAssign(task.id, e.target.value || null);
        }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full text-xs px-2 py-1 border border-gray-300 rounded bg-white"
      >
        <option value="">Sin asignar</option>
        {allCollaborators.map((collab) => (
          <option key={collab.id} value={collab.id}>
            {collab.firstName} {collab.lastName}
          </option>
        ))}
      </select>
    </div>
  );
}

