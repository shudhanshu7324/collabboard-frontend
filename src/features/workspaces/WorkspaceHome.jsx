import { Navigate, useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog';
import { useWorkspaces } from './hooks';

export function WorkspaceHome() {
  const navigate = useNavigate();
  const { workspaces, isLoading, error } = useWorkspaces();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive p-6 text-sm">{error}</p>;
  }

  if (workspaces.length > 0) {
    return <Navigate to={`/w/${workspaces[0].id}`} replace />;
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center p-6 pt-16">
      <EmptyState
        title="Create your first workspace"
        description="Workspaces group boards and teammates."
        action={
          <CreateWorkspaceDialog onCreated={(ws) => navigate(`/w/${ws.id}`)} />
        }
      />
    </div>
  );
}
