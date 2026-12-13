import { AppError, internalHeaders } from "@standup/shared";
import { env } from "../config/env.js";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
};

/**
 * Ask auth-service who is calling. We forward only the credentials
 * (cookie for the CMS, Authorization: Bearer for the mobile app).
 */
export async function resolveSession(
  cookie: string | undefined,
  authorization: string | undefined,
  requestId: string,
): Promise<SessionUser | null> {
  if (!cookie && !authorization) return null;

  const headers = internalHeaders(env.INTERNAL_API_KEY, requestId);
  if (cookie) headers.cookie = cookie;
  if (authorization) headers.authorization = authorization;

  let res: Response;
  try {
    res = await fetch(`${env.AUTH_SERVICE_URL}/internal/session`, { headers });
  } catch {
    throw new AppError("BAD_GATEWAY", "auth-service is unavailable");
  }
  if (res.status === 401) return null;
  if (!res.ok) throw new AppError("BAD_GATEWAY", "auth-service is unavailable");
  return ((await res.json()) as { user: SessionUser }).user;
}
