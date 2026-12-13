import type { z } from "zod";
import { env } from "@/config/env";
import { AppError } from "@/lib/exceptions/app-error";

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

let onUnauthorized: (() => void) | null = null;

/** The app registers what to do when the session expires (sign the user out). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

/**
 * Base fetch wrapper: sends the session cookie, checks `response.ok`,
 * turns error bodies into AppError and validates the response with a Zod schema.
 */
export async function request<S extends z.ZodType>(
  path: string,
  schema: S,
  options: Options = {},
): Promise<z.infer<S>> {
  const res = await send(path, options);
  const data: unknown = res.status === 204 ? null : await res.json();
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    console.error("Unexpected API response", path, parsed.error.issues);
    throw new AppError("BAD_RESPONSE", "The server sent an unexpected response", 500);
  }
  return parsed.data;
}

/** For endpoints that return nothing useful (204). */
export async function requestVoid(path: string, options: Options = {}): Promise<void> {
  await send(path, options);
}

async function send(path: string, options: Options): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${env.VITE_API_URL}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      headers: options.body !== undefined ? { "content-type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new AppError("NETWORK", "Can't reach the server. Check your connection.", 0);
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: { code: string; message: string; details?: unknown };
      message?: string; // Better Auth error shape
      code?: string;
    } | null;
    if (res.status === 401 && !path.startsWith("/api/auth")) onUnauthorized?.();
    throw new AppError(
      body?.error?.code ?? body?.code ?? "HTTP_ERROR",
      body?.error?.message ?? body?.message ?? `Request failed (${res.status})`,
      res.status,
      body?.error?.details,
    );
  }
  return res;
}
