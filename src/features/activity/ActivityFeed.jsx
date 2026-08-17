import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials, relativeTime } from '@/lib/format';
import { useParams } from 'react-router-dom';
import { useActivity } from './hooks';

const ACTION_LABELS = {
  'workspace.created': 'created this workspace',
  'workspace.deleted': 'deleted this workspace',
  'member.invited': 'invited a member',
  'member.role_changed': 'changed a member role',
  'member.removed': 'removed a member',
  'board.created': 'created a board',
  'board.updated': 'updated a board',
  'board.deleted': 'deleted a board',
  'list.created': 'created a list',
  'list.updated': 'updated a list',
  'list.deleted': 'deleted a list',
  'task.created': 'created a task',
  'task.updated': 'updated a task',
  'task.moved': 'moved a task',
  'task.deleted': 'deleted a task',
};

export function ActivityFeed() {
  const { workspaceId } = useParams();
  const { items, isLoading, error, isLoadingMore, hasMore, loadMore } = useActivity(workspaceId);

  async function handleLoadMore() {
    try {
      await loadMore();
    } catch (err) {
      toast.error(err.message || 'Could not load more activity');
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive p-6 text-sm">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-xl font-semibold">Activity</h1>
        <p className="text-muted-foreground text-sm">Recent changes in this workspace</p>
      </div>
      {items.length === 0 ? (
        <EmptyState title="No activity yet" description="Actions in this workspace will show up here." />
      ) : (
        <ul className="divide-y rounded-xl border">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 p-3">
              <Avatar size="sm">
                <AvatarFallback>{initials(item.actor?.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-medium">{item.actor?.name ?? 'Someone'}</span>{' '}
                  {ACTION_LABELS[item.action] ?? item.action}
                </p>
                <p className="text-muted-foreground text-xs">{relativeTime(item.createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {hasMore ? (
        <Button variant="outline" onClick={handleLoadMore} disabled={isLoadingMore}>
          {isLoadingMore ? 'Loading…' : 'Load more'}
        </Button>
      ) : null}
    </div>
  );
}
