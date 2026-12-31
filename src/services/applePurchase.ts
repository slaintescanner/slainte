/**
 * What an Apple purchase means for a membership. Pure: it reads RevenueCat's record of one person
 * and says which membership rows should exist. The server asks RevenueCat; the phone is never believed.
 */
import { APPLE_ENTITLEMENT, APPLE_LIFETIME_PRODUCT } from "@/lib/apple-offer";
import type { PaymentsEnv } from "@/lib/payments-env";

export type AppleRow = {
  /** Unique per purchase: one Apple purchase is one row, whoever holds it. */
  key: string;
  status: "active" | "refunded";
  environment: PaymentsEnv;
  startedAt: string | null;
  /** Null for a real purchase, which never ends. A test purchase lapses. */
  endsAt: string | null;
};

/**
 * Apple's reviewers and TestFlight testers buy with test accounts inside the real app, so a test
 * purchase has to open Sláinte+ there. It lapses after this many days and never uses a launch place.
 */
export const TEST_PURCHASE_DAYS = 30;

const record = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** The lifetime purchases RevenueCat holds for one person. Null when the answer is not one it gives. */
export function appleRows(answer: unknown, now = Date.now()): AppleRow[] | null {
  const root = record(answer);
  if (!root["subscriber"] || typeof root["subscriber"] !== "object") return null;
  const person = record(root["subscriber"]);
  const entitlement = record(person["entitlements"])[APPLE_ENTITLEMENT];
  const ends = record(entitlement)["expires_date"];
  // RevenueCat takes the entitlement away when Apple refunds the purchase.
  const entitled = !!entitlement && (ends === null || ends === undefined || (typeof ends === "string" && Date.parse(ends) > now));
  const bought = record(person["non_subscriptions"])[APPLE_LIFETIME_PRODUCT];
  const rows = (Array.isArray(bought) ? bought : [])
    .map(record)
    .filter((p) => typeof p["id"] === "string" && p["store"] === "app_store")
    .map((p) => ({ id: p["id"] as string, test: p["is_sandbox"] === true, at: typeof p["purchase_date"] === "string" ? p["purchase_date"] : null }))
    .sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
  return rows.map((p, i) => ({
    key: `apple_${p.id}`,
    // Bought again after a refund: only the newest purchase can be the one that still stands.
    status: entitled && i === 0 ? "active" : "refunded",
    environment: p.test ? "sandbox" : "live",
    startedAt: p.at,
    // Counted from the day it was bought, so checking again never moves the end. A test purchase with no date has ended.
    endsAt: p.test ? new Date((p.at ? Date.parse(p.at) : now - TEST_PURCHASE_DAYS * 86400000) + TEST_PURCHASE_DAYS * 86400000).toISOString() : null,
  }));
}

/** The Sláinte accounts a RevenueCat event is about. Anonymous phone ids are left out. */
export function eventAccounts(event: unknown): string[] {
  const e = record(event);
  const ids = [e["app_user_id"], e["original_app_user_id"], ...[e["aliases"], e["transferred_from"], e["transferred_to"]].flatMap((v) => (Array.isArray(v) ? v : []))];
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return [...new Set(ids.filter((v): v is string => typeof v === "string" && uuid.test(v)).map((v) => v.toLowerCase()))];
}

/** off: nobody can start a purchase. sandbox: only the named test accounts. live: any signed-in account. */
export type ApplePurchaseMode = "off" | "sandbox" | "live";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Anything but an exact "sandbox" or "live" is off, so a missing or mistyped setting never opens buying. */
export function applePurchaseMode(raw: string | undefined): ApplePurchaseMode {
  const mode = (raw ?? "").trim().toLowerCase();
  return mode === "sandbox" || mode === "live" ? mode : "off";
}

/** The test accounts named in the setting, by account id only. Anything that is not an id is dropped. */
export function appleTestAccounts(raw: string | undefined): Set<string> {
  return new Set((raw ?? "").split(/[\s,]+/).filter((v) => UUID.test(v)).map((v) => v.toLowerCase()));
}

/**
 * Whether this account may be offered the Apple purchase. It only decides who can start one: a
 * purchase that was already made is still checked, restored and refunded whatever this says.
 */
export function mayStartApplePurchase(gate: { mode: ApplePurchaseMode; testAccounts: Set<string>; keysReady: boolean; userId: string | null }): boolean {
  if (!gate.keysReady || !gate.userId) return false;
  if (gate.mode === "live") return true;
  return gate.mode === "sandbox" && gate.testAccounts.has(gate.userId.toLowerCase());
}
