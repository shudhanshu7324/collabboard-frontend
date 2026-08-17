import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/features/auth/store';
import { useCurrentUserRole } from '@/features/workspaces/hooks';
import { initials, relativeTime } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { createCommentSchema } from './schema';
import { useComments } from './hooks';
import { useCommentStore } from './store';
import { useParams } from 'react-router-dom';

export function CommentThread({ taskId }) {
  const { workspaceId } = useParams();
  const { comments, isLoading, error } = useComments(taskId);
  const createComment = useCommentStore((s) => s.createComment);
  const deleteComment = useCommentStore((s) => s.deleteComment);
  const user = useAuthStore((s) => s.user);
  const role = useCurrentUserRole(workspaceId);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createCommentSchema),
    defaultValues: { body: '' },
  });

  async function onSubmit(values) {
    try {
      await createComment(taskId, values);
      reset();
    } catch (err) {
      toast.error(err.message || 'Could not post comment');
    }
  }

  async function handleDelete(commentId) {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(taskId, commentId);
    } catch (err) {
      toast.error(err.message || 'Could not delete comment');
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Comments</h3>
      {isLoading && comments.length === 0 ? (
        <Skeleton className="h-16 w-full" />
      ) : error ? (
        <p className="text-destructive text-xs">{error}</p>
      ) : comments.length === 0 ? (
        <EmptyState title="No comments yet" description="Be the first to leave a note." />
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const canDelete =
              comment.userId === user?.id || role === 'owner' || role === 'admin';
            return (
              <li key={comment.id} className="flex gap-2">
                <Avatar size="sm">
                  <AvatarFallback>{initials(comment.user?.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{comment.user?.name ?? 'Unknown'}</p>
                    <span className="text-muted-foreground text-xs">
                      {relativeTime(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                  {canDelete ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      className="mt-1"
                      onClick={() => handleDelete(comment.id)}
                    >
                      Delete
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <Textarea placeholder="Write a comment…" rows={3} {...register('body')} />
        {errors.body ? (
          <p className="text-destructive text-xs">{errors.body.message}</p>
        ) : null}
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? 'Posting…' : 'Comment'}
        </Button>
      </form>
    </div>
  );
}
