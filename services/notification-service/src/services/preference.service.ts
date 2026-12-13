import { QUEUES } from "@standup/shared";
import { emailLogRepository } from "../repositories/email-log.repository.js";
import { preferenceRepository, type Preferences } from "../repositories/preference.repository.js";
import { getBoss } from "../workers/index.js";

export const preferenceService = {
  get(userId: string) {
    return preferenceRepository.get(userId);
  },

  update(userId: string, prefs: Preferences) {
    return preferenceRepository.upsert(userId, prefs);
  },

  recentEmails() {
    return emailLogRepository.listRecent(50);
  },

  /** Admin "send digest now" button: goes through the queue like the cron job. */
  async queueDigestNow() {
    await getBoss().send(QUEUES.dailyDigest, {});
  },
};
