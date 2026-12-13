import type { Pool } from "@standup/shared";
import { pool } from "../config/db.js";

export type InviteRow = {
  id: string;
  email: string;
  platform_role: "admin" | "user";
  team_id: string | null;
  team_role: string | null;
  invited_by_name: string;
  created_at: Date;
  expires_at: Date;
  accepted_at: Date | null;
  revoked_at: Date | null;
};

const COLUMNS = `id, email, platform_role, team_id, team_role, invited_by_name,
                 created_at, expires_at, accepted_at, revoked_at`;

/** The only place with SQL for invites. */
export function createInviteRepository(db: Pool = pool) {
  return {
    async list(): Promise<InviteRow[]> {
      const { rows } = await db.query<InviteRow>(
        `SELECT ${COLUMNS} FROM invites ORDER BY created_at DESC LIMIT 200`,
      );
      return rows;
    },

    async create(input: {
      email: string;
      tokenHash: string;
      platformRole: "admin" | "user";
      teamId: string | null;
      teamRole: string | null;
      invitedBy: string | null;
      invitedByName: string;
      expiresAt: Date;
    }): Promise<InviteRow> {
      const { rows } = await db.query<InviteRow>(
        `INSERT INTO invites (email, token_hash, platform_role, team_id, team_role,
                              invited_by, invited_by_name, expires_at)
         VALUES (lower($1), $2, $3, $4, $5, $6, $7, $8)
         RETURNING ${COLUMNS}`,
        [
          input.email,
          input.tokenHash,
          input.platformRole,
          input.teamId,
          input.teamRole,
          input.invitedBy,
          input.invitedByName,
          input.expiresAt,
        ],
      );
      return rows[0]!;
    },

    /** Open = not accepted, not revoked (may still be expired). */
    async findOpenByEmail(email: string): Promise<InviteRow | null> {
      const { rows } = await db.query<InviteRow>(
        `SELECT ${COLUMNS} FROM invites
         WHERE lower(email) = lower($1) AND accepted_at IS NULL AND revoked_at IS NULL`,
        [email],
      );
      return rows[0] ?? null;
    },

    async findOpenByTokenHash(tokenHash: string): Promise<InviteRow | null> {
      const { rows } = await db.query<InviteRow>(
        `SELECT ${COLUMNS} FROM invites
         WHERE token_hash = $1 AND accepted_at IS NULL AND revoked_at IS NULL`,
        [tokenHash],
      );
      return rows[0] ?? null;
    },

    async markAccepted(id: string): Promise<void> {
      await db.query(`UPDATE invites SET accepted_at = now() WHERE id = $1`, [id]);
    },

    async revoke(id: string): Promise<boolean> {
      const result = await db.query(
        `UPDATE invites SET revoked_at = now()
         WHERE id = $1 AND accepted_at IS NULL AND revoked_at IS NULL`,
        [id],
      );
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export const inviteRepository = createInviteRepository();
