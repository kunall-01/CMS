import type { Pool } from "@standup/shared";
import { pool } from "../config/db.js";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "admin" | "user";
  createdAt: Date;
};

// Better Auth owns the "user" table layout (camelCase columns).
const COLUMNS = `id, name, email, image, role, "createdAt"`;

/** The only place with SQL for users. */
export function createUserRepository(db: Pool = pool) {
  return {
    async list(): Promise<UserRow[]> {
      const { rows } = await db.query<UserRow>(
        `SELECT ${COLUMNS} FROM "user" ORDER BY "createdAt" DESC LIMIT 500`,
      );
      return rows;
    },

    async findById(id: string): Promise<UserRow | null> {
      const { rows } = await db.query<UserRow>(`SELECT ${COLUMNS} FROM "user" WHERE id = $1`, [id]);
      return rows[0] ?? null;
    },

    async findByEmail(email: string): Promise<UserRow | null> {
      const { rows } = await db.query<UserRow>(
        `SELECT ${COLUMNS} FROM "user" WHERE lower(email) = lower($1)`,
        [email],
      );
      return rows[0] ?? null;
    },

    async findByIds(ids: string[]): Promise<UserRow[]> {
      if (ids.length === 0) return [];
      const { rows } = await db.query<UserRow>(
        `SELECT ${COLUMNS} FROM "user" WHERE id = ANY($1::text[])`,
        [ids],
      );
      return rows;
    },

    async setRole(id: string, role: "admin" | "user"): Promise<UserRow | null> {
      const { rows } = await db.query<UserRow>(
        `UPDATE "user" SET role = $2, "updatedAt" = now() WHERE id = $1 RETURNING ${COLUMNS}`,
        [id, role],
      );
      return rows[0] ?? null;
    },

    async countAdmins(): Promise<number> {
      const { rows } = await db.query<{ count: string }>(
        `SELECT count(*) FROM "user" WHERE role = 'admin'`,
      );
      return Number(rows[0]?.count ?? 0);
    },
  };
}

export const userRepository = createUserRepository();
