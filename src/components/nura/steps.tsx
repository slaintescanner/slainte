import milkCarton from "@/assets/steps/milk-carton.webp";
import carrotScore from "@/assets/steps/carrot-score.webp";
import potatoMagnify from "@/assets/steps/potato-magnify.webp";
import { SCORE_BANDS } from "@/services/score/thresholds";
import { Reveal, Section } from "./section";

const steps: Array<{ number: string; title: string; copy: string; image: string }> = [
  { number: "01", title: "Scan your food", copy: "Point your camera at a barcode\nand discover what's really inside\nthe products you buy.", image: milkCarton },
  { number: "02", title: "Understand your score", copy: "Get a Sláinte Score out of 100.\nWith a clear breakdown of nutrition,\ningredients, additives and processing.", image: carrotScore },
  { number: "03", title: "Discover better swaps", copy: "Not happy with the score?\nFind higher scoring alternatives\nand see exactly why they score better.", image: potatoMagnify },
];

const widths = ["100%", "72%", "48%", "26%"];
const tones = ["bg-accent", "bg-accent/70", "bg-accent/45", "bg-primary/25"];

const levels = SCORE_BANDS.map((entry, index) => ({
  range: entry.range,
  label: entry.band,
  width: widths[index]!,
  tone: tones[index]!,
  dot: entry.fill,
  ring: entry.soft,
}));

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
      <div className="mx-auto mt-14 max-w-3xl space-y-3">
        {levels.map((level, index) => (
          <Reveal key={level.label} delay={index * 80}>
            <div className="rounded-3xl bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${level.ring}`}
                  >
                    <span className={`h-5 w-5 rounded-full ${level.dot}`} />
                  </span>
                  <span className="text-sm font-extrabold tracking-[0.16em] text-muted-foreground">
                    {level.range}
                  </span>
                </span>
                <span className="text-2xl font-extrabold text-primary">{level.label}</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-card">
                <div className={`h-full rounded-full ${level.tone}`} style={{ width: level.width }} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
