import { useEffect } from 'react';
import { useAuthStore } from '@/features/auth/store';
import { useWorkspaceStore } from './store';

const EMPTY_MEMBERS = [];

export function useWorkspaces() {
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const isLoading = useWorkspaceStore((s) => s.isLoading);
  const error = useWorkspaceStore((s) => s.error);

  useEffect(() => {
    useWorkspaceStore.getState().fetchWorkspaces();
  }, []);

  return { data: workspaces, workspaces, isLoading, error };
}

export function useWorkspaceMembers(workspaceId) {
  const members = useWorkspaceStore((s) => s.members);
  const currentWorkspace = useWorkspaceStore((s) => s.currentWorkspace);
  const isLoading = useWorkspaceStore((s) => s.membersLoading);
  const error = useWorkspaceStore((s) => s.membersError);

  useEffect(() => {
    if (workspaceId) useWorkspaceStore.getState().fetchWorkspace(workspaceId);
  }, [workspaceId]);

  const data = currentWorkspace?.id === workspaceId ? members : EMPTY_MEMBERS;
  return { data, members: data, workspace: currentWorkspace, isLoading, error };
}

export function useCurrentUserRole(workspaceId) {
  const members = useWorkspaceStore((s) => s.members);
  const currentWorkspace = useWorkspaceStore((s) => s.currentWorkspace);
  const user = useAuthStore((s) => s.user);
  if (!workspaceId || currentWorkspace?.id !== workspaceId) return null;
  return members.find((m) => m.userId === user?.id)?.role ?? null;
}
