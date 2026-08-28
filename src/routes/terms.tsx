import { createFileRoute, Link } from "@tanstack/react-router";
import { NuraLogo } from "@/components/nura/logo";

const title = "Terms of Use: Nura";
const description = "The terms that apply to this Nura website and the Nura waitlist.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
      <Link to="/" aria-label="Nura home">
        <NuraLogo />
      </Link>
      <h1 className="mt-10 text-3xl font-extrabold text-primary sm:text-4xl">Terms</h1>
      <div className="mt-8 space-y-8 text-sm leading-snug text-muted-foreground sm:text-base">
        <p>This is placeholder copy. Replace it with Nura's full terms before launch.</p>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">This site</h2>
          <p className="mt-2">
            Nura is not released yet. Everything shown here previews the product and may change.
            Scores shown on this page are examples.
          </p>
        </div>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">The waitlist</h2>
          <p className="mt-2">
            Joining the waitlist does not guarantee access at launch, and there is no charge for
            joining.
          </p>
        </div>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">Not medical advice</h2>
          <p className="mt-2">
            Nura gives general product information. It is not medical or dietary advice. Speak to a
            qualified professional about your health.
          </p>
        </div>
      </div>
      <Link to="/" className="mt-14 inline-block text-sm font-bold text-primary">
        Back to home
      </Link>
    </main>
  );
}
