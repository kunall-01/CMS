import { useMemo, useState } from "react";
import type { Task, TaskStatus } from "@/data/models/task/task.model";
import { useSession } from "@/features/auth";
import { useCurrentTeam, useTeamMembers } from "@/features/teams";
import { canManageTasks, STATUS_ORDER } from "@/lib/constants/task";
import { useStatusChange } from "./use-status-change";
import { useTaskActions, useTeamTasks } from "./use-tasks";

export type AssigneeFilter = "all" | "mine" | "unassigned" | (string & {});

/** Page controller for the task board: data, filters, drag state and actions. */
export function useTaskBoard() {
  const { user } = useSession();
  const { team, isLoading: teamsLoading, error: teamsError } = useCurrentTeam();
  const tasksQuery = useTeamTasks(team?.id);
  const membersQuery = useTeamMembers(team?.id);
  const actions = useTaskActions(team?.id);
  const status = useStatusChange(team?.id);

  const [search, setSearch] = useState("");
  const [assignee, setAssignee] = useState<AssigneeFilter>("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);

  const canManage = canManageTasks(team?.myRole);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (tasksQuery.data ?? []).filter((t) => {
      if (q && !t.title.toLowerCase().includes(q)) return false;
      if (assignee === "mine") return t.assigneeId === user?.id;
      if (assignee === "unassigned") return t.assigneeId === null;
      if (assignee !== "all") return t.assigneeId === assignee;
      return true;
    });
  }, [tasksQuery.data, search, assignee, user?.id]);

  const columns = useMemo(
    () =>
      STATUS_ORDER.map((s) => ({ status: s, tasks: filtered.filter((t) => t.status === s) })),
    [filtered],
  );

  const dragging = tasksQuery.data?.find((t) => t.id === draggingId) ?? null;

  /** Can the signed-in user move this card? (members: only their own) */
  const canMove = (task: Task) => canManage || (team?.myRole === "member" && task.assigneeId === user?.id);

  return {
    team,
    isLoading: teamsLoading || tasksQuery.isLoading,
    error: teamsError ?? tasksQuery.error,
    refetch: tasksQuery.refetch,
    members: membersQuery.data ?? [],
    columns,
    total: tasksQuery.data?.length ?? 0,
    canManage,
    canMove,
    filters: { search, setSearch, assignee, setAssignee },
    drag: {
      dragging,
      start: (task: Task) => setDraggingId(task.id),
      end: () => setDraggingId(null),
      allowedInto: (s: TaskStatus) =>
        dragging ? dragging.status === s || dragging.allowedStatuses.includes(s) : null,
      drop: (taskId: string, to: TaskStatus) => {
        const task = tasksQuery.data?.find((t) => t.id === taskId);
        setDraggingId(null);
        if (task) status.request(task, to);
      },
    },
    blockDialog: status.blockDialog,
    dialog: {
      creating,
      editing,
      openCreate: () => setCreating(true),
      openEdit: (task: Task) => canManage && setEditing(task),
      close: () => {
        setCreating(false);
        setEditing(null);
      },
    },
    actions,
  };
}
