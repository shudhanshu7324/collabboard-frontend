import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { CommentThread } from '@/features/comments/CommentThread';
import { useWorkspaceMembers } from '@/features/workspaces/hooks';
import { toDateInputValue } from '@/lib/format';
import { useTask } from './hooks';
import { updateTaskSchema } from './schema';
import { useTaskStore } from './store';

export function TaskDetailDialog({ boardId, workspaceId, taskId, onOpenChange }) {
  const open = Boolean(taskId);
  const { task, isLoading, error } = useTask(taskId);
  const { members } = useWorkspaceMembers(workspaceId);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const addAttachment = useTaskStore((s) => s.addAttachment);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [savingAttachment, setSavingAttachment] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: { title: '', description: '', assigneeId: '', dueDate: '' },
  });

  useEffect(() => {
    if (!task) return;
    reset({
      title: task.title ?? '',
      description: task.description ?? '',
      assigneeId: task.assigneeId ?? '',
      dueDate: toDateInputValue(task.dueDate),
    });
  }, [task, reset]);

  async function onSubmit(values) {
    try {
      await updateTask(boardId, taskId, {
        title: values.title,
        description: values.description,
        assigneeId: values.assigneeId || null,
        dueDate: values.dueDate || null,
      });
      toast.success('Task updated');
    } catch (err) {
      toast.error(err.message || 'Could not update task');
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(boardId, taskId);
      toast.success('Task deleted');
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message || 'Could not delete task');
    }
  }

  async function handleAddAttachment(event) {
    event.preventDefault();
    if (!attachmentUrl.trim()) return;
    setSavingAttachment(true);
    try {
      await addAttachment(taskId, attachmentUrl.trim());
      setAttachmentUrl('');
      toast.success('Attachment added');
    } catch (err) {
      toast.error(err.message || 'Could not add attachment');
    } finally {
      setSavingAttachment(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {isLoading && !task ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : error && !task ? (
          <p className="text-destructive text-sm">{error}</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Task details</DialogTitle>
              <DialogDescription>Edit fields, then save. Comments live below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <Label htmlFor="task-title">Title</Label>
              <Input id="task-title" {...register('title')} />
              {errors.title ? (
                <p className="text-destructive text-xs">{errors.title.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-description">Description</Label>
              <Textarea id="task-description" rows={4} {...register('description')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Assignee</Label>
                <Controller
                  name="assigneeId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value || 'none'}
                      onValueChange={(value) => field.onChange(value === 'none' ? '' : value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.userId} value={member.userId}>
                            {member.user?.name || member.user?.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="task-due">Due date</Label>
                <Input id="task-due" type="date" {...register('dueDate')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        )}

        {task ? (
          <div className="mt-4 space-y-4 border-t pt-4">
            <div>
              <h3 className="mb-2 text-sm font-medium">Attachments</h3>
              {task.attachments?.length ? (
                <ul className="mb-3 space-y-1">
                  {task.attachments.map((file) => (
                    <li key={file.id}>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm underline-offset-4 hover:underline"
                      >
                        {file.url}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground mb-3 text-xs">No attachments yet.</p>
              )}
              <form onSubmit={handleAddAttachment} className="flex gap-2">
                <Input
                  placeholder="https://…"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                />
                <Button type="submit" variant="outline" disabled={savingAttachment}>
                  Add
                </Button>
              </form>
            </div>
            <CommentThread taskId={taskId} />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
