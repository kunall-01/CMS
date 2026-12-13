import { useState, type ReactNode } from "react";
import type { TaskStatus } from "@/data/models/task/task.model";
import { STATUS_META } from "@/lib/constants/task";
import { cn } from "@/lib/utils";

type Props = {
  status: TaskStatus;
  count: number;
  /** while dragging: can the dragged card move here? null = not dragging */
  dropAllowed: boolean | null;
  onDropTask: (taskId: string) => void;
  children: ReactNode;
};

export function BoardColumn({ status, count, dropAllowed, onDropTask, children }: Props) {
  const [over, setOver] = useState(false);
  const meta = STATUS_META[status];

  return (
    <section
      aria-label={meta.label}
      onDragOver={(e) => {
        if (!dropAllowed) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/plain");
        if (id && dropAllowed) onDropTask(id);
      }}
      className={cn(
        "flex min-h-[420px] flex-col rounded-xl bg-muted/70 p-2 transition-[background-color,opacity,box-shadow]",
        dropAllowed === false && "opacity-45",
        dropAllowed === true && "ring-2 ring-dashed ring-primary/25",
        over && "bg-accent ring-primary/60",
      )}
    >
      <header className="flex items-center gap-2 px-2 pb-3 pt-2">
        <span className={cn("size-2.5 rounded-full", meta.dot)} />
        <h2 className="font-sans text-sm font-semibold tracking-normal">{meta.label}</h2>
        <span className="ml-auto rounded-full bg-card px-2 text-xs font-semibold text-muted-foreground">
          {count}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}
