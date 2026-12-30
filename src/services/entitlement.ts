/**
 * The one rule for who has Sláinte+, shared by the website, the phone app's server routes and
 * the members-only data functions. Browser-safe: it only reads rows it is handed.
 */
import type { PaymentsEnv } from "@/lib/payments-env";

export interface PurchaseRow {
  status: string;
  current_period_end: string | null;
  product_id: string | null;
  cancel_at_period_end: boolean | null;
  environment: string | null;
  /** Where it was bought: web or apple. */
  store?: string | null;
}

export type MembershipSummary = {
  isMember: boolean;
  isAdmin: boolean;
  plan: "yearly" | "lifetime" | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** A paid plan that will charge again unless it is cancelled. */
  renews: boolean;
};

const LIFETIME = "slainte_lifetime";

/** A purchase that still gives access: paid up, or cancelled with time left. A refunded one never does. */
export function purchaseIsLive(row: PurchaseRow, now: number): boolean {
  const future = (end: string | null) => !end || new Date(end).getTime() > now;
  return (
    (["active", "trialing", "past_due"].includes(row.status) && future(row.current_period_end)) ||
    (row.status === "canceled" && !!row.current_period_end && future(row.current_period_end))
  );
}

/**
 * Admins always have access. Everyone else needs a live purchase made in this build's own payments
 * world, so a website test purchase never unlocks the published app. An Apple test purchase does,
 * until it lapses: Apple's reviewers and TestFlight testers can only buy that way, inside the real
 * app, and nobody else can make one. `rows` are newest first.
 */
export function summariseMembership(isAdmin: boolean, rows: PurchaseRow[], env: PaymentsEnv, now = Date.now()): MembershipSummary {
  const counts = (r: PurchaseRow) => r.environment === env || (r.store === "apple" && r.environment === "sandbox" && !!r.current_period_end);
  const mine = rows.filter((r) => counts(r) && purchaseIsLive(r, now));
  // Any live yearly plan still set to charge counts, even beside a newer lifetime purchase.
  const renews = mine.some((s) => s.product_id !== LIFETIME && !s.cancel_at_period_end && s.status !== "canceled");
  if (isAdmin) return { isMember: true, isAdmin: true, plan: "lifetime", periodEnd: null, cancelAtPeriodEnd: false, renews };
  // Lifetime wins over a yearly plan held beside it.
  const live = mine.find((s) => s.product_id === LIFETIME) ?? mine[0];
  if (!live) return { isMember: false, isAdmin: false, plan: null, periodEnd: null, cancelAtPeriodEnd: false, renews: false };
  const lifetime = live.product_id === LIFETIME;
  return {
    isMember: true,
    isAdmin: false,
    plan: lifetime ? "lifetime" : "yearly",
    periodEnd: lifetime ? null : live.current_period_end,
    cancelAtPeriodEnd: !lifetime && (!!live.cancel_at_period_end || live.status === "canceled"),
    renews,
  };
}

/** The launch offer: this many paid lifetime places, shared by the website and the phone app. */
export const LIFETIME_CAP = 1000;

/** Places left in the launch offer. Gifted memberships do not use one up. */
export function lifetimePlacesLeft(paidSoFar: number): number {
  return Math.max(0, LIFETIME_CAP - paidSoFar);
}
