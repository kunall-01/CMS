import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { StandupInput } from "@/data/models/meeting/meeting.model";
import { meetingRepository } from "@/data/repositories/meeting/meeting.repository";
import { useSession } from "@/features/auth";
import { useCurrentTeam } from "@/features/teams";
import { canManageTasks } from "@/lib/constants/task";
import { errorMessage } from "@/lib/exceptions/app-error";

export const TIMEBOX_SECONDS = 15 * 60;

/** Ticks every second while `active`. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
}

/** Page controller for the meeting room. */
export function useMeetingRoom() {
  const qc = useQueryClient();
  const { user } = useSession();
  const { team, isLoading: teamsLoading, error: teamsError } = useCurrentTeam();
  const key = ["meeting", team?.id ?? "none"];

  const room = useQuery({
    queryKey: key,
    queryFn: () => meetingRepository.room(team!.id),
    enabled: Boolean(team),
    // keep everyone's screen in sync while the meeting is live
    refetchInterval: (q) => (q.state.data?.meeting?.status === "live" ? 8000 : false),
  });

  const data = room.data;
  const meeting = data?.meeting ?? null;
  const isLive = meeting?.status === "live";
  const now = useNow(isLive);

  // speaking order: everyone who can be assigned work (viewers just watch)
  const speakers = useMemo(
    () => (data?.members ?? []).filter((m) => m.role !== "viewer"),
    [data?.members],
  );
  const [speakerIndex, setSpeakerIndex] = useState(0);
  const safeIndex = speakers.length ? Math.min(speakerIndex, speakers.length - 1) : 0;
  const speaker = speakers[safeIndex] ?? null;

  const postedIds = new Set((data?.updates ?? []).map((u) => u.userId));

  const elapsed = meeting?.startedAt
    ? Math.max(
        0,
        Math.floor(
          ((meeting.endedAt ? new Date(meeting.endedAt).getTime() : now) -
            new Date(meeting.startedAt).getTime()) /
            1000,
        ),
      )
    : 0;

  const refresh = () => void qc.invalidateQueries({ queryKey: ["meeting"] });

  const start = useMutation({
    mutationFn: () => meetingRepository.start(team!.id),
    onSuccess: () => {
      toast.success("Stand-up started. 15 minutes on the clock.");
      setSpeakerIndex(0);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const end = useMutation({
    mutationFn: () => meetingRepository.end(team!.id),
    onSuccess: () => {
      toast.success("Stand-up ended");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const postUpdate = useMutation({
    mutationFn: (input: StandupInput) => meetingRepository.postStandup(team!.id, input),
    onSuccess: () => {
      toast.success("Update posted");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const myRole = data?.myRole ?? team?.myRole ?? null;

  return {
    team,
    room,
    isLoading: teamsLoading || room.isLoading,
    error: teamsError ?? room.error,
    meeting,
    isLive,
    elapsed,
    speakers,
    speaker,
    speakerIndex: safeIndex,
    postedIds,
    myUpdate: data?.updates.find((u) => u.userId === user?.id) ?? null,
    updateFor: (userId: string) => data?.updates.find((u) => u.userId === userId) ?? null,
    tasksFor: (userId: string) =>
      (data?.tasks ?? []).filter((t) => t.assigneeId === userId && t.status !== "done"),
    blocked: (data?.tasks ?? []).filter((t) => t.status === "blocked"),
    members: data?.members ?? [],
    canRun: canManageTasks(myRole),
    canPost: myRole !== null && myRole !== "viewer",
    goTo: setSpeakerIndex,
    next: () => setSpeakerIndex((i) => (speakers.length ? (i + 1) % speakers.length : 0)),
    prev: () =>
      setSpeakerIndex((i) => (speakers.length ? (i - 1 + speakers.length) % speakers.length : 0)),
    start,
    end,
    postUpdate,
  };
}
