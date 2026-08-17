# CollabBoard Frontend — Build Flow + Cursor Prompt (fetch + custom hooks, no TanStack Query / Axios)

## Part 1 — The flow, explained

### Tech stack

| Tool | Job |
|---|---|
| **Vite** | Build tool / dev server |
| **React Router** | Client-side routing |
| **Zustand** | ALL app state — both client UI state AND server data (see below) |
| **fetch** (native) | HTTP calls, wrapped in one shared client |
| **react-hook-form + Zod** | Forms + validation |
| **shadcn/ui** | Component primitives |
| **socket.io-client** | Real-time updates |

### The core architectural decision: Zustand as your single data layer

Since there's no TanStack Query to handle caching/refetching automatically, Zustand takes
on that job too. Each feature gets a store slice shaped like this:

```js
{
  tasks: [],              // the actual data
  isLoading: false,
  error: null,
  fetchTasks: async (boardId) => { ... },     // action: fetch + set state
  createTask: async (listId, data) => { ... }, // action: POST + update state
  moveTask: async (taskId, listId, position) => { ... },
}
```

**Why this avoids the sync problem:** every component reading tasks reads from the same
Zustand store, so there's only ever one copy of "the task list" in memory. When
`createTask` succeeds, it updates the store directly (or re-calls `fetchTasks` to get the
canonical server state) — every component subscribed to that slice re-renders
automatically. No manual "pass a refetch callback down three components" wiring.

**The honest trade-off vs TanStack Query**, worth knowing for later or for an interview:
you lose automatic request deduplication, background refetching, and cache invalidation
across unrelated components "for free." You're writing that logic by hand here. That's
fine and a good learning exercise — just know this is *why* teams eventually reach for a
query library once an app grows past a certain size.

### Custom hooks — what they're actually for here

Since the store already holds the data and actions, custom hooks in this setup are mostly
about **triggering the fetch on mount** and returning a clean, component-friendly shape:

```js
// features/tasks/hooks.js
import { useEffect } from 'react';
import { useTaskStore } from './store';

export function useTasks(boardId) {
  const tasks = useTaskStore((s) => s.tasks);
  const isLoading = useTaskStore((s) => s.isLoading);
  const error = useTaskStore((s) => s.error);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);

  useEffect(() => {
    if (boardId) fetchTasks(boardId);
  }, [boardId]);

  return { tasks, isLoading, error };
}
```

Components call `useTasks(boardId)`, never touch the store or `fetch` directly. This is
the same "components never call the API layer directly" discipline as the earlier plan —
just without a query library doing the heavy lifting underneath.

### The fetch wrapper — this replaces axios interceptors

This is the one piece of real complexity fetch doesn't give you for free: automatic
token-refresh-and-retry on a 401. Build it once, reuse everywhere:

```js
// lib/api.js
import { useAuthStore } from '../features/auth/store';

const BASE_URL = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const { accessToken } = useAuthStore.getState();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401 && accessToken) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      // retry the original request once with the new token
      return request(path, options);
    }
    useAuthStore.getState().logout();
    throw new Error('Session expired');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.status === 204 ? null : res.json();
}

async function tryRefresh() {
  const { refreshToken, setAccessToken } = useAuthStore.getState();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const { accessToken } = await res.json();
    setAccessToken(accessToken);
    return true;
  } catch {
    return false;
  }
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) }),
  patch: (path, data) => request(path, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
```

Every feature's store actions call `api.get(...)`, `api.post(...)`, etc — never raw
`fetch` directly. This one file is where the 401-retry complexity lives, once, instead of
scattered across every component.

### Auth flow, end to end (same as before, minus axios-specific wording)

```
1. App loads → Zustand auth store rehydrates user + refreshToken from localStorage
   (accessToken is NOT persisted — kept in memory only, re-acquired via refresh on load)
2. On mount, ProtectedRoute triggers a silent refresh attempt if a refreshToken exists
3. User logs in → POST /auth/login → store sets user, accessToken, refreshToken
4. Every api.* call attaches the current accessToken automatically
5. A 401 anywhere triggers one silent refresh + retry, transparent to the calling component
6. Refresh failure → logout(), redirect to /login
```

### Real-time wiring — how sockets update a Zustand-only store

Without TanStack Query's `invalidateQueries`, a socket event calls the store's fetch
action directly:

```js
// lib/socket.js, after connecting:
socket.on('task:moved', () => {
  useTaskStore.getState().fetchTasks(currentBoardId);
});
```

This re-fetches the task list from the server whenever anyone (including yourself, in
another tab) moves a task — same end result as query invalidation, just called explicitly
instead of automatically.

---

## Part 2 — The Cursor prompt

Copy everything between "PROMPT START" and "PROMPT END".

### PROMPT START

You are a senior frontend engineer building the React frontend for **CollabBoard**, a
Trello-style multi-tenant project management tool. The backend (Node.js/Express/
PostgreSQL/Prisma) already exists and is documented below — use these exact endpoint
shapes, don't guess.

**Do NOT use TanStack Query or Axios.** Use native `fetch` wrapped in a single shared
client, and Zustand for all state — both client UI state and server data. Custom hooks
wrap Zustand store slices for ergonomic component usage. This is a deliberate choice to
keep the data-fetching layer transparent and hand-written rather than abstracted behind a
library, since the goal of this project includes learning these mechanics directly.

## Setup

1. Scaffold with `npm create vite@latest . -- --template react`
2. Install and configure Tailwind CSS
3. Install and initialize `shadcn/ui` (`npx shadcn@latest init`) — use it for every
   interactive primitive: Button, Dialog, DropdownMenu, Input, Select, Avatar, Toast
   (Sonner), Tabs, Badge, Skeleton.
4. Install: `zustand`, `react-router-dom`, `react-hook-form`, `zod`,
   `@hookform/resolvers`, `socket.io-client`, `date-fns`, `lucide-react`,
   `@dnd-kit/core` (for kanban drag-and-drop)
5. Do NOT install `@tanstack/react-query` or `axios`.

## Folder structure — feature-based, follow exactly

```
src/
├── app/
│   ├── App.jsx
│   ├── router.jsx
│   └── providers.jsx              # Toaster, socket connection lifecycle
├── features/
│   ├── auth/
│   │   ├── store.js                # Zustand: user, accessToken, refreshToken, actions
│   │   ├── schema.js
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   └── ProtectedRoute.jsx
│   ├── workspaces/
│   │   ├── store.js                 # workspaces[], activeWorkspaceId, members[], actions
│   │   ├── hooks.js                  # useWorkspaces(), useWorkspaceMembers(), useCurrentUserRole()
│   │   ├── WorkspaceSwitcher.jsx
│   │   ├── CreateWorkspaceDialog.jsx
│   │   ├── InviteMemberDialog.jsx
│   │   └── MembersSettings.jsx
│   ├── boards/
│   │   ├── store.js
│   │   ├── hooks.js
│   │   ├── BoardList.jsx
│   │   ├── BoardCard.jsx
│   │   └── CreateBoardDialog.jsx
│   ├── tasks/
│   │   ├── store.js                  # tasks[] keyed by boardId, loading/error, CRUD actions
│   │   ├── hooks.js                   # useTasks(boardId), useTask(taskId)
│   │   ├── KanbanBoard.jsx
│   │   ├── ListColumn.jsx
│   │   ├── TaskCard.jsx
│   │   ├── TaskDetailDialog.jsx
│   │   └── position.js                 # fractional position calculation, mirrors backend
│   ├── comments/
│   │   ├── store.js
│   │   ├── hooks.js
│   │   └── CommentThread.jsx
│   └── activity/
│       ├── store.js
│       ├── hooks.js
│       └── ActivityFeed.jsx
├── components/ui/                     # shadcn generated components, untouched
├── lib/
│   ├── api.js                          # fetch wrapper with 401 refresh-and-retry (see spec below)
│   ├── socket.js                        # socket.io-client singleton, connect/disconnect, event wiring
│   └── utils.js                         # cn() helper, shadcn default
├── layouts/
│   ├── AuthLayout.jsx
│   └── AppLayout.jsx
└── main.jsx
```

Rules:
- Each feature's `store.js` holds BOTH its data and the actions that fetch/mutate it via
  `lib/api.js`. Components never call `lib/api.js` directly — always through a store
  action or a hook that wraps one.
- Each feature's `hooks.js` wraps store selectors + triggers the initial fetch in a
  `useEffect`. This is the only place `useEffect` + fetch-on-mount logic should live —
  don't scatter data-fetching `useEffect`s inside page components.
- A component in `tasks/` never imports directly from `workspaces/store.js` — go through
  `workspaces/hooks.js` if it needs workspace data.

## The shared fetch client — build exactly this

Implement `lib/api.js` matching the spec below: a `request()` function that attaches the
Zustand auth store's current access token to every call, catches 401 responses, attempts
exactly one silent refresh via `POST /auth/refresh`, retries the original request once on
success, and calls the auth store's `logout()` on refresh failure. Export `api.get/post/
patch/delete` convenience methods. Every feature store's actions call these, never raw
`fetch`.

## Backend API reference — exact shapes, use these

**Auth**
```
POST /auth/signup   body: { email, password, name }        → { user, accessToken, refreshToken }
POST /auth/login    body: { email, password }               → { user, accessToken, refreshToken }
POST /auth/refresh  body: { refreshToken }                   → { accessToken }
```

**Workspaces**
```
POST   /api/workspaces                          body: { name }              → workspace
GET    /api/workspaces                                                       → workspace[]
GET    /api/workspaces/:id                                                    → workspace with members
POST   /api/workspaces/:id/invite                body: { email, role }
PATCH  /api/workspaces/:id/members/:userId       body: { role }
DELETE /api/workspaces/:id/members/:userId
DELETE /api/workspaces/:id
```

**Boards & Lists**
```
POST   /api/workspaces/:workspaceId/boards       body: { name }
GET    /api/workspaces/:workspaceId/boards
GET    /api/boards/:id                                                        → board with lists+tasks nested
PATCH  /api/boards/:id                            body: { name }
DELETE /api/boards/:id
POST   /api/boards/:boardId/lists                 body: { name }
PATCH  /api/lists/:id                              body: { name?, position? }
DELETE /api/lists/:id
```

**Tasks**
```
POST   /api/lists/:listId/tasks                   body: { title, description?, assigneeId?, dueDate? }
GET    /api/boards/:boardId/tasks
GET    /api/tasks/:id                                                          → task with comments+attachments
PATCH  /api/tasks/:id                              body: { title?, description?, assigneeId?, dueDate? }
PATCH  /api/tasks/:id/move                         body: { listId, position }
DELETE /api/tasks/:id
```

**Comments / Attachments**
```
POST /api/tasks/:taskId/comments      body: { body }
GET  /api/tasks/:taskId/comments
DELETE /api/comments/:id
POST /api/tasks/:taskId/attachments   body: { url }
```

**Activity**
```
GET /api/workspaces/:id/activity?limit=&cursor=
```

## Implementation requirements

1. **Auth store (`features/auth/store.js`)**: `user`, `accessToken` (memory only, not
   persisted), `refreshToken` + `user` persisted to localStorage via Zustand's `persist`
   middleware, `isAuthenticated` (derived getter), `setAuth(user, tokens)`, `setAccessToken(token)`,
   `logout()`.

2. **`ProtectedRoute`**: on mount, if a `refreshToken` exists but no `accessToken`,
   attempt a silent refresh before rendering children; show a loading state during this
   check; redirect to `/login` if it fails or no `refreshToken` exists.

3. **Workspace-scoped routing**: `/w/:workspaceId/...` — read `workspaceId` from
   `useParams()` as the source of truth, not from the workspace store's
   `activeWorkspaceId` (keep that field only for UI convenience, e.g. highlighting the
   active item in the switcher).

4. **`useCurrentUserRole(workspaceId)`** (in `features/workspaces/hooks.js`): derives role
   from the already-fetched members list in the workspace store — don't store this
   separately, compute it from existing state. Use it to conditionally render/disable
   invite, remove-member, delete-board, and delete-workspace actions.

5. **Each feature store's mutation actions** (create/update/delete) should, on success,
   either update local state directly with the server's response OR re-call the
   corresponding fetch action to get canonical state — pick one approach per store and be
   consistent within that store. Prefer re-fetching for anything touched by real-time
   events (tasks, comments), since sockets will also trigger the same fetch action.

6. **Kanban drag-and-drop**: `@dnd-kit/core`. On drop, compute the new fractional
   `position` client-side (`features/tasks/position.js`, mirror the backend's midpoint
   logic), optimistically update the local store state immediately, call
   `PATCH /api/tasks/:id/move`, roll back the optimistic update if the request fails.

7. **Socket.io integration**: connect once per session in `app/providers.jsx`,
   authenticate via `socket.handshake.auth.token`. Join/leave board rooms on the kanban
   screen's mount/unmount. On `task:*` events, call the tasks store's `fetchTasks(boardId)`
   action directly — do not hand-patch state from the socket payload.

8. **Forms**: every form uses `react-hook-form` + Zod via `@hookform/resolvers/zod`,
   schema colocated per feature (`schema.js`).

9. **Loading/empty/error states**: every hook returns `{ data, isLoading, error }` at
   minimum; every consuming component must render all three states explicitly — shadcn
   `Skeleton` for loading, a consistent empty-state component, `sonner` toast for mutation
   errors.

10. **Env config**: `.env` with `VITE_API_URL` and `VITE_SOCKET_URL`; commit a blank
    `.env.example` with the same keys.

## Build order — confirm each step works before moving to the next

1. Vite + Tailwind + shadcn init, folder scaffold, `lib/api.js`, auth store
2. Login/signup pages + ProtectedRoute + full login→redirect flow against the real backend
3. Workspace switcher/picker + create-workspace flow
4. Board list + create board
5. Kanban board rendering (lists + tasks, no drag-and-drop yet)
6. Task detail dialog (view/edit, no comments yet)
7. Drag-and-drop + optimistic position updates
8. Comments + attachments in task dialog
9. Members settings + invite flow + RBAC-gated UI
10. Activity feed
11. Socket.io real-time layer, wired last

Stop after each step and report what was built — don't implement all 11 in one pass.

### PROMPT END
