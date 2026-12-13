import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { PlatformRole } from "@/data/models/auth/user.model";
import type { TeamRole } from "@/data/models/team/team.model";
import { inviteRepository, peopleRepository } from "@/data/repositories/people/people.repository";
import { errorMessage } from "@/lib/exceptions/app-error";

export function usePeople(enabled = true) {
  return useQuery({ queryKey: ["people"], queryFn: peopleRepository.list, enabled });
}

export function useInvites() {
  return useQuery({ queryKey: ["invites"], queryFn: inviteRepository.list });
}

export function usePeopleActions() {
  const qc = useQueryClient();

  const invite = useMutation({
    mutationFn: (v: { email: string; platformRole: PlatformRole; teamId?: string; teamRole?: TeamRole }) =>
      inviteRepository.create(v),
    onSuccess: (inv) => {
      toast.success(`Invite sent to ${inv.email}`);
      void qc.invalidateQueries({ queryKey: ["invites"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const revoke = useMutation({
    mutationFn: inviteRepository.revoke,
    onSuccess: () => {
      toast.success("Invite revoked");
      void qc.invalidateQueries({ queryKey: ["invites"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const setRole = useMutation({
    mutationFn: (v: { userId: string; role: PlatformRole }) =>
      peopleRepository.setPlatformRole(v.userId, v.role),
    onSuccess: (u) => {
      toast.success(`${u.name} is now ${u.role === "admin" ? "a platform admin" : "a regular user"}`);
      void qc.invalidateQueries({ queryKey: ["people"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return { invite, revoke, setRole };
}
