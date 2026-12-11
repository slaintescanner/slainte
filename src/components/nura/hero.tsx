import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import scanScreen from "@/assets/hero/hero-scan.webp.asset.json";
import scoreScreen from "@/assets/hero/hero-score.webp.asset.json";
import altsScreen from "@/assets/hero/hero-alts.webp.asset.json";
import { Reveal } from "./section";

// Each phone screen, in the order the product flow tells its story:
// scan the pack, read the score, then see the better options.
const screens = [
  {
    src: scanScreen.url,
    alt: "Sláinte scanner camera view finding a Nature Valley protein bar on a supermarket shelf",
  },
  {
    src: scoreScreen.url,
    alt: "Nature Valley Protein Peanut with a Sláinte Score of 45 out of 100, Poor, and its protein, carbs and fat figures",
  },
  {
    src: altsScreen.url,
    alt: "Better alternatives screen listing four higher scoring Irish protein snacks",
  },
];

// Static fan: score in front, scan on the left, alternatives on the right.
const slots = [
  { screen: screens[0]!, className: "left-[8%] w-[31%] h-[80%] z-20 -rotate-6" },
  { screen: screens[2]!, className: "right-[8%] w-[31%] h-[80%] z-20 rotate-6" },
  { screen: screens[1]!, className: "left-1/2 -translate-x-1/2 w-[36%] h-[96%] z-30" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Reveal className="text-center lg:text-left">
          <span className="inline-block rounded-xl bg-surface px-4 py-2 text-base font-extrabold text-primary sm:text-lg">
            The Food Scanner for Ireland
          </span>
          <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.1] text-primary sm:text-6xl lg:text-[3.3rem] xl:text-[3.6rem]">
            Know what's really{" "}
            <br className="hidden sm:block" />
            in{" "}
            <span className="whitespace-nowrap">your food.</span>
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
        </Reveal>
        <Reveal delay={120} className="relative">
          <div className="relative mx-auto aspect-[1463/1075] w-full max-w-[660px]">
            <div className="pointer-events-none absolute inset-x-8 inset-y-10 rounded-full bg-surface" />
            {slots.map((slot) => (
              <img
                key={slot.screen.src}
                src={slot.screen.src}
                alt={slot.screen.alt}
                fetchPriority="high"
                className={cn(
                  "absolute top-1/2 -translate-y-1/2 object-contain drop-shadow-xl",
                  slot.className,
                )}
              />
            ))}
          </div>
        </Reveal>
        <Reveal delay={120} className="relative">
          <div className="relative mx-auto aspect-[1463/1075] w-full max-w-[660px]">
            <div className="pointer-events-none absolute inset-x-8 inset-y-10 rounded-full bg-surface" />
            {slots.map((slot) => (
              <div
                key={slot.key}
                className={cn("absolute top-1/2 -translate-y-1/2", slot.className)}
              >
                {screens.map((screen, i) => (
                  <img
                    key={screen.src}
                    src={screen.src}
                    alt={i === slot.index ? screen.alt : ""}
                    aria-hidden={i === slot.index ? undefined : true}
                    fetchPriority={i === 0 && slot.key === "center" ? "high" : undefined}
                    className={cn(
                      "absolute inset-0 m-auto h-full w-auto object-contain transition-opacity duration-700 ease-in-out",
                      i === slot.index ? "opacity-100" : "opacity-0",
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
