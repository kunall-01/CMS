import { AppError, internalHeaders } from "@standup/shared";
import { env } from "../config/env.js";

export type Contact = { id: string; name: string; email: string };

/** Private calls to auth-service over /internal/* (never through the gateway). */
export const authClient = {
  async getUsers(ids: string[], requestId?: string): Promise<Contact[]> {
    if (ids.length === 0) return [];
    const url = `${env.AUTH_SERVICE_URL}/internal/users?ids=${encodeURIComponent(ids.join(","))}`;
    const res = await fetch(url, { headers: internalHeaders(env.INTERNAL_API_KEY, requestId) });
    if (!res.ok) throw new AppError("BAD_GATEWAY", "auth-service is unavailable");
    const body = (await res.json()) as { users: Contact[] };
    return body.users;
  },

  async getUserByEmail(email: string): Promise<Contact | null> {
    const url = `${env.AUTH_SERVICE_URL}/internal/users/by-email?email=${encodeURIComponent(email)}`;
    const res = await fetch(url, { headers: internalHeaders(env.INTERNAL_API_KEY) });
    if (res.status === 404) return null;
    if (!res.ok) throw new AppError("BAD_GATEWAY", "auth-service is unavailable");
    const body = (await res.json()) as { user: Contact };
    return body.user;
  },
};
