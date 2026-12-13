const dayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const longDay = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

/** "2026-12-15" -> "15 Dec" */
export function formatDay(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return dayFormat.format(new Date(y!, m! - 1, d!));
}

/** "2026-12-15" -> "Tuesday, 15 December" */
export function formatLongDay(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return longDay.format(new Date(y!, m! - 1, d!));
}

export function formatTime(iso: string) {
  return timeFormat.format(new Date(iso));
}

/** "3 min ago", "2 h ago", "4 Dec" */
export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  return dayFormat.format(new Date(iso));
}

export function todayIso() {
  return new Intl.DateTimeFormat("en-CA").format(new Date());
}

export function isOverdue(dueDate: string | null, status: string) {
  return Boolean(dueDate && status !== "done" && dueDate < todayIso());
}
