import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Preferences } from "@/data/models/notification/notification.model";
import { notificationRepository } from "@/data/repositories/notification/notification.repository";
import { errorMessage } from "@/lib/exceptions/app-error";

export function usePreferences() {
  const qc = useQueryClient();
  const prefs = useQuery({ queryKey: ["preferences"], queryFn: notificationRepository.preferences });
  const save = useMutation({
    mutationFn: notificationRepository.savePreferences,
    onMutate: (next: Preferences) => qc.setQueryData(["preferences"], next),
    onSuccess: () => toast.success("Email settings saved"),
    onError: (e) => {
      toast.error(errorMessage(e));
      void qc.invalidateQueries({ queryKey: ["preferences"] });
    },
  });
  return { prefs, save };
}
