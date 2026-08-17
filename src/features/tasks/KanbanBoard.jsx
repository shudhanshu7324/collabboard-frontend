import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useBoard } from '@/features/boards/hooks';
import { useBoardStore } from '@/features/boards/store';
import { useCurrentUserRole } from '@/features/workspaces/hooks';
import { joinBoard, leaveBoard } from '@/lib/socket';
import { ListColumn } from './ListColumn';
import { TaskDetailDialog } from './TaskDetailDialog';
import { calculateNewPosition, neighborsForInsert } from './position';
import { useTasks } from './hooks';
import { useTaskStore } from './store';

export function KanbanBoard() {
  const { workspaceId, boardId } = useParams();
  const { board, isLoading, error } = useBoard(boardId);
  const { tasks, isLoading: tasksLoading, error: tasksError } = useTasks(boardId);
  const role = useCurrentUserRole(workspaceId);
  const canDelete = role === 'owner' || role === 'admin';
  const moveTask = useTaskStore((s) => s.moveTask);
  const createList = useBoardStore((s) => s.createList);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [listName, setListName] = useState('');
  const [creatingList, setCreatingList] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  useEffect(() => {
    if (!boardId) return undefined;
    joinBoard(boardId);
    return () => leaveBoard(boardId);
  }, [boardId]);

  const tasksByList = useMemo(() => {
    const grouped = {};
    for (const task of tasks) {
      if (!grouped[task.listId]) grouped[task.listId] = [];
      grouped[task.listId].push(task);
    }
    return grouped;
  }, [tasks]);

  async function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;

    const overData = over.data.current || {};
    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const targetListId = overData.listId;
    if (!targetListId) return;

    const insertBeforeId = overData.type === 'task' && overData.taskId !== active.id
      ? overData.taskId
      : null;

    const targetTasks = (tasksByList[targetListId] ?? [])
      .filter((t) => t.id !== active.id)
      .sort((a, b) => a.position - b.position);

    const { prevPosition, nextPosition } = neighborsForInsert(targetTasks, insertBeforeId);
    const nextPos = calculateNewPosition(prevPosition, nextPosition);
    if (activeTask.listId === targetListId && activeTask.position === nextPos) return;

    try {
      await moveTask(boardId, active.id, targetListId, prevPosition, nextPosition);
    } catch (err) {
      toast.error(err.message || 'Could not move task');
    }
  }

  async function handleCreateList(event) {
    event.preventDefault();
    if (!listName.trim()) return;
    setCreatingList(true);
    try {
      await createList(boardId, { name: listName.trim() });
      setListName('');
    } catch (err) {
      toast.error(err.message || 'Could not create list');
    } finally {
      setCreatingList(false);
    }
  }

  if (isLoading || (tasksLoading && tasks.length === 0)) {
    return (
      <div className="flex gap-4 p-6">
        <Skeleton className="h-[70vh] w-72" />
        <Skeleton className="h-[70vh] w-72" />
        <Skeleton className="h-[70vh] w-72" />
      </div>
    );
  }

  if (error || tasksError) {
    return <p className="text-destructive p-6 text-sm">{error || tasksError}</p>;
  }

  if (!board) {
    return <p className="text-muted-foreground p-6 text-sm">Board not found.</p>;
  }

  const lists = [...(board.lists ?? [])].sort((a, b) => a.position - b.position);

  return (
    <div className="flex h-[calc(100svh-3.5rem)] flex-col">
      <div className="flex items-center justify-between gap-3 border-b px-6 py-3">
        <h1 className="truncate text-lg font-semibold">{board.name}</h1>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 gap-4 overflow-x-auto p-6">
          {lists.length === 0 ? (
            <EmptyState
              title="No lists yet"
              description="Add a list to start placing tasks on this board."
            />
          ) : (
            lists.map((list) => (
              <ListColumn
                key={list.id}
                boardId={boardId}
                list={list}
                tasks={tasksByList[list.id] ?? []}
                canDelete={canDelete}
                onOpenTask={setSelectedTaskId}
              />
            ))
          )}
          <form
            onSubmit={handleCreateList}
            className="bg-muted/20 h-fit w-72 shrink-0 space-y-2 rounded-xl border border-dashed p-3"
          >
            <Input
              placeholder="New list name"
              value={listName}
              onChange={(e) => setListName(e.target.value)}
            />
            <Button type="submit" size="sm" disabled={creatingList || !listName.trim()}>
              {creatingList ? 'Adding…' : 'Add list'}
            </Button>
          </form>
        </div>
      </DndContext>
      <TaskDetailDialog
        boardId={boardId}
        workspaceId={workspaceId}
        taskId={selectedTaskId}
        onOpenChange={(next) => {
          if (!next) setSelectedTaskId(null);
        }}
      />
    </div>
  );
}
