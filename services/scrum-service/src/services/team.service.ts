import { AppError, withTransaction, type Caller } from "@standup/shared";
import { pool } from "../config/db.js";
import { authClient } from "../clients/auth.client.js";
import type { TeamRole } from "../domain/permissions.js";
import { activityRepository } from "../repositories/activity.repository.js";
import { taskRepository } from "../repositories/task.repository.js";
import { teamRepository } from "../repositories/team.repository.js";
import { accessService } from "./access.service.js";

function isUniqueViolation(err: unknown) {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";
}

export const teamService = {
  async list(caller: Caller) {
    return teamRepository.listForUser(caller.id, caller.platformRole === "admin");
  },

  async get(caller: Caller, teamId: string) {
    const role = await accessService.require(caller, teamId, "team.view");
    const team = await teamRepository.findById(teamId, caller.id);
    if (!team) throw AppError.notFound("Team not found");
    return { ...team, myRole: role };
  },

  /** Platform admins create teams (checked by route middleware). */
  async create(caller: Caller, input: { name: string; description: string }) {
    try {
      const { id } = await withTransaction(pool, async (db) => {
        const team = await teamRepository.create({ ...input, createdBy: caller.id }, db);
        await activityRepository.add(
          {
            teamId: team.id,
            actorId: caller.id,
            actorName: caller.name,
            action: "team.created",
            entityType: "team",
            entityId: team.id,
            details: { name: input.name },
          },
          db,
        );
        return team;
      });
      return this.get(caller, id);
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict("A team with this name already exists");
      throw err;
    }
  },

  async update(caller: Caller, teamId: string, input: { name?: string; description?: string }) {
    await accessService.require(caller, teamId, "team.manage_members");
    try {
      await teamRepository.update(teamId, input);
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict("A team with this name already exists");
      throw err;
    }
    return this.get(caller, teamId);
  },

  async remove(caller: Caller, teamId: string) {
    if (caller.platformRole !== "admin") throw AppError.forbidden();
    const ok = await teamRepository.remove(teamId);
    if (!ok) throw AppError.notFound("Team not found");
  },

  async listMembers(caller: Caller, teamId: string) {
    await accessService.require(caller, teamId, "team.view");
    return teamRepository.listMembers(teamId);
  },

  /** Add an existing user to the team. The name comes from auth-service, not the client. */
  async addMember(caller: Caller, teamId: string, input: { userId: string; role: TeamRole }) {
    await accessService.require(caller, teamId, "team.manage_members");
    const [user] = await authClient.getUsers([input.userId]);
    if (!user) throw AppError.notFound("User not found");

    await withTransaction(pool, async (db) => {
      await teamRepository.upsertMember(
        { teamId, userId: user.id, displayName: user.name, role: input.role },
        db,
      );
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "member.added",
          entityType: "member",
          entityId: user.id,
          details: { name: user.name, role: input.role },
        },
        db,
      );
    });
    return teamRepository.listMembers(teamId);
  },

  async changeMemberRole(caller: Caller, teamId: string, userId: string, role: TeamRole) {
    await accessService.require(caller, teamId, "team.manage_members");
    const current = await teamRepository.getMemberRole(teamId, userId);
    if (!current) throw AppError.notFound("Member not found");
    if (current === "admin" && role !== "admin" && (await teamRepository.countAdmins(teamId)) <= 1) {
      throw AppError.validation("A team needs at least one admin");
    }
    await withTransaction(pool, async (db) => {
      await teamRepository.setMemberRole(teamId, userId, role, db);
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "member.role_changed",
          entityType: "member",
          entityId: userId,
          details: { from: current, to: role },
        },
        db,
      );
    });
    return teamRepository.listMembers(teamId);
  },

  async removeMember(caller: Caller, teamId: string, userId: string) {
    await accessService.require(caller, teamId, "team.manage_members");
    await withTransaction(pool, async (db) => {
      const ok = await teamRepository.removeMember(teamId, userId, db);
      if (!ok) throw AppError.notFound("Member not found");
      await taskRepository.unassignOpenTasks(teamId, userId, db);
      await activityRepository.add(
        {
          teamId,
          actorId: caller.id,
          actorName: caller.name,
          action: "member.removed",
          entityType: "member",
          entityId: userId,
        },
        db,
      );
    });
  },

  /** Internal: called by auth-service when an invite with a team is accepted. */
  async addMemberFromInvite(input: {
    teamId: string;
    userId: string;
    role: TeamRole;
    displayName: string;
  }) {
    if (!(await teamRepository.exists(input.teamId))) throw AppError.notFound("Team not found");
    await withTransaction(pool, async (db) => {
      await teamRepository.upsertMember(input, db);
      await activityRepository.add(
        {
          teamId: input.teamId,
          actorId: input.userId,
          actorName: input.displayName,
          action: "member.joined",
          entityType: "member",
          entityId: input.userId,
          details: { role: input.role },
        },
        db,
      );
    });
  },
};
