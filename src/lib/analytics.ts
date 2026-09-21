import { initPostHog } from "./posthog";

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
 * Events flow into PostHog when the connector is configured.
 */
export function track(event: SláinteEvent, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  void initPostHog().then((ph) => ph?.capture(event, props));
  if (import.meta.env.DEV) console.info("[slainte]", event, props ?? {});
}
