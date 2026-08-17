import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useBoardStore } from './store';

export function BoardCard({ board, workspaceId, canDelete }) {
  const deleteBoard = useBoardStore((s) => s.deleteBoard);

  async function handleDelete(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!window.confirm(`Delete board “${board.name}”?`)) return;
    try {
      await deleteBoard(workspaceId, board.id);
      toast.success('Board deleted');
    } catch (err) {
      toast.error(err.message || 'Could not delete board');
    }
  }

  return (
    <Card className="hover:bg-muted/40 relative transition-colors">
      <Link
        to={`/w/${workspaceId}/boards/${board.id}`}
        className="absolute inset-0 z-0 rounded-xl"
        aria-label={`Open ${board.name}`}
      />
      <CardHeader className="relative z-10 pointer-events-none">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{board.name}</CardTitle>
          {canDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="pointer-events-auto"
              onClick={handleDelete}
              aria-label="Delete board"
            >
              <Trash2 />
            </Button>
          ) : null}
        </div>
        <CardDescription>Open board</CardDescription>
      </CardHeader>
    </Card>
  );
}
