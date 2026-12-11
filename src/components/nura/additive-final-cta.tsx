import { Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdditiveFinalCta() {
  return (
    <section aria-labelledby="additive-final-title" className="bg-background px-5 pb-16 pt-8 sm:px-8 sm:pb-24">
      <div className="mx-auto max-w-6xl text-center">
        <h2 id="additive-final-title" className="text-3xl font-extrabold leading-tight tracking-tight text-primary sm:text-4xl">
          Ready to check additives for yourself?
        </h2>
        <p className="mx-auto mt-5 max-w-3xl text-lg leading-loose text-muted-foreground sm:text-xl">
          <span className="rounded-lg bg-surface px-2 py-1 font-bold text-primary">Scan a product,</span>{" "}
          see what's inside and{" "}
          <span className="rounded-lg bg-surface px-2 py-1 font-bold text-primary">make a more informed choice.</span>
        </p>
        <div className="relative mt-10 overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:mt-12 sm:rounded-[3rem] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 h-96 w-96 rounded-full bg-accent/15" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-56 -left-28 h-96 w-[34rem] rotate-12 rounded-[50%] bg-accent/15" />
          <div className="relative mx-auto max-w-3xl">
            <h3 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Understand what's in your food before you buy.
            </h3>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/90 sm:text-xl">
              Check a food or drink to see its declared additives, understand what they do and explore its Sláinte Score.
            </p>
            <Button asChild variant="secondary" size="lg" className="mt-8 h-auto min-h-14 w-full rounded-full px-6 py-4 text-base font-bold shadow-soft sm:w-auto sm:px-9 sm:text-lg">
              <Link to="/scan">
                <ScanLine aria-hidden="true" />
                Scan a product now
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="mt-4 text-sm text-primary-foreground/80">Scan a barcode or search by product name.</p>
          </div>
        </div>
      </div>
    </section>
  );
}