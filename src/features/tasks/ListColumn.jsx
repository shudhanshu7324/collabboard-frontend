import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDroppable } from '@dnd-kit/core';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useBoardStore } from '@/features/boards/store';
import { useTaskStore } from './store';
import { createTaskSchema } from './schema';
import { TaskCard } from './TaskCard';

export function ListColumn({ boardId, list, tasks, canDelete, onOpenTask }) {
  const [adding, setAdding] = useState(false);
  const createTask = useTaskStore((s) => s.createTask);
  const deleteList = useBoardStore((s) => s.deleteList);
  const { setNodeRef, isOver } = useDroppable({
    id: `list:${list.id}`,
    data: { type: 'list', listId: list.id },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: '' },
  });

  async function onSubmit(values) {
    try {
      await createTask(boardId, list.id, { title: values.title });
      reset();
      setAdding(false);
    } catch (err) {
      toast.error(err.message || 'Could not create task');
    }
  }

  async function handleDeleteList() {
    if (!window.confirm(`Delete list “${list.name}”?`)) return;
    try {
      await deleteList(boardId, list.id);
      toast.success('List deleted');
    } catch (err) {
      toast.error(err.message || 'Could not delete list');
    }
  }

  const sorted = [...tasks].sort((a, b) => a.position - b.position);

  return (
    <section
      ref={setNodeRef}
      className={`bg-muted/40 flex h-full w-72 shrink-0 flex-col rounded-xl border p-3 ${
        isOver ? 'ring-ring ring-2' : ''
      }`}
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 className="truncate text-sm font-semibold">{list.name}</h2>
        <span className="text-muted-foreground text-xs">{sorted.length}</span>
        {canDelete ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleDeleteList}
            aria-label="Delete list"
          >
            <Trash2 />
          </Button>
        ) : null}
      </header>
      <div className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto">
        {sorted.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpenTask} />
        ))}
      </div>
      {adding ? (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-2">
          <Input placeholder="Task title" autoFocus {...register('title')} />
          {errors.title ? (
            <p className="text-destructive text-xs">{errors.title.message}</p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              Add
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setAdding(false);
                reset();
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 justify-start"
          onClick={() => setAdding(true)}
        >
          <Plus className="size-4" />
          Add task
        </Button>
      )}
    </section>
  );
}
