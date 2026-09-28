import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/nura/header";
import { useMembership, type Membership } from "@/hooks/use-membership";

/** Page frame for Sláinte+ pages with a display-only members gate. */
export function MembersOnly({
  title,
  lead,
  back = true,
  children,
}: {
  title: string;
  lead?: string;
  back?: boolean;
  children: (membership: Membership) => ReactNode;
}) {
  const membership = useMembership();

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-10 sm:px-8">
        {back ? (
          <Link
            to="/plus"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-bold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Sláinte+
          </Link>
        ) : null}
        <h1 className="pt-8 text-center text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          {title}
        </h1>
        {lead ? (
          <p className="mx-auto max-w-2xl pt-4 text-center text-base text-muted-foreground sm:text-lg">{lead}</p>
        ) : null}
        <div className="pt-10">
          {membership.loading ? (
            <p className="text-center text-sm text-muted-foreground">Checking your membership…</p>
          ) : membership.isMember ? (
            children(membership)
          ) : (
            <Locked />
          )}
        </div>
      </main>
    </>
  );
}

function Locked() {
  return (
    <div className="mx-auto max-w-xl rounded-[2rem] border border-border bg-card p-8 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
        <Lock className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="mt-5 text-xl font-extrabold text-primary">This is part of Sláinte+</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Members get Deeper Insights, AI Shopping Assistance and Offline Scanning as each one arrives.
      </p>
      <Button asChild className="mt-6 h-12 rounded-full px-7 text-sm font-bold">
        <Link to="/premium">Become a member</Link>
      </Button>
    </div>
  );
}

/** Small "Coming soon" pill used on feature shells. */
export function ComingSoon() {
  return (
    <span className="inline-flex rounded-full bg-risk-moderate/10 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-risk-moderate">
      Coming soon
    </span>
  );
}
