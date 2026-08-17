import { create } from 'zustand';
import { api } from '@/lib/api';

export const useActivityStore = create((set, get) => ({
  items: [],
  workspaceId: null,
  isLoading: false,
  error: null,
  isLoadingMore: false,
  hasMore: false,

  fetchActivity: async (workspaceId) => {
    set({ isLoading: true, error: null, workspaceId });
    try {
      const items = await api.get(`/api/workspaces/${workspaceId}/activity?limit=20`);
      set({
        items,
        isLoading: false,
        hasMore: items.length === 20,
      });
      return items;
    } catch (err) {
      set({ isLoading: false, error: err.message });
      throw err;
    }
  },

  loadMore: async () => {
    const { workspaceId, items, hasMore, isLoadingMore } = get();
    if (!workspaceId || !hasMore || isLoadingMore) return;
    const cursor = items[items.length - 1]?.id;
    if (!cursor) return;
    set({ isLoadingMore: true });
    try {
      const page = await api.get(
        `/api/workspaces/${workspaceId}/activity?limit=20&cursor=${cursor}`,
      );
      set({
        items: [...items, ...page],
        isLoadingMore: false,
        hasMore: page.length === 20,
      });
    } catch (err) {
      set({ isLoadingMore: false, error: err.message });
      throw err;
    }
  },
}));
