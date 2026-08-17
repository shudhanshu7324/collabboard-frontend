import { create } from 'zustand';
import { api } from '@/lib/api';

export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  currentWorkspace: null,
  members: [],
  isLoading: false,
  error: null,
  membersLoading: false,
  membersError: null,

  setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),

  fetchWorkspaces: async () => {
    set({ isLoading: true, error: null });
    try {
      const workspaces = await api.get('/api/workspaces');
      set({ workspaces, isLoading: false });
      return workspaces;
    } catch (err) {
      set({ isLoading: false, error: err.message });
      throw err;
    }
  },

  fetchWorkspace: async (id) => {
    set({ membersLoading: true, membersError: null, activeWorkspaceId: id });
    try {
      const workspace = await api.get(`/api/workspaces/${id}`);
      set({
        currentWorkspace: workspace,
        members: workspace.members || [],
        membersLoading: false,
      });
      return workspace;
    } catch (err) {
      set({ membersLoading: false, membersError: err.message });
      throw err;
    }
  },

  createWorkspace: async ({ name }) => {
    const workspace = await api.post('/api/workspaces', { name });
    await get().fetchWorkspaces();
    return workspace;
  },

  inviteMember: async (workspaceId, { email, role }) => {
    const member = await api.post(`/api/workspaces/${workspaceId}/invite`, { email, role });
    await get().fetchWorkspace(workspaceId);
    return member;
  },

  updateMemberRole: async (workspaceId, userId, { role }) => {
    const member = await api.patch(`/api/workspaces/${workspaceId}/members/${userId}`, { role });
    await get().fetchWorkspace(workspaceId);
    return member;
  },

  removeMember: async (workspaceId, userId) => {
    await api.delete(`/api/workspaces/${workspaceId}/members/${userId}`);
    await get().fetchWorkspace(workspaceId);
  },

  deleteWorkspace: async (workspaceId) => {
    await api.delete(`/api/workspaces/${workspaceId}`);
    set((s) => ({
      workspaces: s.workspaces.filter((w) => w.id !== workspaceId),
      currentWorkspace: s.currentWorkspace?.id === workspaceId ? null : s.currentWorkspace,
      members: s.currentWorkspace?.id === workspaceId ? [] : s.members,
      activeWorkspaceId: s.activeWorkspaceId === workspaceId ? null : s.activeWorkspaceId,
    }));
  },
}));
