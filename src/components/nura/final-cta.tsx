import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AppleMark } from "./logo";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function FinalCta() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="bg-surface px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <AppleMark className="h-20 w-20" />
        <h2 className="mt-8 text-4xl font-extrabold leading-[0.95] text-primary sm:text-6xl">
          Know what's inside.
        </h2>
        <p className="mt-5 text-lg font-semibold text-muted-foreground">
          Start scanning in under a minute.
        </p>
        <Button
          asChild
          size="lg"
          className="mt-8 h-14 rounded-full px-9 text-base font-bold shadow-soft"
        >
          <Link to="/auth">Create your free account</Link>
        </Button>
        <button
          type="button"
          onClick={openWaitlist}
          className="mt-4 text-sm font-semibold text-muted-foreground underline underline-offset-8 sm:text-base"
        >
          Or join the waitlist for updates
        </button>
      </Reveal>
    </section>
  );
}
