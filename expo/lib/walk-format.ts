/** How the walking section says its figures. */

/** "12.4 km": kilometres to one decimal, as a week or a total is said. */
export function kmText(m: number): string {
  const km = m / 1000;
  return `${(km >= 100 ? Math.round(km) : Math.round(km * 10) / 10).toLocaleString("en-IE", { maximumFractionDigits: 1 })} km`;
}

/** An average walking stride, in metres. */
const STRIDE_M = 0.762;

/** "59,318": the steps a walked distance comes to, worked out from an average stride. */
export function stepsText(m: number): string {
  return Math.round(Math.max(0, m) / STRIDE_M).toLocaleString("en-IE");
}

/** "11:58 /km", or a dash before there is enough to say. */
export function paceText(seconds: number, metres: number): string {
  if (metres < 50 || seconds <= 0) return "–";
  const perKm = Math.round(seconds / (metres / 1000));
  if (perKm > 5999) return "–";
  return `${Math.floor(perKm / 60)}:${String(perKm % 60).padStart(2, "0")} /km`;
}

/** "56 min" or "1 h 12 min". */
export function minutesText(seconds: number): string {
  const min = Math.max(1, Math.round(seconds / 60));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today", "Yesterday" or "28 Dec". */
export function dayText(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(d)) / DAY);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString("en-IE", d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
}

/** A walk's name when the person gave it none: where it was and the time of day. */
export function defaultTitle(place: string | null | undefined, startedAt: number | string): string {
  const hour = new Date(startedAt).getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 21 ? "evening" : "night";
  return place ? `${place} ${part} walk` : `${part[0]!.toUpperCase()}${part.slice(1)} walk`;
}

export function walkTitle(w: { title: string | null; place: string | null; county: string | null; startedAt: string }): string {
  return w.title ?? defaultTitle(w.place ?? w.county, w.startedAt);
}

/** "2026-12" for grouping walks by month, in the phone's own time. */
export const monthKey = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export const dayKey = (iso: string | Date) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const monthText = (year: number, month: number) => new Date(year, month, 1).toLocaleDateString("en-IE", { month: "long", year: "numeric" });

/** "Good morning", by the phone's clock. */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
