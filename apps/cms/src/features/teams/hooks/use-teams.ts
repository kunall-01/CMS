import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/app/store/root-store";
import type { TeamRole } from "@/data/models/team/team.model";
import { teamRepository } from "@/data/repositories/team/team.repository";
import { errorMessage } from "@/lib/exceptions/app-error";
import { teamSelected } from "../store/team.store";

export const teamKeys = {
  all: ["teams"] as const,
  detail: (id: string) => ["teams", id] as const,
  members: (id: string) => ["teams", id, "members"] as const,
};

export function useTeams() {
  return useQuery({ queryKey: teamKeys.all, queryFn: teamRepository.list });
}

/**
 * The team picked in the sidebar. Falls back to the first team
 * when nothing is selected or the saved team is gone.
 */
export function useCurrentTeam() {
  const dispatch = useAppDispatch();
  const selectedId = useAppSelector((s) => s.teamUi.selectedTeamId);
  const { data: teams, isLoading, error, refetch } = useTeams();

  const team = teams?.find((t) => t.id === selectedId) ?? teams?.[0] ?? null;

  useEffect(() => {
    if (team && team.id !== selectedId) dispatch(teamSelected(team.id));
  }, [team, selectedId, dispatch]);

  return {
    team,
    teams: teams ?? [],
    isLoading,
    error,
    refetch,
    select: (id: string) => dispatch(teamSelected(id)),
  };
}

export function useTeamDetails(teamId: string) {
  const team = useQuery({ queryKey: teamKeys.detail(teamId), queryFn: () => teamRepository.get(teamId) });
  const members = useQuery({
    queryKey: teamKeys.members(teamId),
    queryFn: () => teamRepository.members(teamId),
  });
  return { team, members };
}

export function useTeamMembers(teamId: string | undefined) {
  return useQuery({
    queryKey: teamKeys.members(teamId ?? "none"),
    queryFn: () => teamRepository.members(teamId!),
    enabled: Boolean(teamId),
  });
}

export function useTeamActions(teamId?: string) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: teamKeys.all });

  const createTeam = useMutation({
    mutationFn: teamRepository.create,
    onSuccess: (team) => {
      toast.success(`Team "${team.name}" created`);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const addMember = useMutation({
    mutationFn: (v: { userId: string; role: TeamRole }) =>
      teamRepository.addMember(teamId!, v.userId, v.role),
    onSuccess: () => {
      toast.success("Member added");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const changeRole = useMutation({
    mutationFn: (v: { userId: string; role: TeamRole }) =>
      teamRepository.changeRole(teamId!, v.userId, v.role),
    onSuccess: () => {
      toast.success("Role updated");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const removeMember = useMutation({
    mutationFn: (userId: string) => teamRepository.removeMember(teamId!, userId),
    onSuccess: () => {
      toast.success("Member removed");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const updateTeam = useMutation({
    mutationFn: (v: { name?: string; description?: string }) => teamRepository.update(teamId!, v),
    onSuccess: () => {
      toast.success("Team saved");
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return { createTeam, addMember, changeRole, removeMember, updateTeam };
}
