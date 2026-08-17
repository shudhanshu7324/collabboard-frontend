import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/store';
import { WorkspaceSwitcher } from '@/features/workspaces/WorkspaceSwitcher';
import { useWorkspaceMembers } from '@/features/workspaces/hooks';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';

function navClass({ isActive }) {
  return cn(
    'rounded-md px-2.5 py-1.5 text-sm transition-colors',
    isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
  );
}

export function AppLayout() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  useWorkspaceMembers(workspaceId);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="bg-background min-h-svh">
      <header className="bg-background/80 sticky top-0 z-20 flex h-14 items-center gap-3 border-b px-4 backdrop-blur">
        <span className="text-sm font-semibold tracking-tight">CollabBoard</span>
        <WorkspaceSwitcher />
        {workspaceId ? (
          <nav className="ml-2 hidden items-center gap-1 sm:flex">
            <NavLink to={`/w/${workspaceId}`} end className={navClass}>
              Boards
            </NavLink>
            <NavLink to={`/w/${workspaceId}/members`} className={navClass}>
              Members
            </NavLink>
            <NavLink to={`/w/${workspaceId}/activity`} className={navClass}>
              Activity
            </NavLink>
          </nav>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          <Avatar size="sm">
            <AvatarFallback>{initials(user?.name)}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm sm:inline">{user?.name}</span>
          <Button type="button" variant="ghost" size="icon-sm" onClick={handleLogout} aria-label="Log out">
            <LogOut />
          </Button>
        </div>
      </header>
      {workspaceId ? (
        <nav className="flex gap-1 border-b px-4 py-2 sm:hidden">
          <NavLink to={`/w/${workspaceId}`} end className={navClass}>
            Boards
          </NavLink>
          <NavLink to={`/w/${workspaceId}/members`} className={navClass}>
            Members
          </NavLink>
          <NavLink to={`/w/${workspaceId}/activity`} className={navClass}>
            Activity
          </NavLink>
        </nav>
      ) : null}
      <Outlet />
    </div>
  );
}
