import { randomBytes } from "node:crypto";
import { logger } from "@standup/shared";
import { auth } from "../config/auth.js";
import { pool } from "../config/db.js";
import { inviteRepository } from "../repositories/invite.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { hashToken } from "../services/invite.service.js";

/** Demo accounts for local development only. Safe to run many times. */
export const SEED_PASSWORD = "Password123!";
export const SEED_USERS = [
  { email: "admin@standup.dev", name: "Asha Admin", platformRole: "admin" as const },
  { email: "sm@standup.dev", name: "Sam Rivera", platformRole: "user" as const },
  { email: "dev1@standup.dev", name: "Dev Patel", platformRole: "user" as const },
  { email: "dev2@standup.dev", name: "Mira Shah", platformRole: "user" as const },
  { email: "viewer@standup.dev", name: "Vik Kumar", platformRole: "user" as const },
];

async function main() {
  for (const u of SEED_USERS) {
    if (await userRepository.findByEmail(u.email)) continue;

    // invite-only applies to seeds too: create the invite, then sign up
    if (!(await inviteRepository.findOpenByEmail(u.email))) {
      await inviteRepository.create({
        email: u.email,
        tokenHash: hashToken(randomBytes(32).toString("hex")),
        platformRole: u.platformRole,
        teamId: null,
        teamRole: null,
        invitedBy: null,
        invitedByName: "Seed",
        expiresAt: new Date(Date.now() + 86_400_000),
      });
    }
    await auth.api.signUpEmail({ body: { email: u.email, password: SEED_PASSWORD, name: u.name } });
    logger.info({ email: u.email }, "seeded user");
  }
  logger.info("auth-service seed done");
}

main()
  .catch((err) => {
    logger.error({ err }, "seed failed");
    process.exitCode = 1;
  })
  .finally(() => pool.end());
