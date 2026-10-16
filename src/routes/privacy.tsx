import { createFileRoute, Link } from "@tanstack/react-router";
import { SláinteLogo } from "@/components/nura/logo";

const title = "Privacy Policy: Sláinte";
const description =
  "How Sláinte handles the information you share when you create an account and use the app.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
      <Link to="/" aria-label="Sláinte home">
        <SláinteLogo />
      </Link>
      <h1 className="mt-10 text-3xl font-extrabold text-primary sm:text-4xl">Privacy</h1>
      <div className="mt-8 space-y-8 text-sm leading-snug text-muted-foreground sm:text-base">
        <p>
          This is placeholder copy. Replace it with Sláinte's full privacy policy before launch.
        </p>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">What we collect</h2>
          <p className="mt-2">
            When you create an account we store your email address and a Sláinte profile. We also keep
            the products you scan so you can revisit your history.
          </p>
        </div>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">How we use it</h2>
          <p className="mt-2">
            We use your details to run your account and show your scan history. We do not sell your
            information or share it with advertisers.
          </p>
        </div>
        <div>
          <h2 className="text-base font-extrabold text-primary sm:text-lg">Removing your details</h2>
          <p className="mt-2">
            Send us a message through the{" "}
            <Link className="font-bold text-primary underline" to="/contact">
              contact form
            </Link>{" "}
            at any time and we will remove your account and data.
          </p>
        </div>
      </div>
      <Link to="/" className="mt-14 inline-block text-sm font-bold text-primary">
        Back to home
      </Link>
    </main>
  );
}
