import { create } from 'zustand';
import { api } from '@/lib/api';

export const useCommentStore = create((set, get) => ({
  commentsByTaskId: {},
  isLoadingByTaskId: {},
  errorByTaskId: {},

  fetchComments: async (taskId) => {
    const existing = get().commentsByTaskId[taskId];
    if (!existing) {
      set((s) => ({
        isLoadingByTaskId: { ...s.isLoadingByTaskId, [taskId]: true },
        errorByTaskId: { ...s.errorByTaskId, [taskId]: null },
      }));
    }
    try {
      const comments = await api.get(`/api/tasks/${taskId}/comments`);
      set((s) => ({
        commentsByTaskId: { ...s.commentsByTaskId, [taskId]: comments },
        isLoadingByTaskId: { ...s.isLoadingByTaskId, [taskId]: false },
        errorByTaskId: { ...s.errorByTaskId, [taskId]: null },
      }));
      return comments;
    } catch (err) {
      set((s) => ({
        isLoadingByTaskId: { ...s.isLoadingByTaskId, [taskId]: false },
        errorByTaskId: { ...s.errorByTaskId, [taskId]: err.message },
      }));
      throw err;
    }
  },

  createComment: async (taskId, { body }) => {
    const comment = await api.post(`/api/tasks/${taskId}/comments`, { body });
    await get().fetchComments(taskId);
    return comment;
  },

  deleteComment: async (taskId, commentId) => {
    await api.delete(`/api/comments/${commentId}`);
    await get().fetchComments(taskId);
  },
}));
