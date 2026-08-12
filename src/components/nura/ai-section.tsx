import { PhoneMockup, ScoreScreen } from "./phone-mockup";
import { Reveal, Section, SectionHeading } from "./section";

const conversation = [
  { from: "user" as const, text: "Why isn't this higher?" },
  {
    from: "nura" as const,
    text: "The nutritional profile is good, but it contains more added sugar and additives than similar products.",
  },
  { from: "user" as const, text: "What would you choose instead?" },
  { from: "nura" as const, text: "I'd choose this one." },
];

export function AiSection() {
  return (
    <Section tone="card">
      <SectionHeading title="More than a score." copy="Nura explains why." />
      <div className="mt-14 grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <PhoneMockup className="max-w-[290px]">
            <ScoreScreen
              score={86}
              verdict="Good"
              product="Berry Granola"
              highlights={["Good protein", "Some added sugar", "A few additives"]}
              why="Solid overall, with more added sugar than similar products."
            />
          </PhoneMockup>
        </Reveal>

        <Reveal delay={120}>
          <div className="space-y-3">
            {conversation.map((line, index) => (
              <div
                key={index}
                className={
                  line.from === "user"
                    ? "ml-auto max-w-[85%] rounded-3xl rounded-br-lg bg-primary px-5 py-4 text-sm font-semibold text-primary-foreground sm:text-base"
                    : "max-w-[90%] rounded-3xl rounded-bl-lg bg-surface px-5 py-4 text-sm leading-relaxed text-primary sm:text-base"
                }
              >
                {line.text}
              </div>
            ))}
            <div className="flex items-center gap-4 rounded-3xl border border-border bg-background p-5">
              <span className="text-4xl font-extrabold text-primary tabular-nums">91</span>
              <div>
                <p className="text-sm font-bold text-muted-foreground">/ 100</p>
                <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-accent-foreground">
                  Nura recommendation
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
