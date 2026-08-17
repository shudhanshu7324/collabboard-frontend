import { create } from 'zustand';
import { api } from '@/lib/api';
import { calculateNewPosition } from './position';

export const useTaskStore = create((set, get) => ({
  tasksByBoardId: {},
  isLoadingByBoardId: {},
  errorByBoardId: {},
  currentTask: null,
  taskLoading: false,
  taskError: null,

  fetchTasks: async (boardId) => {
    const existing = get().tasksByBoardId[boardId];
    if (!existing) {
      set((s) => ({
        isLoadingByBoardId: { ...s.isLoadingByBoardId, [boardId]: true },
        errorByBoardId: { ...s.errorByBoardId, [boardId]: null },
      }));
    }
    try {
      const tasks = await api.get(`/api/boards/${boardId}/tasks`);
      set((s) => ({
        tasksByBoardId: { ...s.tasksByBoardId, [boardId]: tasks },
        isLoadingByBoardId: { ...s.isLoadingByBoardId, [boardId]: false },
        errorByBoardId: { ...s.errorByBoardId, [boardId]: null },
      }));
      return tasks;
    } catch (err) {
      set((s) => ({
        isLoadingByBoardId: { ...s.isLoadingByBoardId, [boardId]: false },
        errorByBoardId: { ...s.errorByBoardId, [boardId]: err.message },
      }));
      throw err;
    }
  },

  fetchTask: async (taskId) => {
    set({ taskLoading: true, taskError: null });
    try {
      const task = await api.get(`/api/tasks/${taskId}`);
      set({ currentTask: task, taskLoading: false });
      return task;
    } catch (err) {
      set({ taskLoading: false, taskError: err.message });
      throw err;
    }
  },

  clearCurrentTask: () => set({ currentTask: null, taskError: null }),

  createTask: async (boardId, listId, data) => {
    const payload = {
      title: data.title,
      ...(data.description ? { description: data.description } : {}),
      ...(data.assigneeId ? { assigneeId: data.assigneeId } : {}),
      ...(data.dueDate ? { dueDate: data.dueDate } : {}),
    };
    const task = await api.post(`/api/lists/${listId}/tasks`, payload);
    await get().fetchTasks(boardId);
    return task;
  },

  updateTask: async (boardId, taskId, data) => {
    const payload = {
      title: data.title,
      description: data.description ?? '',
      assigneeId: data.assigneeId || null,
      dueDate: data.dueDate || null,
    };
    const task = await api.patch(`/api/tasks/${taskId}`, payload);
    await get().fetchTasks(boardId);
    if (get().currentTask?.id === taskId) {
      await get().fetchTask(taskId);
    }
    return task;
  },

  moveTask: async (boardId, taskId, listId, prevPosition, nextPosition) => {
    const snapshot = get().tasksByBoardId[boardId] ?? [];
    const position = calculateNewPosition(prevPosition, nextPosition);
    set((s) => ({
      tasksByBoardId: {
        ...s.tasksByBoardId,
        [boardId]: snapshot.map((t) =>
          t.id === taskId
            ? { ...t, listId, position, list: { ...t.list, id: listId, boardId } }
            : t,
        ),
      },
    }));
    try {
      await api.patch(`/api/tasks/${taskId}/move`, {
        listId,
        prevPosition,
        nextPosition,
      });
      await get().fetchTasks(boardId);
    } catch (err) {
      set((s) => ({
        tasksByBoardId: { ...s.tasksByBoardId, [boardId]: snapshot },
      }));
      throw err;
    }
  },

  deleteTask: async (boardId, taskId) => {
    await api.delete(`/api/tasks/${taskId}`);
    await get().fetchTasks(boardId);
    if (get().currentTask?.id === taskId) {
      set({ currentTask: null });
    }
  },

  addAttachment: async (taskId, url) => {
    const attachment = await api.post(`/api/tasks/${taskId}/attachments`, { url });
    if (get().currentTask?.id === taskId) {
      await get().fetchTask(taskId);
    }
    return attachment;
  },
}));
