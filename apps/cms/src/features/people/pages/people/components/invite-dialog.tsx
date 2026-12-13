import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { FormField } from "@/components/shared/inputs/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Team, TeamRole } from "@/data/models/team/team.model";
import { ROLE_LABEL } from "@/lib/constants/task";
import { inviteFormSchema, NO_TEAM, type InviteFormValues } from "../../../schemas/invite.schema";

export function InviteDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teams: Team[];
  pending: boolean;
  onSubmit: (v: InviteFormValues) => void;
}) {
  const form = useForm<InviteFormValues>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { email: "", platformRole: "user", teamId: NO_TEAM, teamRole: "member" },
  });
  const { errors } = form.formState;
  const teamId = form.watch("teamId");

  useEffect(() => {
    if (props.open) {
      form.reset({ email: "", platformRole: "user", teamId: props.teams[0]?.id ?? NO_TEAM, teamRole: "member" });
    }
  }, [props.open, props.teams, form]);

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite someone</DialogTitle>
          <DialogDescription>
            They get an email with a sign-up link. Only invited emails can create an account.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" noValidate onSubmit={form.handleSubmit(props.onSubmit)}>
          <FormField label="Email" htmlFor="invite-email" error={errors.email?.message}>
            <Input
              id="invite-email"
              type="email"
              autoFocus
              placeholder="name@company.com"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Add to team" htmlFor="invite-team">
              <Controller
                control={form.control}
                name="teamId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="invite-team">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_TEAM}>No team for now</SelectItem>
                      {props.teams.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <FormField label="Role in team" htmlFor="invite-team-role">
              <Controller
                control={form.control}
                name="teamRole"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={teamId === NO_TEAM}>
                    <SelectTrigger id="invite-team-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(ROLE_LABEL) as TeamRole[]).map((r) => (
                        <SelectItem key={r} value={r}>
                          {ROLE_LABEL[r]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>
          <FormField
            label="Platform access"
            htmlFor="invite-platform"
            hint="Platform admins can invite people and create teams."
          >
            <Controller
              control={form.control}
              name="platformRole"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="invite-platform">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Regular user</SelectItem>
                    <SelectItem value="admin">Platform admin</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => props.onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={props.pending}>
              {props.pending ? <Loader2 className="animate-spin" /> : <Send />}
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
