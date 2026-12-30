import { createServerFn } from "@tanstack/react-start";
import type Stripe from "stripe";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { paymentsEnvironment } from "@/lib/payments-env";
import { LIFETIME_PRICE_ID, isKnownPrice } from "@/lib/premium-prices";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";

type CheckoutSessionResult = { clientSecret: string } | { error: string };

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length && found.data[0]) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && customer.metadata?.['userId'] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

/** Only this site's own pages may be the place a buyer returns to. */
export function isOwnReturnUrl(returnUrl: string): boolean {
  try {
    const { protocol, hostname } = new URL(returnUrl.replace("{CHECKOUT_SESSION_ID}", "x"));
    if (hostname === "localhost") return true;
    return protocol === "https:" && /(^|\.)(tryslainte\.ie|tryslainte\.com|lovable\.app)$/.test(hostname);
  } catch {
    return false;
  }
}

export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { priceId: string; returnUrl: string }) => {
    if (typeof data.priceId !== "string" || !isKnownPrice(data.priceId)) throw new Error("Invalid priceId");
    if (typeof data.returnUrl !== "string" || !isOwnReturnUrl(data.returnUrl)) throw new Error("Invalid returnUrl");
    return { priceId: data.priceId, returnUrl: data.returnUrl };
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    // Who is buying, and whether this is a test or a live sale, are decided here, never by the browser.
    const userId = context.userId;
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : undefined;
    const environment: StripeEnv = paymentsEnvironment();
    try {
      if (data.priceId === LIFETIME_PRICE_ID) {
        const { membershipFor, lifetimePlacesOpen } = await import("@/services/membership.server");
        const membership = await membershipFor(context.supabase, userId, environment);
        if (membership.isMember && membership.plan === "lifetime") return { error: "You already have lifetime membership." };
        if ((await lifetimePlacesOpen(environment)) <= 0) return { error: "The lifetime launch offer has sold out." };
      }

      const stripe = createStripeClient(environment);

      const prices = await stripe.prices.list({ lookup_keys: [data.priceId] });
      const stripePrice = prices.data[0];
      if (!stripePrice) throw new Error("Price not found");
      const isRecurring = stripePrice.type === "recurring";

      const customerId = await resolveOrCreateCustomer(stripe, { ...(email ? { email } : {}), userId });

      let productDescription: string | undefined;
      if (!isRecurring) {
        const productId = typeof stripePrice.product === "string"
          ? stripePrice.product
          : stripePrice.product.id;
        const product = await stripe.products.retrieve(productId);
        productDescription = product.name;
      }

      const baseParams = {
        line_items: [{ price: stripePrice.id, quantity: 1 }],
        mode: isRecurring ? "subscription" : "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        customer: customerId,
        ...(!isRecurring && { payment_intent_data: { description: productDescription } }),
        metadata: { userId, priceId: data.priceId },
        ...(isRecurring && { subscription_data: { metadata: { userId } } }),
      } as Stripe.Checkout.SessionCreateParams;
      let session: Stripe.Checkout.Session;
      try {
        // Full compliance handling: Stripe handles tax, fraud, disputes and
        // transaction support for buyers in the supported countries.
        session = await stripe.checkout.sessions.create({
          ...baseParams,
          managed_payments: { enabled: true },
        } as Stripe.Checkout.SessionCreateParams);
      } catch {
        // Seller account or product not eligible: fall back to tax
        // calculation and collection only.
        session = await stripe.checkout.sessions.create({
          ...baseParams,
          automatic_tax: { enabled: true },
        });
      }

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
