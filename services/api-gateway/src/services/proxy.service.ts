import { AppError, HEADERS } from "@standup/shared";
import { env } from "../config/env.js";
import type { ServiceName } from "../routes/route-table.js";
import type { SessionUser } from "./session.service.js";

export const TARGETS: Record<ServiceName, string> = {
  auth: env.AUTH_SERVICE_URL,
  scrum: env.SCRUM_SERVICE_URL,
  notification: env.NOTIFICATION_SERVICE_URL,
};

/** Client headers we pass on. Everything else (incl. any x-user-* a client sends) is dropped. */
const SAFE_HEADERS = ["content-type", "accept", "accept-language", "user-agent"];
/** Extra headers only auth-service needs (Better Auth reads cookies and checks the origin). */
const AUTH_ONLY_HEADERS = ["cookie", "authorization", "origin", "referer"];

export function buildUpstreamHeaders(
  incoming: Headers,
  service: ServiceName,
  ctx: { requestId: string; clientIp: string; user: SessionUser | null; internalKey: string },
): Headers {
  const headers = new Headers();
  for (const name of SAFE_HEADERS) {
    const value = incoming.get(name);
    if (value) headers.set(name, value);
  }
  if (service === "auth") {
    for (const name of AUTH_ONLY_HEADERS) {
      const value = incoming.get(name);
      if (value) headers.set(name, value);
    }
  }
  headers.set(HEADERS.internalKey, ctx.internalKey);
  headers.set(HEADERS.requestId, ctx.requestId);
  headers.set("x-forwarded-for", ctx.clientIp);
  if (ctx.user) {
    // trusted identity: set ONLY by the gateway after checking the session
    headers.set(HEADERS.userId, ctx.user.id);
    headers.set(HEADERS.userEmail, ctx.user.email);
    headers.set(HEADERS.userName, encodeURIComponent(ctx.user.name));
    headers.set(HEADERS.userRole, ctx.user.role);
  }
  return headers;
}

export async function forward(
  request: Request,
  service: ServiceName,
  headers: Headers,
): Promise<Response> {
  const url = new URL(request.url);
  const target = `${TARGETS[service]}${url.pathname}${url.search}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual", // let the browser follow Better Auth redirects (Google sign-in)
    });
  } catch {
    throw new AppError("BAD_GATEWAY", `${service}-service is unavailable`);
  }

  // copy the response; drop hop-by-hop headers
  const out = new Headers(upstream.headers);
  out.delete("content-encoding");
  out.delete("content-length");
  out.delete("transfer-encoding");
  out.delete("connection");
  return new Response(upstream.body, { status: upstream.status, headers: out });
}
