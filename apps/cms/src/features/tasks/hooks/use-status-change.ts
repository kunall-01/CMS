import { useState } from "react";
import type { Task, TaskStatus } from "@/data/models/task/task.model";
import { useTaskActions } from "./use-tasks";

/**
 * Status changes with the "blocked needs a reason" step.
 * Returns `request(task, status)` plus the state for <BlockedReasonDialog />.
 */
export function useStatusChange(teamId: string | undefined) {
  const { changeStatus } = useTaskActions(teamId);
  const [pendingBlock, setPendingBlock] = useState<Task | null>(null);

  function request(task: Task, status: TaskStatus) {
    if (status === task.status) return;
    if (!task.allowedStatuses.includes(status)) return;
    if (status === "blocked") {
      setPendingBlock(task);
      return;
    }
    changeStatus.mutate({ task, status });
  }

  return {
    request,
    blockDialog: {
      taskTitle: pendingBlock?.title ?? null,
      onCancel: () => setPendingBlock(null),
      onConfirm: (reason: string) => {
        if (pendingBlock) changeStatus.mutate({ task: pendingBlock, status: "blocked", blockedReason: reason });
        setPendingBlock(null);
      },
    },
  };
}
