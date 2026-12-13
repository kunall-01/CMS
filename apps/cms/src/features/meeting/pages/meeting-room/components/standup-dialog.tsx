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
import { Textarea } from "@/components/ui/textarea";
import type { StandupInput, StandupUpdate } from "@/data/models/meeting/meeting.model";
import { standupSchema, type StandupValues } from "../../../schemas/standup.schema";

export function StandupDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existing: StandupUpdate | null;
  pending: boolean;
  onSubmit: (input: StandupInput) => void;
}) {
  const form = useForm<StandupValues>({
    resolver: zodResolver(standupSchema),
    defaultValues: { yesterday: "", today: "", blockers: "" },
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (props.open) {
      form.reset({
        yesterday: props.existing?.yesterday ?? "",
        today: props.existing?.today ?? "",
        blockers: props.existing?.blockers ?? "",
      });
    }
  }, [props.open, props.existing, form]);

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{props.existing ? "Edit my update" : "Post my update"}</DialogTitle>
          <DialogDescription>Three short answers. Your team sees them in the meeting room.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" noValidate onSubmit={form.handleSubmit(props.onSubmit)}>
          <FormField label="What did you finish yesterday?" htmlFor="yesterday">
            <Textarea id="yesterday" rows={2} {...form.register("yesterday")} />
          </FormField>
          <FormField label="What will you work on today?" htmlFor="today" error={errors.today?.message}>
            <Textarea id="today" rows={2} aria-invalid={Boolean(errors.today)} {...form.register("today")} />
          </FormField>
          <FormField label="Anything blocking you?" htmlFor="blockers" hint="Leave empty if nothing">
            <Textarea id="blockers" rows={2} {...form.register("blockers")} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => props.onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={props.pending}>
              {props.pending ? <Loader2 className="animate-spin" /> : null}
              {props.existing ? "Save update" : "Post update"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
