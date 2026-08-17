import { useEffect } from 'react';
import { useCommentStore } from './store';

const EMPTY_COMMENTS = [];

export function useComments(taskId) {
  const comments = useCommentStore((s) =>
    taskId ? s.commentsByTaskId[taskId] ?? EMPTY_COMMENTS : EMPTY_COMMENTS,
  );
  const isLoading = useCommentStore((s) => Boolean(taskId && s.isLoadingByTaskId[taskId]));
  const error = useCommentStore((s) => (taskId ? s.errorByTaskId[taskId] ?? null : null));

  useEffect(() => {
    if (taskId) useCommentStore.getState().fetchComments(taskId);
  }, [taskId]);

  return { data: comments, comments, isLoading, error };
}
