import { useState } from "react";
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

/** Moving a task to "blocked" needs a reason (the server enforces it too). */
export function BlockedReasonDialog(props: {
  taskTitle: string | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <Dialog
      open={props.taskTitle !== null}
      onOpenChange={(o) => {
        if (!o) {
          setReason("");
          props.onCancel();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>What's blocking it?</DialogTitle>
          <DialogDescription>
            "{props.taskTitle}" will show as blocked in the meeting room.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Waiting for API access from the platform team"
          maxLength={500}
        />
        <DialogFooter>
          <Button variant="outline" onClick={props.onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!reason.trim()}
            onClick={() => {
              props.onConfirm(reason.trim());
              setReason("");
            }}
          >
            Mark as blocked
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
