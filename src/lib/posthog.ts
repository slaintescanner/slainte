import type posthog from "posthog-js";

/**
 * PostHog browser analytics, initialised lazily in the browser only.
 * Token and region come from the connected PostHog connector env vars.
 */
let client: typeof posthog | undefined;
let initPromise: Promise<typeof posthog | undefined> | undefined;

export function initPostHog(): Promise<typeof posthog | undefined> {
  if (typeof window === "undefined") return Promise.resolve(undefined);
  if (initPromise) return initPromise;
  initPromise = import("posthog-js")
    .then((mod) => {
      const posthogClient = mod.default;
      const token = import.meta.env["VITE_LOVABLE_CONNECTOR_POSTHOG_API_KEY"];
      if (!token) return undefined;
      const region = import.meta.env["VITE_LOVABLE_CONNECTOR_POSTHOG_REGION"] || "eu";
      const apiHost = region === "us" ? "https://us.i.posthog.com" : "https://eu.i.posthog.com";
      if (!client) {
        posthogClient.init(token, {
          api_host: apiHost,
          capture_pageview: "history_change",
          autocapture: true,
          capture_exceptions: true,
        });
        client = posthogClient;
      }
      return client;
    })
    .catch(() => undefined);
  return initPromise;
}

export function identifyPostHog(userId: string): void {
  void initPostHog().then((ph) => ph?.identify(userId));
}

export function resetPostHog(): void {
  void initPostHog().then((ph) => ph?.reset());
}
