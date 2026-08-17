import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDueDate } from '@/lib/format';

export function TaskCard({ task, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { type: 'task', task, listId: task.listId },
  });
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `task:${task.id}`,
    data: { type: 'task', taskId: task.id, listId: task.listId },
  });

  function setRefs(node) {
    setNodeRef(node);
    setDropRef(node);
  }

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <button
      type="button"
      ref={setRefs}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onOpen(task.id)}
      className={`bg-card w-full rounded-lg border p-3 text-left shadow-sm ring-1 ring-foreground/5 transition-colors hover:bg-muted/40 ${
        isDragging ? 'opacity-50' : ''
      } ${isOver ? 'ring-ring ring-2' : ''}`}
    >
      <p className="text-sm font-medium">{task.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {task.assignee ? (
          <Badge variant="secondary">{task.assignee.name}</Badge>
        ) : null}
        {task.dueDate ? (
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <Calendar className="size-3" />
            {formatDueDate(task.dueDate)}
          </span>
        ) : null}
      </div>
    </button>
  );
}
