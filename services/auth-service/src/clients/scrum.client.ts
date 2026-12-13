import { internalHeaders, logger } from "@standup/shared";
import { env } from "../config/env.js";

/** Private call to scrum-service over /internal/* (never through the gateway). */
export const scrumClient = {
  async addTeamMember(input: {
    teamId: string;
    userId: string;
    role: string;
    displayName: string;
  }): Promise<void> {
    const res = await fetch(`${env.SCRUM_SERVICE_URL}/internal/members`, {
      method: "POST",
      headers: internalHeaders(env.INTERNAL_API_KEY),
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      logger.warn({ status: res.status, teamId: input.teamId }, "could not add invited user to team");
    }
  },
};
