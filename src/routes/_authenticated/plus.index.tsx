import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MembersOnly, ComingSoon } from "@/components/nura/members-only";
import { PREMIUM_FEATURES } from "@/lib/premium";

const TEXT = "Sláinte+ members area";
const DESC = "Your Sláinte+ features and membership details.";

export const Route = createFileRoute("/_authenticated/plus/")({
  head: () => ({
    meta: [
      { title: `${TEXT} | Sláinte` },
      { name: "description", content: DESC },
      { property: "og:title", content: `${TEXT} | Sláinte` },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PlusHome,
});

const features = PREMIUM_FEATURES.filter((f) => f.to);

function PlusHome() {
  return (
    <MembersOnly title="Sláinte+" lead="Everything that comes with your membership." back={false}>
      {(m) => (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            {features.map((f) => (
              <Link
                key={f.title}
                to={f.to!}
                className="group flex flex-col items-center rounded-[2rem] border border-border bg-card p-6 text-center transition-colors hover:border-accent-foreground/50"
              >
                <img src={f.image} alt="" className="h-20 w-20 object-contain" loading="lazy" />
                <h2 className="mt-4 text-lg font-extrabold text-primary">{f.title}</h2>
                <p className="mt-2 text-sm leading-snug text-muted-foreground">{f.body}</p>
                <div className="mt-4">
                  {f.ready ? (
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-accent-foreground">
                      Open <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  ) : (
                    <ComingSoon />
                  )}
                </div>
              </Link>
            ))}
          </div>

          <section className="mt-12 rounded-[2rem] border border-border bg-card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-primary">Your membership</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:text-base">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="font-bold text-primary">
                  {m.isAdmin ? "Admin (full access)" : m.plan === "lifetime" ? "Lifetime launch membership" : "Yearly membership"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">
                  {m.plan === "lifetime" ? "Access" : m.cancelAtPeriodEnd ? "Ends on" : "Renews on"}
                </dt>
                <dd className="font-bold text-primary">
                  {m.plan === "lifetime" || !m.periodEnd
                    ? "For life"
                    : new Date(m.periodEnd).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" })}
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              To change or cancel billing, use the link in your payment receipt email, or{" "}
              <Link to="/contact" className="font-bold text-primary underline underline-offset-4">contact us</Link>.
            </p>
          </section>
        </>
      )}
    </MembersOnly>
  );
}
