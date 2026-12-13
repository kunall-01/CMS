import { z } from "zod";
import {
  emailLogSchema,
  preferencesSchema,
  type Preferences,
} from "@/data/models/notification/notification.model";
import { request } from "@/data/services/http-client";
import { ENDPOINTS } from "@/data/services/standup-api/endpoints";

export const notificationRepository = {
  async preferences() {
    return (await request(ENDPOINTS.preferences, z.object({ preferences: preferencesSchema })))
      .preferences;
  },

  async savePreferences(prefs: Preferences) {
    return (
      await request(ENDPOINTS.preferences, z.object({ preferences: preferencesSchema }), {
        method: "PUT",
        body: prefs,
      })
    ).preferences;
  },

  async recentEmails() {
    return (await request(ENDPOINTS.emails, z.object({ emails: z.array(emailLogSchema) }))).emails;
  },

  async runDigest() {
    await request(ENDPOINTS.runDigest, z.object({ queued: z.boolean() }), { method: "POST" });
  },
};
