import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, BarChart3, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import phones from "@/assets/hero-phones-nature-valley.webp.asset.json";
import { Reveal } from "./section";

const points = [
  { icon: ScanLine, label: "Scan products in seconds" },
  { icon: BarChart3, label: "Get a Sláinte Score" },
  { icon: ArrowLeftRight, label: "Find better swaps" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Reveal className="text-center lg:text-left">
          <span className="inline-block rounded-xl bg-surface px-4 py-2 text-base font-extrabold text-primary sm:text-lg">
            Food Scanner
          </span>
          <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.08] text-foreground sm:text-6xl lg:text-[3.3rem] xl:text-[3.6rem]">
            <span className="relative z-10">Know what's really</span>{" "}
            <br className="hidden sm:block" />
            in{" "}
            <span className="whitespace-nowrap relative z-0 rounded-2xl bg-surface px-3 text-primary">your food.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground lg:mx-0">
            Scan any product, get a clear Sláinte Score and see what's inside. We break down the
            nutrition, ingredients, additives and processing, and show you better options.
          </p>
          <div className="mt-8 flex justify-center lg:justify-start">
            <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold shadow-soft">
              <Link to="/dashboard">Scan your first product</Link>
            </Button>
          </div>
          <ul className="mt-9 grid grid-cols-3 gap-3 text-left sm:gap-5">
            {points.map(({ icon: Icon, label }) => (
              <li key={label} className="flex min-w-0 items-center gap-2">
                <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 text-sm font-bold leading-tight text-primary">{label}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={120} className="relative">
          <div className="pointer-events-none absolute inset-x-8 inset-y-10 rounded-full bg-surface" />
          <img
            src={phones.url}
            alt="Sláinte scanning a Nature Valley protein bar, showing its score of 45 and better Irish alternatives"
            width={1463}
            height={1075}
            fetchPriority="high"
            className="relative mx-auto w-full max-w-[620px]"
          />
        </Reveal>
      </div>
    </section>
  );
}
