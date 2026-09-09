import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AppleMark } from "./logo";
import { Reveal } from "./section";
import { Mascot } from "./mascot";

export function FinalCta() {
  return (
    <section className="bg-surface px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <div className="flex items-end gap-3">
          <AppleMark className="h-20 w-20" />
          <Mascot character="bottle" size={76} className="hidden sm:block" />
        </div>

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
          <Link to="/dashboard">Scan your first product</Link>
        </Button>
      </Reveal>
    </section>
  );
}
