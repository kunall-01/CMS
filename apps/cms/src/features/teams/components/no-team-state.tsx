import { Users } from "lucide-react";
import { Link } from "react-router";
import { ROUTES } from "@/app/router/routes";
import { EmptyState } from "@/components/shared/feedback/states";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth";

/** Shown on team pages when the user is not in any team yet. */
export function NoTeamState() {
  const { isAdmin } = useSession();
  return (
    <EmptyState
      icon={Users}
      title="You're not in a team yet"
      description={
        isAdmin
          ? "Create a team, then add people to it. Stand-ups and tasks live inside a team."
          : "Ask an admin to add you to a team. You'll see its meeting room and board here."
      }
      action={
        isAdmin ? (
          <Button asChild>
            <Link to={ROUTES.teams}>Create a team</Link>
          </Button>
        ) : null
      }
    />
  );
}
