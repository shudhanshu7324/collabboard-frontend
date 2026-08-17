import { create } from 'zustand';
import { api } from '@/lib/api';

export const useBoardStore = create((set, get) => ({
  boards: [],
  currentBoard: null,
  isLoading: false,
  error: null,
  boardLoading: false,
  boardError: null,

  fetchBoards: async (workspaceId) => {
    set({ isLoading: true, error: null });
    try {
      const boards = await api.get(`/api/workspaces/${workspaceId}/boards`);
      set({ boards, isLoading: false });
      return boards;
    } catch (err) {
      set({ isLoading: false, error: err.message });
      throw err;
    }
  },

  fetchBoard: async (boardId) => {
    set({ boardLoading: true, boardError: null });
    try {
      const board = await api.get(`/api/boards/${boardId}`);
      set({ currentBoard: board, boardLoading: false });
      return board;
    } catch (err) {
      set({ boardLoading: false, boardError: err.message });
      throw err;
    }
  },

  createBoard: async (workspaceId, { name }) => {
    const board = await api.post(`/api/workspaces/${workspaceId}/boards`, { name });
    await get().fetchBoards(workspaceId);
    return board;
  },

  updateBoard: async (boardId, { name }) => {
    const board = await api.patch(`/api/boards/${boardId}`, { name });
    set((s) => ({
      currentBoard: s.currentBoard?.id === boardId ? { ...s.currentBoard, ...board } : s.currentBoard,
      boards: s.boards.map((b) => (b.id === boardId ? { ...b, ...board } : b)),
    }));
    return board;
  },

  deleteBoard: async (workspaceId, boardId) => {
    await api.delete(`/api/boards/${boardId}`);
    await get().fetchBoards(workspaceId);
    set((s) => ({
      currentBoard: s.currentBoard?.id === boardId ? null : s.currentBoard,
    }));
  },

  createList: async (boardId, { name }) => {
    const list = await api.post(`/api/boards/${boardId}/lists`, { name });
    await get().fetchBoard(boardId);
    return list;
  },

  deleteList: async (boardId, listId) => {
    await api.delete(`/api/lists/${listId}`);
    await get().fetchBoard(boardId);
  },
}));
