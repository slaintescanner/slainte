import { Check } from "lucide-react";
import { Reveal, Section } from "./section";

const points = [
  {
    title: "See the red flags straight away",
    copy: "Controversial additives, artificial colours and preservatives are pulled out of the label for you.",
  },
  {
    title: "Know why each one is flagged",
    copy: "Every note is one short sentence. No nutrition degree needed.",
  },
  {
    title: "Find a cleaner option",
    copy: "Get higher scoring swaps you can actually buy in Ireland.",
  },
];

/** Additives people meet on Irish packs, with the code printed beside them. */
const leftColumn = [
  { name: "Aspartame", code: "E951" },
  { name: "Sucralose", code: "E955" },
  { name: "Acesulfame K", code: "E950" },
  { name: "Sodium nitrite", code: "E250" },
  { name: "Tartrazine", code: "E102" },
  { name: "Sunset Yellow", code: "E110" },
  { name: "BHA", code: "E320" },
  { name: "Carrageenan", code: "E407" },
];

const rightColumn = [
  { name: "Allura Red", code: "E129" },
  { name: "Brilliant Blue", code: "E133" },
  { name: "Polysorbate 80", code: "E433" },
  { name: "Potassium metabisulphite", code: "E224" },
  { name: "Glycerol", code: "E422" },
  { name: "BHT", code: "E321" },
  { name: "Monosodium glutamate", code: "E621" },
  { name: "Titanium dioxide", code: "E171" },
];

function Pill({ name, code }: { name: string; code: string }) {
  return (
    <li className="flex w-fit shrink-0 items-center gap-2.5 rounded-full bg-card py-2.5 pr-4 pl-3.5 shadow-soft">
      <span className="slainte-flag-dot size-2 shrink-0 rounded-full bg-risk-high" aria-hidden="true" />
      <span className="text-sm font-bold whitespace-nowrap text-foreground">{name}</span>
      <span className="text-xs font-semibold whitespace-nowrap text-muted-foreground">{code}</span>
    </li>
  );
}

function Column({
  items,
  direction,
  align,
}: {
  items: { name: string; code: string }[];
  direction: "up" | "down";
  align: "start" | "end";
}) {
  return (
    <div
      className={`slainte-flag-track flex flex-col ${
        direction === "up" ? "slainte-flag-up" : "slainte-flag-down"
      }`}
    >
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1}
          className={`flex flex-col gap-3 pb-3 ${
            align === "start" ? "items-start" : "items-end"
          }`}
        >
          {items.map((item) => (
            <Pill key={`${copy}-${item.code}`} name={item.name} code={item.code} />
          ))}
        </ul>
      ))}
    </div>
  );
}

export function FlaggedIngredients() {
  return (
    <Section className="overflow-hidden">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary/70">
            What the scanner catches
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
            Spot the ingredients{" "}
            <span className="rounded-xl bg-surface px-2 py-0.5 text-primary">
              you'd rather avoid
            </span>
          </h2>
          <ul className="mt-8 space-y-6">
            {points.map((point) => (
              <li key={point.title} className="flex gap-4">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-risk-free text-card">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold leading-snug text-primary">
                    {point.title}
                  </h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{point.copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120}>
          <div
            className="slainte-flag-panel h-[26rem] overflow-hidden rounded-[2rem] bg-surface p-2 sm:h-[30rem]"
            aria-label="Additives the scanner flags"
          >
            <div className="grid h-full grid-cols-2 gap-3">
              <Column items={leftColumn} direction="up" align="start" />
              <Column items={rightColumn} direction="down" align="end" />
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
