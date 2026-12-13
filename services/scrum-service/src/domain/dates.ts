/** Today's date (yyyy-mm-dd) in the team's time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  // en-CA formats as yyyy-mm-dd
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}
