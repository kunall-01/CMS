import { createBrowserRouter, RouterProvider } from "react-router";
import { AuthLayout } from "@/app/layouts/auth-layout";
import { MainLayout } from "@/app/layouts/main-layout";
import { GuestRoute, ProtectedRoute } from "./protected-route";
import { ROUTES } from "./routes";

/** Every page is lazy-loaded, so each one is its own chunk. */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
});

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: ROUTES.login, lazy: page(() => import("@/features/auth/pages/login/login.page")) },
        ],
      },
      {
        path: ROUTES.acceptInvite,
        lazy: page(() => import("@/features/auth/pages/accept-invite/accept-invite.page")),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.meeting,
            lazy: page(() => import("@/features/meeting/pages/meeting-room/meeting-room.page")),
          },
          {
            path: ROUTES.board,
            lazy: page(() => import("@/features/tasks/pages/task-board/task-board.page")),
          },
          { path: ROUTES.teams, lazy: page(() => import("@/features/teams/pages/teams/teams.page")) },
          {
            path: "/teams/:teamId",
            lazy: page(() => import("@/features/teams/pages/team-details/team-details.page")),
          },
          {
            path: ROUTES.reports,
            lazy: page(() => import("@/features/reports/pages/reports/reports.page")),
          },
          {
            path: ROUTES.settings,
            lazy: page(() => import("@/features/settings/pages/settings/settings.page")),
          },
          {
            element: <ProtectedRoute adminOnly />,
            children: [
              {
                path: ROUTES.people,
                lazy: page(() => import("@/features/people/pages/people/people.page")),
              },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", lazy: page(() => import("@/app/layouts/not-found.page")) },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
