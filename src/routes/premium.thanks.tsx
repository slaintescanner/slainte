import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

const title = "Welcome to Sláinte+";
const description = "Your Sláinte+ membership is set up. Thank you for supporting the work.";

export const Route = createFileRoute("/premium/thanks")({
  head: () => pageHead({ title, description, path: "/premium/thanks" }),
  validateSearch: (search: Record<string, unknown>): { session_id?: string } =>
    typeof search['session_id'] === "string" ? { session_id: search['session_id'] } : {},
  component: ThanksPage,
});

function ThanksPage() {
  const { session_id: sessionId } = Route.useSearch();

  return (
    <PageShell>
      <Section className="pt-16 sm:pt-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-extrabold leading-tight text-primary sm:text-5xl">
            {sessionId ? "You are a member" : "Nothing to show yet"}
          </h1>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {sessionId
              ? "Thank you. Your membership is being set up and appears on your dashboard within a moment. A receipt is on its way to your email."
              : "We could not find a payment to confirm. If you were part way through, you can start again from the membership page."}
          </p>
          <div className="mt-9 flex flex-col items-center gap-3">
            <Button asChild className="h-14 rounded-full px-10 text-base font-bold">
              <Link to="/dashboard">Go to your dashboard</Link>
            </Button>
            <Link
              to="/premium"
              className="text-sm font-bold text-muted-foreground underline transition-colors hover:text-primary"
            >
              Back to membership
            </Link>
          </div>
        </Reveal>
      </Section>
    </PageShell>
  );
}
