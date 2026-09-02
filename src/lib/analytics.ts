export type SláinteEvent =
  | "scanner_opened"
  | "camera_permission_requested"
  | "camera_permission_granted"
  | "camera_permission_denied"
  | "barcode_detected"
  | "product_lookup_started"
  | "product_found"
  | "product_not_found"
  | "product_lookup_failed"
  | "scanner_closed";

/**
 * Provider agnostic event sink. No camera frames, no images, no personal data.
 * Swap the body for a real provider later without touching call sites.
 */
export function track(event: SláinteEvent, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  const sink = (window as unknown as { nuraTrack?: (e: string, p?: unknown) => void }).nuraTrack;
  if (sink) {
    sink(event, props);
    return;
  }
  if (import.meta.env.DEV) console.info("[nura]", event, props ?? {});
}
