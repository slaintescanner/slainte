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
  | "scanner_closed"
  | "protein_calculator_viewed"
  | "protein_calculator_started"
  | "protein_calculator_completed"
  | "protein_food_example_clicked"
  | "protein_scanner_cta_clicked"
  | "protein_methodology_clicked"
  | "protein_article_50_percent"
  | "protein_article_90_percent";

/**
 * Provider agnostic event sink. No camera frames, no images, no personal data.
 * Events flow into PostHog when the connector is configured.
 */
export function track(event: SláinteEvent, props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  void initPostHog().then((ph) => ph?.capture(event, props));
  if (import.meta.env.DEV) console.info("[slainte]", event, props ?? {});
}
