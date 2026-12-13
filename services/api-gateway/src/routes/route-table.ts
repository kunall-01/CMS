/**
 * The gateway's route rules: which public path goes to which private service,
 * and whether a signed-in session is required.
 * First match wins. Anything not listed (including /internal/*) is a 404.
 */
export type ServiceName = "auth" | "scrum" | "notification";

export type RouteRule = {
  prefix: string;
  service: ServiceName;
  access: "public" | "session";
  /** stricter rate limit bucket for sign-in endpoints */
  limit?: "auth";
};

export const ROUTE_TABLE: readonly RouteRule[] = [
  { prefix: "/api/auth", service: "auth", access: "public", limit: "auth" },
  { prefix: "/api/auth-config", service: "auth", access: "public" },
  { prefix: "/api/invites/lookup", service: "auth", access: "public", limit: "auth" },
  { prefix: "/api/me/tasks", service: "scrum", access: "session" },
  { prefix: "/api/me", service: "auth", access: "session" },
  { prefix: "/api/people", service: "auth", access: "session" },
  { prefix: "/api/invites", service: "auth", access: "session" },
  { prefix: "/api/teams", service: "scrum", access: "session" },
  { prefix: "/api/tasks", service: "scrum", access: "session" },
  { prefix: "/api/notifications", service: "notification", access: "session" },
];

export function matchRoute(path: string, table: readonly RouteRule[] = ROUTE_TABLE) {
  if (path.startsWith("/internal")) return null; // never public
  return table.find((r) => path === r.prefix || path.startsWith(`${r.prefix}/`)) ?? null;
}
