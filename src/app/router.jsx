import { createBrowserRouter, Navigate } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';
import { WorkspaceHome } from '@/features/workspaces/WorkspaceHome';
import { MembersSettings } from '@/features/workspaces/MembersSettings';
import { BoardList } from '@/features/boards/BoardList';
import { KanbanBoard } from '@/features/tasks/KanbanBoard';
import { ActivityFeed } from '@/features/activity/ActivityFeed';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/signup', element: <SignupPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <WorkspaceHome /> },
          {
            path: '/w/:workspaceId',
            children: [
              { index: true, element: <BoardList /> },
              { path: 'boards/:boardId', element: <KanbanBoard /> },
              { path: 'members', element: <MembersSettings /> },
              { path: 'activity', element: <ActivityFeed /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
