import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      isAuthenticated: () => Boolean(get().accessToken || get().refreshToken),

      setAuth: (user, { accessToken, refreshToken }) => {
        set({ user, accessToken, refreshToken });
      },

      setAccessToken: (accessToken) => {
        set({ accessToken });
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null });
      },

      login: async ({ email, password }) => {
        const data = await api.post('/api/auth/login', { email, password });
        get().setAuth(data.user, {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        return data;
      },

      signup: async ({ email, password, name }) => {
        const data = await api.post('/api/auth/signup', { email, password, name });
        get().setAuth(data.user, {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        return data;
      },

      refreshSession: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;
        try {
          const data = await api.post('/api/auth/refresh', { refreshToken });
          get().setAccessToken(data.accessToken);
          return true;
        } catch {
          get().logout();
          return false;
        }
      },
    }),
    {
      name: 'collabboard-auth',
      partialize: (state) => ({
        user: state.user,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
