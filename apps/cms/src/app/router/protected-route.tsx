import { Navigate, Outlet, useLocation } from "react-router";
import { FullPageLoader } from "@/components/shared/feedback/states";
import { useSession } from "@/features/auth/hooks/use-session";
import { ROUTES } from "./routes";

/** Sends signed-out visitors to /login. (Only a UX guard: the API checks every request.) */
export function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { status, isAdmin } = useSession();
  const location = useLocation();

  if (status === "loading") return <FullPageLoader />;
  if (status === "anonymous") {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }
  if (adminOnly && !isAdmin) return <Navigate to={ROUTES.meeting} replace />;
  return <Outlet />;
}

/** The opposite: signed-in users skip the login page. */
export function GuestRoute() {
  const { status } = useSession();
  if (status === "loading") return <FullPageLoader />;
  if (status === "authenticated") return <Navigate to={ROUTES.meeting} replace />;
  return <Outlet />;
}
