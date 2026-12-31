import { createHmac, timingSafeEqual } from "crypto";

import { APPLE_LIFETIME_PRODUCT } from "@/lib/apple-offer";

import { applePurchaseMode, appleRows, appleTestAccounts, mayStartApplePurchase } from "./applePurchase";

/** RevenueCat could not be asked, so nothing about the membership was changed. */
export class ApplePurchaseUnavailable extends Error {}

type Settings = Record<string, string | undefined>;

/**
 * The server's own answer to "may this account be offered the Apple purchase?". Closed unless
 * APPLE_PURCHASE_MODE says otherwise, even with both keys in place: "sandbox" opens it for the account
 * ids in APPLE_PURCHASE_TEST_USERS only, "live" for every signed-in account. The phone is never asked.
 */
export function applePurchaseOpenFor(userId: string | null, settings: Settings = process.env): boolean {
  return mayStartApplePurchase({
    mode: applePurchaseMode(settings["APPLE_PURCHASE_MODE"]),
    testAccounts: appleTestAccounts(settings["APPLE_PURCHASE_TEST_USERS"]),
    keysReady: !!settings["REVENUECAT_SECRET_KEY"] && !!settings["REVENUECAT_IOS_PUBLIC_KEY"],
    userId,
  });
}

/**
 * Asks RevenueCat what this account owns and makes the membership rows match it. Safe to repeat: the
 * same purchase is always the same row, and a purchase that moved to another account leaves this one.
 */
export async function syncApplePurchases(userId: string): Promise<void> {
  const secret = process.env["REVENUECAT_SECRET_KEY"];
  if (!secret) throw new ApplePurchaseUnavailable("RevenueCat is not set up");
  const response = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
    headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  }).catch(() => null);
  if (!response?.ok) {
    console.error("[slainte] RevenueCat did not answer", response?.status ?? "no response");
    throw new ApplePurchaseUnavailable("RevenueCat did not answer");
  }
  const rows = appleRows(await response.json().catch(() => null));
  if (!rows) throw new ApplePurchaseUnavailable("RevenueCat's answer could not be read");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = new Date().toISOString();
  if (rows.length > 0) {
    const { error } = await supabaseAdmin.from("subscriptions").upsert(
      rows.map((r) => ({
        user_id: userId,
        store: "apple",
        stripe_subscription_id: r.key,
        stripe_customer_id: "apple",
        product_id: "slainte_lifetime",
        price_id: `apple_${APPLE_LIFETIME_PRODUCT}`,
        status: r.status,
        current_period_start: r.startedAt,
        current_period_end: r.endsAt,
        environment: r.environment,
        updated_at: now,
      })),
      { onConflict: "stripe_subscription_id" },
    );
    if (error) throw error;
  }
  // Refunded or restored into another account: RevenueCat no longer lists it here.
  const held = await supabaseAdmin.from("subscriptions").select("id, stripe_subscription_id").eq("user_id", userId).eq("store", "apple").eq("status", "active");
  if (held.error) throw held.error;
  const kept = new Set(rows.map((r) => r.key));
  const gone = held.data.filter((r) => !kept.has(r.stripe_subscription_id)).map((r) => r.id);
  if (gone.length === 0) return;
  const { error } = await supabaseAdmin.from("subscriptions").update({ status: "refunded", updated_at: now }).in("id", gone);
  if (error) throw error;
}

/** RevenueCat signs "<time>.<raw body>" with the secret shown once when signing is switched on. */
export function revenueCatSigned(body: string, header: string | null, secret: string, now = Date.now()): boolean {
  const parts = new Map((header ?? "").split(",").map((p) => [p.slice(0, p.indexOf("=")).trim(), p.slice(p.indexOf("=") + 1).trim()] as const));
  const at = parts.get("t") ?? "";
  const given = Buffer.from(parts.get("v1") ?? "");
  if (!/^\d+$/.test(at) || Math.abs(now / 1000 - Number(at)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${at}.${body}`).digest("hex"));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
