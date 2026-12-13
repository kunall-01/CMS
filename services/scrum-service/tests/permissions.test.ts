import { describe, expect, it } from "vitest";
import {
  can,
  canBeAssigned,
  canChangeTaskStatus,
  effectiveRole,
  TEAM_ROLES,
  type Action,
} from "../src/domain/permissions.js";

describe("team roles (deny by default)", () => {
  it("denies everything when the caller is not in the team", () => {
    const actions: Action[] = ["team.view", "task.create", "standup.post", "report.view"];
    for (const action of actions) {
      expect(can(null, action)).toBe(false);
      expect(can(undefined, action)).toBe(false);
    }
  });

  it("denies unknown roles", () => {
    expect(can("owner" as never, "team.view")).toBe(false);
  });

  it("only admins manage members", () => {
    expect(can("admin", "team.manage_members")).toBe(true);
    expect(can("scrum_master", "team.manage_members")).toBe(false);
    expect(can("member", "team.manage_members")).toBe(false);
    expect(can("viewer", "team.manage_members")).toBe(false);
  });

  it("scrum masters and admins create, edit and delete tasks; members and viewers cannot", () => {
    for (const action of ["task.create", "task.edit", "task.delete"] as const) {
      expect(can("admin", action)).toBe(true);
      expect(can("scrum_master", action)).toBe(true);
      expect(can("member", action)).toBe(false);
      expect(can("viewer", action)).toBe(false);
    }
  });

  it("only admins and scrum masters run the meeting", () => {
    expect(can("admin", "meeting.run")).toBe(true);
    expect(can("scrum_master", "meeting.run")).toBe(true);
    expect(can("member", "meeting.run")).toBe(false);
    expect(can("viewer", "meeting.run")).toBe(false);
  });

  it("viewers are read-only", () => {
    expect(can("viewer", "team.view")).toBe(true);
    expect(can("viewer", "report.view")).toBe(true);
    expect(can("viewer", "standup.post")).toBe(false);
    expect(can("viewer", "task.change_status_own")).toBe(false);
  });

  it("every role can view its team", () => {
    for (const role of TEAM_ROLES) expect(can(role, "team.view")).toBe(true);
  });
});

describe("effectiveRole", () => {
  it("platform admins act as team admins everywhere", () => {
    expect(effectiveRole("admin", null)).toBe("admin");
    expect(effectiveRole("admin", "viewer")).toBe("admin");
  });

  it("normal users get their membership role, or nothing", () => {
    expect(effectiveRole("user", "member")).toBe("member");
    expect(effectiveRole("user", null)).toBeNull();
  });
});

describe("canChangeTaskStatus", () => {
  const myTask = { assigneeId: "me" };
  const otherTask = { assigneeId: "someone-else" };
  const unassigned = { assigneeId: null };

  it("members may move only their own tasks", () => {
    expect(canChangeTaskStatus("member", "me", myTask)).toBe(true);
    expect(canChangeTaskStatus("member", "me", otherTask)).toBe(false);
    expect(canChangeTaskStatus("member", "me", unassigned)).toBe(false);
  });

  it("scrum masters and admins may move any task", () => {
    expect(canChangeTaskStatus("scrum_master", "me", otherTask)).toBe(true);
    expect(canChangeTaskStatus("admin", "me", unassigned)).toBe(true);
  });

  it("viewers and outsiders may not move tasks, even when assigned", () => {
    expect(canChangeTaskStatus("viewer", "me", myTask)).toBe(false);
    expect(canChangeTaskStatus(null, "me", myTask)).toBe(false);
  });
});

describe("canBeAssigned", () => {
  it("viewers and non-members cannot be given tasks", () => {
    expect(canBeAssigned("member")).toBe(true);
    expect(canBeAssigned("scrum_master")).toBe(true);
    expect(canBeAssigned("admin")).toBe(true);
    expect(canBeAssigned("viewer")).toBe(false);
    expect(canBeAssigned(null)).toBe(false);
  });
});
