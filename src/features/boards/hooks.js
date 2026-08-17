import { useEffect } from 'react';
import { useBoardStore } from './store';

export function useBoards(workspaceId) {
  const boards = useBoardStore((s) => s.boards);
  const isLoading = useBoardStore((s) => s.isLoading);
  const error = useBoardStore((s) => s.error);

  useEffect(() => {
    if (workspaceId) useBoardStore.getState().fetchBoards(workspaceId);
  }, [workspaceId]);

  return { data: boards, boards, isLoading, error };
}

export function useBoard(boardId) {
  const board = useBoardStore((s) => s.currentBoard);
  const isLoading = useBoardStore((s) => s.boardLoading);
  const error = useBoardStore((s) => s.boardError);

  useEffect(() => {
    if (boardId) useBoardStore.getState().fetchBoard(boardId);
  }, [boardId]);

  const data = board?.id === boardId ? board : null;
  return { data, board: data, isLoading, error };
}
