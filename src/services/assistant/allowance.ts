/** The agent's daily allowance. Browser-safe: both apps read the number from here. */
export const DAILY_MESSAGES = 30;

export const DAILY_LIMIT_NOTE = `That's your ${DAILY_MESSAGES} messages for today. You can ask again tomorrow.`;

/** Today's date in Ireland, so the allowance starts again at midnight there. */
export function irishDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Dublin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
