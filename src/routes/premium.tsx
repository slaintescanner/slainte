import * as React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ComingSoon } from "@/components/nura/members-only";
import { PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { PaymentTestModeBanner } from "@/components/nura/payment-test-mode-banner";
import { StripeEmbeddedCheckout } from "@/components/nura/stripe-embedded-checkout";
import { useSession } from "@/hooks/use-session";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import {
  PREMIUM_FEATURES,
  YEARLY_PRICE_STOPS,
  DEFAULT_PRICE_INDEX,
  LIFETIME_PRICE,
  LIFETIME_PRICE_ID,
} from "@/lib/premium";

const title = "Sláinte+ membership: open pricing, you choose what you pay";
const description =
  "Become a member and support Sláinte. Pick your own yearly price from 9 euro, or take the once off lifetime launch membership.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Membership", to: "/premium" },
];

export const Route = createFileRoute("/premium")({
  head: () => ({
    ...pageHead({ title, description, path: "/premium" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: PremiumPage,
});

type Choice = { priceId: string; label: string };

function PremiumPage() {
  const { user } = useSession();
  const navigate = useNavigate();
  const [index, setIndex] = React.useState(DEFAULT_PRICE_INDEX);
  const [choice, setChoice] = React.useState<Choice | null>(null);
  const checkoutRef = React.useRef<HTMLDivElement>(null);

  const amount = YEARLY_PRICE_STOPS[index] ?? YEARLY_PRICE_STOPS[DEFAULT_PRICE_INDEX];

  const start = (next: Choice) => {
    if (!user) {
      void navigate({ to: "/auth", search: { redirect: "/premium" } });
      return;
    }
    setChoice(next);
    window.setTimeout(() => {
      checkoutRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <PageShell>
      <PaymentTestModeBanner />

      <Section className="pt-14 sm:pt-20">
        <Reveal className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Premium version
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-primary sm:text-5xl">
            Become a member, <span className="text-accent-foreground">support Sláinte</span>
          </h1>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Scanning, scores and ingredient breakdowns stay free for everyone. Membership pays for the
            product data, the research behind the scoring, and the people keeping it honest. You decide
            what that is worth to you.
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
          {PREMIUM_FEATURES.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 60}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-border bg-card px-6 py-6">
                <img
                  src={feature.image}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  width={816}
                  height={816}
                  className="h-16 w-16 shrink-0 object-contain"
                />
                <div className="text-left">
                  <h2 className="text-lg font-extrabold text-accent-foreground">{feature.title}</h2>
                  {feature.to && !feature.ready ? <div className="mt-2"><ComingSoon /></div> : null}
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">{feature.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-extrabold text-muted-foreground sm:text-3xl">
            Open pricing, cancel any time
          </h2>
          <p className="mt-5 text-5xl font-extrabold tracking-tight text-primary sm:text-6xl">
            {amount}
            <span className="text-3xl sm:text-4xl">&euro;</span>
            <span className="text-2xl font-extrabold text-muted-foreground sm:text-3xl">/year</span>
          </p>
          <p className="mt-3 text-sm font-bold text-muted-foreground">
            Slide to the amount you want to pay. Every option unlocks the same membership.
          </p>

          <div className="mt-8 max-w-md">
            <Slider
              value={[index]}
              min={0}
              max={YEARLY_PRICE_STOPS.length - 1}
              step={1}
              onValueChange={(value) => setIndex(value[0] ?? DEFAULT_PRICE_INDEX)}
              aria-label="Choose what you pay each year"
              className="h-6"
            />
            <div className="mt-3 flex justify-between text-xs font-bold text-muted-foreground">
              {YEARLY_PRICE_STOPS.map((stop) => (
                <span key={stop} className={stop === amount ? "text-primary" : undefined}>
                  {stop}&euro;
                </span>
              ))}
            </div>
          </div>

          <Button
            className="mt-9 h-14 rounded-full px-10 text-base font-bold shadow-lift transition-transform hover:scale-105"
            onClick={() =>
              start({
                priceId: `slainte_plus_yearly_${amount}`,
                label: `Sláinte+ yearly, ${amount} euro`,
              })
            }
          >
            Become a member
          </Button>
          {!user ? (
            <p className="mt-4 text-sm text-muted-foreground">
              You will be asked to sign in first, then brought straight back here.
            </p>
          ) : null}
        </Reveal>

        <Reveal className="mx-auto mt-14 max-w-3xl">
          <div className="rounded-2xl border border-border bg-card px-6 py-7 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Early supporters
            </p>
            <h3 className="mt-3 text-2xl font-extrabold text-primary">
              Lifetime Launch Membership
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-snug text-muted-foreground">
              Pay once, keep membership for life. No renewals, no price changes, and early supporters
              get the extras first.
            </p>
            <p className="mt-5 text-3xl font-extrabold text-primary">
              {LIFETIME_PRICE}
              <span className="text-xl">&euro;</span>
              <span className="text-base font-extrabold text-muted-foreground"> once off</span>
            </p>
            <Button
              variant="outline"
              className="mt-6 h-12 rounded-full px-8 text-base font-bold"
              onClick={() =>
                start({ priceId: LIFETIME_PRICE_ID, label: "Lifetime launch membership" })
              }
            >
              Get lifetime membership
            </Button>
          </div>
        </Reveal>

        <div ref={checkoutRef} className="mx-auto max-w-3xl">
          {choice && user ? (
            <div className="mt-14">
              <h3 className="text-lg font-extrabold text-primary">{choice.label}</h3>
              <StripeEmbeddedCheckout
                priceId={choice.priceId}
                returnUrl={`${window.location.origin}/premium/thanks?session_id={CHECKOUT_SESSION_ID}`}
              />
            </div>
          ) : null}
        </div>
      </Section>

      <Section tone="card">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">
            Free stays free
          </h2>
          <p className="mt-4 text-base leading-snug text-muted-foreground">
            Barcode scanning, the 0 to 100 score, ingredient breakdowns and better choices are free
            with any account, and always will be.
          </p>
          <Button asChild variant="outline" className="mt-7 h-12 rounded-full px-8 text-base font-bold">
            <Link to="/auth">Create your free account</Link>
          </Button>
        </Reveal>
      </Section>
    </PageShell>
  );
}
