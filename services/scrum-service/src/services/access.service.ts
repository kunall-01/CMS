import { AppError, type Caller } from "@standup/shared";
import { can, effectiveRole, type Action, type TeamRole } from "../domain/permissions.js";
import { teamRepository } from "../repositories/team.repository.js";

/**
 * Every team-scoped request goes through here first.
 * - not in the team (and not platform admin) -> 404, so other teams stay invisible
 * - in the team but role lacks the action      -> 403
 */
export const accessService = {
  async roleIn(caller: Caller, teamId: string): Promise<TeamRole> {
    const memberRole = await teamRepository.getMemberRole(teamId, caller.id);
    const role = effectiveRole(caller.platformRole, memberRole);
    if (!role) throw AppError.notFound("Team not found");
    if (caller.platformRole === "admin" && !(await teamRepository.exists(teamId))) {
      throw AppError.notFound("Team not found");
    }
    return role;
  },

  async require(caller: Caller, teamId: string, action: Action): Promise<TeamRole> {
    const role = await this.roleIn(caller, teamId);
    if (!can(role, action)) throw AppError.forbidden();
    return role;
  },
};
