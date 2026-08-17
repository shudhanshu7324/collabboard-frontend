import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from './store';

function AuthBootScreen() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

function useAuthHydrated() {
  const [hydrated, setHydrated] = useState(useAuthStore.persist.hasHydrated());

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return hydrated;
}

export function ProtectedRoute() {
  const hydrated = useAuthHydrated();
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const accessToken = useAuthStore((s) => s.accessToken);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hydrated) return undefined;
    let cancelled = false;

    async function boot() {
      const { refreshToken: token, accessToken: access, refreshSession } =
        useAuthStore.getState();
      if (token && !access) {
        await refreshSession();
      }
      if (!cancelled) setReady(true);
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  if (!hydrated || !ready) return <AuthBootScreen />;

  if (!refreshToken && !accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const hydrated = useAuthHydrated();
  const refreshToken = useAuthStore((s) => s.refreshToken);

  if (!hydrated) return <AuthBootScreen />;
  if (refreshToken) return <Navigate to="/" replace />;
  return <Outlet />;
}
