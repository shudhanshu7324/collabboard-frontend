import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { initials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { InviteMemberDialog } from './InviteMemberDialog';
import { useCurrentUserRole, useWorkspaceMembers } from './hooks';
import { useWorkspaceStore } from './store';

export function MembersSettings() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const { members, isLoading, error } = useWorkspaceMembers(workspaceId);
  const role = useCurrentUserRole(workspaceId);
  const updateMemberRole = useWorkspaceStore((s) => s.updateMemberRole);
  const removeMember = useWorkspaceStore((s) => s.removeMember);
  const deleteWorkspace = useWorkspaceStore((s) => s.deleteWorkspace);
  const [inviteOpen, setInviteOpen] = useState(false);

  const canInvite = role === 'owner' || role === 'admin';
  const canChangeRole = role === 'owner';
  const canDeleteWorkspace = role === 'owner';

  async function handleRoleChange(userId, nextRole) {
    try {
      await updateMemberRole(workspaceId, userId, { role: nextRole });
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.message || 'Could not update role');
    }
  }

  async function handleRemove(userId) {
    if (!window.confirm('Remove this member from the workspace?')) return;
    try {
      await removeMember(workspaceId, userId);
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.message || 'Could not remove member');
    }
  }

  async function handleDeleteWorkspace() {
    if (!window.confirm('Delete this workspace? This cannot be undone.')) return;
    try {
      await deleteWorkspace(workspaceId);
      toast.success('Workspace deleted');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not delete workspace');
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive p-6 text-sm">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Members</h1>
          <p className="text-muted-foreground text-sm">People in this workspace</p>
        </div>
        {canInvite ? (
          <Button onClick={() => setInviteOpen(true)}>Invite</Button>
        ) : null}
      </div>

      {members.length === 0 ? (
        <EmptyState title="No members" description="Invite someone to get started." />
      ) : (
        <ul className="divide-y rounded-xl border">
          {members.map((member) => (
            <li key={member.userId} className="flex items-center gap-3 p-3">
              <Avatar size="sm">
                <AvatarFallback>{initials(member.user?.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{member.user?.name}</p>
                <p className="text-muted-foreground truncate text-xs">{member.user?.email}</p>
              </div>
              {member.role === 'owner' || !canChangeRole ? (
                <Badge variant="secondary">{member.role}</Badge>
              ) : (
                <Select
                  value={member.role}
                  onValueChange={(next) => handleRoleChange(member.userId, next)}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">member</SelectItem>
                    <SelectItem value="admin">admin</SelectItem>
                  </SelectContent>
                </Select>
              )}
              {canInvite && member.role !== 'owner' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(member.userId)}
                >
                  Remove
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {canDeleteWorkspace ? (
        <div className="rounded-xl border border-destructive/20 p-4">
          <p className="text-sm font-medium">Delete workspace</p>
          <p className="text-muted-foreground mb-3 text-sm">
            Soft-deletes the workspace. This cannot be undone from the UI.
          </p>
          <Button variant="destructive" onClick={handleDeleteWorkspace}>
            Delete workspace
          </Button>
        </div>
      ) : null}

      <InviteMemberDialog
        workspaceId={workspaceId}
        open={inviteOpen}
        onOpenChange={setInviteOpen}
      />
    </div>
  );
}
