import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronsUpDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog';
import { useWorkspaces } from './hooks';

export function WorkspaceSwitcher() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const { workspaces, isLoading, error } = useWorkspaces();
  const [createOpen, setCreateOpen] = useState(false);
  const active = workspaces.find((w) => w.id === workspaceId);

  if (isLoading && workspaces.length === 0) {
    return <Skeleton className="h-8 w-40" />;
  }

  if (error && workspaces.length === 0) {
    return <p className="text-destructive text-xs">{error}</p>;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" className="max-w-56 justify-between gap-2" />
          }
        >
          <span className="truncate">{active?.name ?? 'Select workspace'}</span>
          <ChevronsUpDown className="size-4 opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {workspaces.length === 0 ? (
              <DropdownMenuItem disabled>No workspaces yet</DropdownMenuItem>
            ) : (
              workspaces.map((ws) => (
                <DropdownMenuItem
                  key={ws.id}
                  onClick={() => navigate(`/w/${ws.id}`)}
                  className={ws.id === workspaceId ? 'bg-muted' : undefined}
                >
                  {ws.name}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <CreateWorkspaceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(ws) => navigate(`/w/${ws.id}`)}
      />
    </>
  );
}
