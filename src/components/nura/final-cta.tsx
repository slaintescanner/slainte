import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AppleMark } from "./logo";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function FinalCta() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="bg-surface px-5 py-28 sm:px-8 sm:py-40">
      <Reveal className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <AppleMark className="h-28 w-28 sm:h-36 sm:w-36" />
        <h2 className="mt-10 text-[3.75rem] font-extrabold leading-[0.95] text-primary sm:text-[7rem]">
          Know what's inside.
        </h2>
        <p className="mt-6 text-2xl font-semibold text-muted-foreground sm:text-4xl">
          Start scanning in under a minute.
        </p>
        <Button
          asChild
          size="lg"
          className="mt-10 h-16 rounded-full px-10 text-xl font-bold shadow-soft sm:h-20 sm:px-14 sm:text-2xl"
        >
          <Link to="/auth">Create your free account</Link>
        </Button>
        <button
          type="button"
          onClick={openWaitlist}
          className="mt-5 text-lg font-semibold text-muted-foreground underline underline-offset-8 sm:text-xl"
        >
          Or join the waitlist for updates
        </button>
      </Reveal>
    </section>
  );
}
