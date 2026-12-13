import { AppError } from "@standup/shared";

export const TASK_STATUSES = ["todo", "in_progress", "blocked", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/**
 * Allowed moves on the board:
 *   todo        -> in_progress, blocked
 *   in_progress -> todo, blocked, done
 *   blocked     -> todo, in_progress
 *   done        -> in_progress          (re-open)
 * A task cannot jump from todo straight to done, and done cannot become blocked.
 */
const TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  todo: ["in_progress", "blocked"],
  in_progress: ["todo", "blocked", "done"],
  blocked: ["todo", "in_progress"],
  done: ["in_progress"],
};

export function allowedNextStatuses(from: TaskStatus): readonly TaskStatus[] {
  return TRANSITIONS[from];
}

export function isValidTransition(from: TaskStatus, to: TaskStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Throws a 400 AppError when the move is not allowed. */
export function assertTransition(
  from: TaskStatus,
  to: TaskStatus,
  blockedReason?: string | null,
): void {
  if (from === to) throw AppError.validation(`Task is already ${to.replace("_", " ")}`);
  if (!isValidTransition(from, to)) {
    throw AppError.validation(
      `Cannot move a task from ${from.replace("_", " ")} to ${to.replace("_", " ")}`,
    );
  }
  if (to === "blocked" && !blockedReason?.trim()) {
    throw AppError.validation("Say why the task is blocked");
  }
}
