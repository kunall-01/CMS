import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { bearer } from "better-auth/plugins/bearer";
import { AppError } from "@standup/shared";
import { env } from "./env.js";
import { pool } from "./db.js";
import { inviteService } from "../services/invite.service.js";

const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

/**
 * Better Auth setup.
 * - CMS: Google redirect flow + email/password, session in an HTTP-only cookie.
 * - Flutter app: Google ID token -> session token returned in `set-auth-token`,
 *   then sent as `Authorization: Bearer <token>` (bearer plugin).
 * - Invite-only: the user.create hook rejects anyone without an open invite.
 */
export const auth = betterAuth({
  appName: "StandUp",
  baseURL: env.BETTER_AUTH_URL,
  basePath: "/api/auth",
  // The gateway rate-limits /api/auth per client IP. Behind it every request
  // comes from the gateway, so Better Auth's own IP limiter would lump all users together.
  rateLimit: { enabled: false },
  secret: env.BETTER_AUTH_SECRET,
  database: pool,
  trustedOrigins: env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
        },
      }
    : {},
  user: {
    additionalFields: {
      // platform role; per-team roles live in scrum-service
      role: { type: "string", defaultValue: "user", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
  },
  advanced: {
    ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
  },
  plugins: [bearer()],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          try {
            const invite = await inviteService.requireInviteForSignup(user.email);
            return { data: { ...user, role: invite.platform_role } };
          } catch (err) {
            if (err instanceof AppError) throw new APIError("FORBIDDEN", { message: err.message });
            throw err;
          }
        },
        after: async (user) => {
          await inviteService.acceptInvite(user);
        },
      },
    },
  },
});

export const isGoogleEnabled = googleEnabled;
