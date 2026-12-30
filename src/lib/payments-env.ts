export type PaymentsEnv = "sandbox" | "live";

/**
 * Which payments world this build belongs to: test in the preview, live once published. It is baked
 * into the build, so the server decides it and a browser can never ask for the other one.
 */
export function paymentsEnvironment(): PaymentsEnv {
  const token = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;
  return token?.startsWith("pk_test_") ? "sandbox" : "live";
}
