import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import { teamFormSchema, type TeamFormValues } from "../schemas/team.schema";

/** Create a team, or rename an existing one. */
export function TeamFormDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: TeamFormValues;
  pending: boolean;
  onSubmit: (values: TeamFormValues) => void;
}) {
  const form = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: { name: "", description: "" },
  });
  const { errors } = form.formState;
  const editing = Boolean(props.initial);

  useEffect(() => {
    if (props.open) form.reset(props.initial ?? { name: "", description: "" });
  }, [props.open, props.initial, form]);

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit team" : "New team"}</DialogTitle>
          <DialogDescription>
            {editing ? "Rename the team or change what it works on." : "A team has its own stand-up, board and reports."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" noValidate onSubmit={form.handleSubmit(props.onSubmit)}>
          <FormField label="Team name" htmlFor="team-name" error={errors.name?.message}>
            <Input id="team-name" autoFocus placeholder="e.g. Payments" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
          </FormField>
          <FormField label="What does this team work on?" htmlFor="team-description">
            <Textarea id="team-description" rows={3} {...form.register("description")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => props.onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={props.pending}>
              {props.pending ? <Loader2 className="animate-spin" /> : null}
              {editing ? "Save team" : "Create team"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
