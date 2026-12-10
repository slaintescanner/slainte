import milkCarton from "@/assets/steps/milk-carton.webp";
import carrotScore from "@/assets/steps/carrot-score.webp";
import potatoMagnify from "@/assets/steps/potato-magnify.webp";
import { Reveal, Section } from "./section";

const steps: Array<{ number: string; title: string; copy: string; image: string }> = [
  { number: "01", title: "Scan your food", copy: "Point your camera at a barcode\nand discover what's really inside\nthe products you buy.", image: milkCarton },
  { number: "02", title: "Understand your score", copy: "Get a Sláinte Score out of 100.\nWith a clear breakdown of nutrition,\ningredients, additives and processing.", image: carrotScore },
  { number: "03", title: "Discover better swaps", copy: "Not happy with the score?\nFind higher scoring alternatives\nand see exactly why they score better.", image: potatoMagnify },
];

export function Steps() {
  return (
    <Section tone="card" className="relative overflow-hidden pt-6 sm:pt-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
          How the Sláinte scanner actually works
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Scan a product and get an instant Sláinte Score from 0 to 100.
        </p>
      </Reveal>
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal key={step.number} delay={index * 90} className="h-full">
            <div className="flex h-full flex-col items-center rounded-3xl bg-surface p-7 text-center">
              <span className="flex h-20 w-20 items-center justify-center">
                <img src={step.image} alt="" aria-hidden loading="lazy" width={816} height={816} className="h-20 w-20 object-contain" />
              </span>
              <span className="mt-4 text-sm font-extrabold tracking-[0.2em] text-accent-foreground/70">
                {step.number}
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-primary">{step.title}</h3>
              <p className="mt-4 text-sm leading-snug text-muted-foreground">{step.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
