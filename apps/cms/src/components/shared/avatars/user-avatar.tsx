import { cn, initials } from "@/lib/utils";

// Six calm tints; a person always gets the same one (hash of their id).
const TINTS = [
  "bg-[#dcefe9] text-[#0e3b36]",
  "bg-[#e3e8fb] text-[#283a8f]",
  "bg-[#fbe7d6] text-[#7a3b0c]",
  "bg-[#f3e1f2] text-[#6b2468]",
  "bg-[#e6f0d8] text-[#3b5a12]",
  "bg-[#fde4e4] text-[#8a1f24]",
];

function tintFor(seed: string) {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return TINTS[Math.abs(hash) % TINTS.length];
}

type Props = {
  name: string;
  id?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

const SIZES = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
};

export function UserAvatar({ name, id, size = "sm", className }: Props) {
  return (
    <span
      title={name}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold",
        SIZES[size],
        tintFor(id ?? name),
        className,
      )}
    >
      {initials(name) || "?"}
    </span>
  );
}
