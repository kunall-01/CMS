/**
 * Role-based access control for a team. Pure functions, unit tested.
 * Rule: DENY BY DEFAULT - an action is allowed only if it is listed for the role.
 */
export const TEAM_ROLES = ["admin", "scrum_master", "member", "viewer"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export type Action =
  | "team.view"
  | "team.manage_members"
  | "task.create"
  | "task.edit"
  | "task.delete"
  | "task.change_status_any"
  | "task.change_status_own"
  | "meeting.run"
  | "standup.post"
  | "report.view";

const PERMISSIONS: Record<TeamRole, readonly Action[]> = {
  admin: [
    "team.view",
    "team.manage_members",
    "task.create",
    "task.edit",
    "task.delete",
    "task.change_status_any",
    "meeting.run",
    "standup.post",
    "report.view",
  ],
  scrum_master: [
    "team.view",
    "task.create",
    "task.edit",
    "task.delete",
    "task.change_status_any",
    "meeting.run",
    "standup.post",
    "report.view",
  ],
  member: ["team.view", "task.change_status_own", "standup.post", "report.view"],
  viewer: ["team.view", "report.view"],
};

/** `role` is null when the caller is not in the team -> always denied. */
export function can(role: TeamRole | null | undefined, action: Action): boolean {
  if (!role) return false;
  return PERMISSIONS[role]?.includes(action) ?? false;
}

/** Platform admins act as team admins in every team. */
export function effectiveRole(
  platformRole: "admin" | "user",
  memberRole: TeamRole | null,
): TeamRole | null {
  if (platformRole === "admin") return "admin";
  return memberRole;
}

/** Can this caller change the status of this task? */
export function canChangeTaskStatus(
  role: TeamRole | null,
  callerId: string,
  task: { assigneeId: string | null },
): boolean {
  if (can(role, "task.change_status_any")) return true;
  return can(role, "task.change_status_own") && task.assigneeId === callerId;
}

/** Roles that can be given work. Viewers are read-only. */
export function canBeAssigned(role: TeamRole | null): boolean {
  return role === "admin" || role === "scrum_master" || role === "member";
}
