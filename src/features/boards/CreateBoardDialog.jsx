import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createBoardSchema } from './schema';
import { useBoardStore } from './store';

export function CreateBoardDialog({ workspaceId, trigger }) {
  const [open, setOpen] = useState(false);
  const createBoard = useBoardStore((s) => s.createBoard);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createBoardSchema),
    defaultValues: { name: '' },
  });

  async function onSubmit(values) {
    try {
      await createBoard(workspaceId, values);
      toast.success('Board created');
      setOpen(false);
      reset();
    } catch (err) {
      toast.error(err.message || 'Could not create board');
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={trigger ?? <Button>New board</Button>} />
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Create board</DialogTitle>
            <DialogDescription>Give this board a name to get started.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="board-name">Name</Label>
            <Input id="board-name" {...register('name')} />
            {errors.name ? (
              <p className="text-destructive text-xs">{errors.name.message}</p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
