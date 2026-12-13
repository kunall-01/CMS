import { Loader2 } from "lucide-react";
import { useState } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Member, TeamRole } from "@/data/models/team/team.model";
import { usePeople } from "@/features/people";
import { ROLE_LABEL } from "@/lib/constants/task";

/** Add someone who already has an account. (New people are invited from the People page.) */
export function AddMemberDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: Member[];
  pending: boolean;
  onSubmit: (v: { userId: string; role: TeamRole }) => void;
}) {
  const people = usePeople(props.open);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<TeamRole>("member");
  const inTeam = new Set(props.members.map((m) => m.userId));
  const candidates = (people.data ?? []).filter((p) => !inTeam.has(p.id));

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a member</DialogTitle>
          <DialogDescription>Pick someone with a StandUp account and give them a role in this team.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <FormField label="Person" htmlFor="member-user">
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger id="member-user">
                <SelectValue placeholder={people.isLoading ? "Loading people…" : "Choose a person"} />
              </SelectTrigger>
              <SelectContent>
                {candidates.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          {!people.isLoading && candidates.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everyone is already in this team. Invite new people from the People page.</p>
          ) : null}
          <FormField label="Role in this team" htmlFor="member-role">
            <Select value={role} onValueChange={(v) => setRole(v as TeamRole)}>
              <SelectTrigger id="member-role">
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
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => props.onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!userId || props.pending}
            onClick={() => {
              props.onSubmit({ userId, role });
              setUserId("");
            }}
          >
            {props.pending ? <Loader2 className="animate-spin" /> : null}
            Add member
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
