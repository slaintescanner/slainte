import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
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
  const navigate = useNavigate();
  const blocked = !membership.loading && !membership.isMember;

  // Free users never see member pages; send them to the membership page.
  useEffect(() => {
    if (blocked) void navigate({ to: "/premium", replace: true });
  }, [blocked, navigate]);

  if (!membership.isMember) {
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-10 sm:px-8" />
      </>
    );
  }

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
        <div className="pt-10">{children(membership)}</div>
      </main>
    </>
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
