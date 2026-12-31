import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero, PageShell } from "@/components/nura/page-shell";
import { Section } from "@/components/nura/section";
import { DeleteAccountForm } from "@/components/nura/delete-account-form";
import { DELETED_WITH_ACCOUNT, DELETION_PATH, KEPT_WITHOUT_YOU } from "@/lib/account-deletion";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Delete your Sláinte account";
const description =
  "Delete your Sláinte account and data in the app, or ask us to delete it without signing in. See what is removed and what is kept.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Delete your account", to: DELETION_PATH },
];

export const Route = createFileRoute("/delete-account")({
  head: () => ({
    ...pageHead({ title, description, path: DELETION_PATH }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: DeleteAccountPage,
});

const card = "rounded-[2rem] border border-border bg-background px-6 py-8 sm:px-9 sm:py-10";
const eyebrow = "text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground/70";
const heading = "mt-3 text-2xl font-extrabold leading-tight text-primary";
const list = "mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground";

function DeleteAccountPage() {
  return (
    <PageShell>
      <PageHero
        h1="Delete your Sláinte account"
        lead="Your account, your call."
        intro={
          <p>
            You can delete your account and its data yourself in the app, straight away. If you
            can't get into the app, ask us here without signing in.
          </p>
        }
      />

      <Section tone="card" className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
          <div className={card}>
            <p className={eyebrow}>In the app</p>
            <h2 className={heading}>Delete it now</h2>
            <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Open Sláinte on your iPhone or Android phone and sign in.</li>
              <li>
                Go to the <strong className="text-foreground">Me</strong> tab and scroll to the
                bottom.
              </li>
              <li>
                Tap <strong className="text-foreground">Delete account</strong>, then{" "}
                <strong className="text-foreground">Delete my account</strong> to confirm.
              </li>
            </ol>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              It is removed at once and can't be undone. If you have a yearly membership that
              renews, cancel it first, so you aren't charged for an account that is gone.
            </p>
          </div>

          <div className={card}>
            <p className={eyebrow}>Without signing in</p>
            <h2 className={heading}>Ask us to delete it</h2>
            <div className="mt-6">
              <DeleteAccountForm />
            </div>
          </div>
        </div>

        <div className="mx-auto mt-6 grid max-w-5xl gap-6 lg:grid-cols-2">
          <div className={card}>
            <h2 className="text-xl font-extrabold text-primary">What is deleted</h2>
            <ul className={list}>
              {DELETED_WITH_ACCOUNT.map((item) => (
                <li key={item.label}>{item.label}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Any Sláinte+ access ends with the account.
            </p>
          </div>
          <div className={card}>
            <h2 className="text-xl font-extrabold text-primary">What is kept</h2>
            <ul className={list}>
              {KEPT_WITHOUT_YOU.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              More detail is in our{" "}
              <Link
                to="/privacy"
                className="font-semibold text-primary underline underline-offset-4"
              >
                Privacy Policy
              </Link>
              . For anything else, use the{" "}
              <Link
                to="/contact"
                className="font-semibold text-primary underline underline-offset-4"
              >
                contact form
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
