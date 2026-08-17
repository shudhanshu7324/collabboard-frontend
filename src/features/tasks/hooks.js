import { useEffect } from 'react';
import { useTaskStore } from './store';

const EMPTY_TASKS = [];

export function useTasks(boardId) {
  const tasks = useTaskStore((s) =>
    boardId ? s.tasksByBoardId[boardId] ?? EMPTY_TASKS : EMPTY_TASKS,
  );
  const isLoading = useTaskStore((s) => Boolean(boardId && s.isLoadingByBoardId[boardId]));
  const error = useTaskStore((s) => (boardId ? s.errorByBoardId[boardId] ?? null : null));

  useEffect(() => {
    if (boardId) useTaskStore.getState().fetchTasks(boardId);
  }, [boardId]);

  return { data: tasks, tasks, isLoading, error };
}

export function useTask(taskId) {
  const task = useTaskStore((s) => s.currentTask);
  const isLoading = useTaskStore((s) => s.taskLoading);
  const error = useTaskStore((s) => s.taskError);

  useEffect(() => {
    if (taskId) {
      useTaskStore.getState().fetchTask(taskId);
      return;
    }
    if (useTaskStore.getState().currentTask) {
      useTaskStore.getState().clearCurrentTask();
    }
  }, [taskId]);

  const data = task?.id === taskId ? task : null;
  return { data, task: data, isLoading, error };
}
