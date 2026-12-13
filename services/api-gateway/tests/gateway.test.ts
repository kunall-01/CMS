import { describe, expect, it } from "vitest";
import { matchRoute } from "../src/routes/route-table.js";
import { buildUpstreamHeaders } from "../src/services/proxy.service.js";

describe("route rules", () => {
  it("sends each path to the right service", () => {
    expect(matchRoute("/api/auth/sign-in/email")?.service).toBe("auth");
    expect(matchRoute("/api/teams/123/tasks")?.service).toBe("scrum");
    expect(matchRoute("/api/me/tasks")?.service).toBe("scrum");
    expect(matchRoute("/api/me")?.service).toBe("auth");
    expect(matchRoute("/api/notifications/preferences")?.service).toBe("notification");
  });

  it("requires a session for everything except sign-in and invite lookup", () => {
    expect(matchRoute("/api/auth/get-session")?.access).toBe("public");
    expect(matchRoute("/api/invites/lookup")?.access).toBe("public");
    expect(matchRoute("/api/invites")?.access).toBe("session");
    expect(matchRoute("/api/tasks/abc")?.access).toBe("session");
  });

  it("never exposes internal routes or unknown paths", () => {
    expect(matchRoute("/internal/session")).toBeNull();
    expect(matchRoute("/internal/users")).toBeNull();
    expect(matchRoute("/api/unknown")).toBeNull();
    expect(matchRoute("/api/teamsx")).toBeNull();
  });
});

describe("upstream headers", () => {
  const ctx = {
    requestId: "req-1",
    clientIp: "1.2.3.4",
    internalKey: "key-key-key-key-key",
    user: { id: "real-user", name: "Asha Admin", email: "a@x.dev", role: "user" as const },
  };

  it("drops identity headers sent by the client (no spoofing)", () => {
    const incoming = new Headers({
      "x-user-id": "attacker",
      "x-user-role": "admin",
      "x-internal-key": "guess",
      "content-type": "application/json",
    });
    const out = buildUpstreamHeaders(incoming, "scrum", ctx);
    expect(out.get("x-user-id")).toBe("real-user");
    expect(out.get("x-user-role")).toBe("user");
    expect(out.get("x-internal-key")).toBe(ctx.internalKey);
    expect(out.get("content-type")).toBe("application/json");
  });

  it("forwards cookies only to auth-service", () => {
    const incoming = new Headers({ cookie: "session=abc", authorization: "Bearer t" });
    expect(buildUpstreamHeaders(incoming, "scrum", ctx).get("cookie")).toBeNull();
    expect(buildUpstreamHeaders(incoming, "scrum", ctx).get("authorization")).toBeNull();
    expect(buildUpstreamHeaders(incoming, "auth", ctx).get("cookie")).toBe("session=abc");
  });

  it("sends no identity for anonymous requests", () => {
    const out = buildUpstreamHeaders(new Headers(), "auth", { ...ctx, user: null });
    expect(out.get("x-user-id")).toBeNull();
  });
});
