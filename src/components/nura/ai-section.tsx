import { PhoneMockup } from "./phone-mockup";
import { AiPhoneDemo } from "./ai-phone-demo";
import { Reveal, Section, SectionHeading } from "./section";
import { Mascot } from "./mascot";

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
      <SectionHeading title="More than a score." copy="Sláinte explains why." />
      <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <PhoneMockup className="max-w-[290px]">
            <AiPhoneDemo />
          </PhoneMockup>
        </Reveal>

        <Reveal delay={120}>
          <div className="space-y-3">
            {conversation.map((line, index) => (
              <div
                key={index}
                className={
                  line.from === "user"
                    ? "ml-auto max-w-[88%] rounded-3xl rounded-br-lg bg-primary px-5 py-3 text-sm font-semibold leading-snug text-primary-foreground sm:text-base"
                    : "max-w-[92%] rounded-3xl rounded-bl-lg bg-surface px-5 py-3 text-sm leading-snug text-primary sm:text-base"
                }
              >
                {line.text}
              </div>
            ))}
            <div className="flex items-center gap-4 rounded-3xl border border-border bg-background px-6 py-5 text-left">
              <span className="text-4xl font-extrabold leading-none text-primary tabular-nums">
                91
              </span>
              <div>
                <p className="text-xs font-bold text-muted-foreground">/ 100</p>
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-accent-foreground">
                  Sláinte recommendation
                </p>
              </div>
            </div>

            <div className="-mb-16 hidden pl-6 pt-2 sm:flex">
              <Mascot
                character="broccoli"
                bubble="Here's the better pick"
                connector
                size={84}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
