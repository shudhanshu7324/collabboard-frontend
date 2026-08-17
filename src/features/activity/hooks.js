import { useEffect } from 'react';
import { useActivityStore } from './store';

const EMPTY_ITEMS = [];

export function useActivity(workspaceId) {
  const isLoading = useActivityStore((s) => s.isLoading);
  const error = useActivityStore((s) => s.error);
  const isLoadingMore = useActivityStore((s) => s.isLoadingMore);
  const hasMore = useActivityStore((s) => s.hasMore);
  const loadMore = useActivityStore((s) => s.loadMore);
  const data = useActivityStore((s) =>
    s.workspaceId === workspaceId ? s.items : EMPTY_ITEMS,
  );

  useEffect(() => {
    if (workspaceId) useActivityStore.getState().fetchActivity(workspaceId);
  }, [workspaceId]);

  return {
    data,
    items: data,
    isLoading,
    error,
    isLoadingMore,
    hasMore,
    loadMore,
  };
}
