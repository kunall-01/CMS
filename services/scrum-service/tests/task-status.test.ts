import { describe, expect, it } from "vitest";
import { AppError } from "@standup/shared";
import {
  allowedNextStatuses,
  assertTransition,
  isValidTransition,
} from "../src/domain/task-status.js";

describe("task status rules", () => {
  it("allows the normal flow todo -> in_progress -> done", () => {
    expect(isValidTransition("todo", "in_progress")).toBe(true);
    expect(isValidTransition("in_progress", "done")).toBe(true);
  });

  it("does not allow skipping straight from todo to done", () => {
    expect(isValidTransition("todo", "done")).toBe(false);
    expect(() => assertTransition("todo", "done")).toThrow(AppError);
  });

  it("does not allow blocking a finished task", () => {
    expect(isValidTransition("done", "blocked")).toBe(false);
  });

  it("allows re-opening a done task", () => {
    expect(isValidTransition("done", "in_progress")).toBe(true);
  });

  it("allows unblocking", () => {
    expect(allowedNextStatuses("blocked")).toEqual(["todo", "in_progress"]);
  });

  it("requires a reason to block a task", () => {
    expect(() => assertTransition("in_progress", "blocked")).toThrow(/why/);
    expect(() => assertTransition("in_progress", "blocked", "   ")).toThrow(/why/);
    expect(() => assertTransition("in_progress", "blocked", "Waiting on API")).not.toThrow();
  });

  it("rejects a move to the same status", () => {
    expect(() => assertTransition("todo", "todo")).toThrow(/already/);
  });

  it("returns a 400 validation error", () => {
    try {
      assertTransition("todo", "done");
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).status).toBe(400);
      expect((err as AppError).code).toBe("VALIDATION_ERROR");
    }
  });
});
