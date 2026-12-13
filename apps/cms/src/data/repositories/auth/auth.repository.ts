import { z } from "zod";
import { authConfigSchema, socialRedirectSchema, userSchema } from "@/data/models/auth/user.model";
import { request, requestVoid } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

/** Sign-in / session calls (Better Auth behind the gateway). */
export const authRepository = {
  async me() {
    return (await request(ENDPOINTS.me, z.object({ user: userSchema }))).user;
  },

  config() {
    return request(ENDPOINTS.auth.config, authConfigSchema);
  },

  async signInWithEmail(email: string, password: string) {
    await requestVoid(ENDPOINTS.auth.signInEmail, {
      method: "POST",
      body: { email, password },
    });
  },

  async signUpWithEmail(input: { name: string; email: string; password: string }) {
    await requestVoid(ENDPOINTS.auth.signUpEmail, { method: "POST", body: input });
  },

  /** Starts the Google redirect flow; the browser leaves the app. */
  async signInWithGoogle(callbackPath = "/") {
    const { url } = await request(ENDPOINTS.auth.signInSocial, socialRedirectSchema, {
      method: "POST",
      body: {
        provider: "google",
        callbackURL: `${window.location.origin}${callbackPath}`,
        errorCallbackURL: `${window.location.origin}/login`,
      },
    });
    window.location.assign(url);
  },

  async signOut() {
    await requestVoid(ENDPOINTS.auth.signOut, { method: "POST", body: {} });
  },
};
