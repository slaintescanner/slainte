import { createFileRoute, Link } from "@tanstack/react-router";
import { NuraLogo } from "@/components/nura/logo";

const title = "Privacy Policy: Nura";
const description =
  "How Nura handles the information you share, including waitlist email addresses.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
      <Link to="/" aria-label="Nura home">
        <NuraLogo />
      </Link>
      <h1 className="mt-10 text-4xl font-extrabold text-primary sm:text-5xl">Privacy</h1>
      <div className="mt-8 space-y-6 text-base leading-relaxed text-muted-foreground">
        <p>
          This is placeholder copy. Replace it with Nura's full privacy policy before launch.
        </p>
        <div>
          <h2 className="text-xl font-extrabold text-primary">What we collect</h2>
          <p className="mt-2">
            If you join the waitlist we store the email address you give us, plus the date you
            joined. Nothing else is collected on this page.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-primary">How we use it</h2>
          <p className="mt-2">
            We use your email address only to tell you when Nura is available. We do not sell it or
            share it with advertisers.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-primary">Removing your details</h2>
          <p className="mt-2">
            Email{" "}
            <a className="font-bold text-primary" href="mailto:hello@nura.app">
              hello@nura.app
            </a>{" "}
            at any time and we will remove you from the waitlist.
          </p>
        </div>
      </div>
      <Link to="/" className="mt-12 inline-block text-sm font-bold text-primary">
        Back to home
      </Link>
    </main>
  );
}
