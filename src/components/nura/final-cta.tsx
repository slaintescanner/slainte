import { Button } from "@/components/ui/button";
import { AppleMark } from "./logo";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function FinalCta() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="bg-surface px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto max-w-2xl text-center">
        <AppleMark className="mx-auto h-20 w-20" />
        <h2 className="mt-8 text-4xl font-extrabold text-primary sm:text-6xl">
          Know what's inside.
        </h2>
        <p className="mt-4 text-lg font-semibold text-muted-foreground">Nura is coming soon.</p>
        <Button
          onClick={openWaitlist}
          size="lg"
          className="mt-8 h-14 rounded-full px-9 text-base font-bold shadow-soft"
        >
          Join the waitlist
        </Button>
        <p className="mt-4 text-sm font-semibold text-muted-foreground">
          Be the first to try Nura.
        </p>
      </Reveal>
    </section>
  );
}
