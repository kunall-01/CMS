/** The only place route paths are written. */
export const ROUTES = {
  login: "/login",
  acceptInvite: "/accept-invite",
  meeting: "/",
  board: "/tasks",
  teams: "/teams",
  team: (teamId: string) => `/teams/${teamId}`,
  people: "/people",
  reports: "/reports",
  settings: "/settings",
} as const;
