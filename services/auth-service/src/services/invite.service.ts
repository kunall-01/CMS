import { createHash, randomBytes } from "node:crypto";
import { AppError, QUEUES, logger, type Caller, type InviteEmailJob } from "@standup/shared";
import { env } from "../config/env.js";
import { getQueue } from "../config/queue.js";
import { scrumClient } from "../clients/scrum.client.js";
import { inviteRepository, type InviteRow } from "../repositories/invite.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import type { CreateInviteInput } from "../schemas/invite.schema.js";

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function isExpired(invite: InviteRow) {
  return invite.expires_at.getTime() < Date.now();
}

function toDto(invite: InviteRow) {
  const status: "pending" | "accepted" | "revoked" | "expired" = invite.accepted_at
    ? "accepted"
    : invite.revoked_at
      ? "revoked"
      : isExpired(invite)
        ? "expired"
        : "pending";
  return {
    id: invite.id,
    email: invite.email,
    platformRole: invite.platform_role,
    teamId: invite.team_id,
    teamRole: invite.team_role,
    invitedByName: invite.invited_by_name,
    status,
    createdAt: invite.created_at.toISOString(),
    expiresAt: invite.expires_at.toISOString(),
  };
}

export const inviteService = {
  async list() {
    return (await inviteRepository.list()).map(toDto);
  },

  /** Admin invites a person. Re-inviting the same email replaces the old open invite. */
  async create(caller: Caller, input: CreateInviteInput) {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) throw AppError.conflict("This person already has an account");

    const open = await inviteRepository.findOpenByEmail(input.email);
    if (open) await inviteRepository.revoke(open.id);

    const token = randomBytes(32).toString("base64url");
    const invite = await inviteRepository.create({
      email: input.email,
      tokenHash: hashToken(token),
      platformRole: input.platformRole,
      teamId: input.teamId ?? null,
      teamRole: input.teamId ? (input.teamRole ?? "member") : null,
      invitedBy: caller.id,
      invitedByName: caller.name,
      expiresAt: new Date(Date.now() + env.INVITE_TTL_DAYS * 24 * 60 * 60 * 1000),
    });

    const job: InviteEmailJob = {
      inviteId: invite.id,
      email: invite.email,
      token,
      invitedByName: caller.name,
    };
    const queue = await getQueue();
    await queue.send(QUEUES.inviteEmail, job, { retryLimit: 5, retryBackoff: true });

    return toDto(invite);
  },

  async revoke(id: string) {
    const ok = await inviteRepository.revoke(id);
    if (!ok) throw AppError.notFound("Invite not found or already used");
  },

  /** Public: the accept-invite page shows which email the invite is for. */
  async lookup(token: string) {
    const invite = await inviteRepository.findOpenByTokenHash(hashToken(token));
    if (!invite || isExpired(invite)) throw AppError.notFound("This invite link is invalid or expired");
    return { email: invite.email, invitedByName: invite.invited_by_name };
  },

  /**
   * Called by Better Auth BEFORE any user is created (email sign-up or first Google sign-in).
   * Returns the platform role to give the new user, or throws when there is no valid invite.
   */
  async requireInviteForSignup(email: string): Promise<InviteRow> {
    const invite = await inviteRepository.findOpenByEmail(email);
    if (!invite || isExpired(invite)) {
      throw AppError.forbidden("StandUp is invite-only. Ask an admin to invite you.");
    }
    return invite;
  },

  /** Called by Better Auth AFTER the user row exists. */
  async acceptInvite(user: { id: string; email: string; name: string }) {
    const invite = await inviteRepository.findOpenByEmail(user.email);
    if (!invite) return;
    await inviteRepository.markAccepted(invite.id);
    if (invite.team_id && invite.team_role) {
      await scrumClient.addTeamMember({
        teamId: invite.team_id,
        userId: user.id,
        role: invite.team_role,
        displayName: user.name,
      });
    }
    logger.info({ userId: user.id }, "invite accepted");
  },
};
