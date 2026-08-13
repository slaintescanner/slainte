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
      <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <PhoneMockup className="max-w-[340px]">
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
          <div className="space-y-4">
            {conversation.map((line, index) => (
              <div
                key={index}
                className={
                  line.from === "user"
                    ? "ml-auto max-w-[88%] rounded-[2rem] rounded-br-xl bg-primary px-7 py-5 text-xl font-semibold leading-snug text-primary-foreground sm:text-2xl"
                    : "max-w-[92%] rounded-[2rem] rounded-bl-xl bg-surface px-7 py-5 text-xl leading-snug text-primary sm:text-2xl"
                }
              >
                {line.text}
              </div>
            ))}
            <div className="flex items-center justify-center gap-5 rounded-[2rem] border border-border bg-background p-7">
              <span className="text-6xl font-extrabold text-primary tabular-nums sm:text-7xl">
                91
              </span>
              <div className="text-left">
                <p className="text-lg font-bold text-muted-foreground sm:text-xl">/ 100</p>
                <p className="text-lg font-extrabold uppercase tracking-[0.16em] text-accent-foreground sm:text-xl">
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
