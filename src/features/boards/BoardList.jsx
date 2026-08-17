import { useParams } from 'react-router-dom';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUserRole } from '@/features/workspaces/hooks';
import { BoardCard } from './BoardCard';
import { CreateBoardDialog } from './CreateBoardDialog';
import { useBoards } from './hooks';

export function BoardList() {
  const { workspaceId } = useParams();
  const { boards, isLoading, error } = useBoards(workspaceId);
  const role = useCurrentUserRole(workspaceId);
  const canDelete = role === 'owner' || role === 'admin';

  if (isLoading) {
    return (
      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive p-6 text-sm">{error}</p>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Boards</h1>
          <p className="text-muted-foreground text-sm">Pick a board to start organizing work</p>
        </div>
        <CreateBoardDialog workspaceId={workspaceId} />
      </div>
      {boards.length === 0 ? (
        <EmptyState
          title="No boards yet"
          description="Create a board to add lists and tasks."
          action={<CreateBoardDialog workspaceId={workspaceId} />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              workspaceId={workspaceId}
              canDelete={canDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
