import { Reveal, Section, SectionHeading } from "./section";
import { Mascot } from "./mascot";

const groups = [
  {
    title: "Food",
    items: ["Protein bar", "Cereal", "Drink", "Snack"],
    copy: "Snacks, breakfast foods, ready meals and everyday food.",
  },
  {
    title: "Supplements",
    items: ["Vitamin", "Mineral", "Protein powder", "Creatine"],
    copy: "Vitamins, minerals, protein, creatine, peptides and more.",
  },
];

export function Categories() {
  return (
    <Section className="relative overflow-hidden">
      <SectionHeading
        title="Food and supplements."
        copy="From the food you eat to the supplements you take, Sláinte helps you understand what's inside."
      />
      <Mascot
        character="carrot"
        size={98}
        className="absolute left-1 top-8 hidden lg:block"
      />
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 100} className="h-full">
            <div className="flex h-full flex-col items-center rounded-[2rem] bg-card p-8 text-center shadow-soft sm:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
                {group.title}
              </p>
              <p className="mt-4 text-lg font-semibold leading-snug text-primary">{group.copy}</p>
              <ul className="mt-6 flex flex-wrap justify-center gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-surface px-4 py-2 text-sm font-bold text-primary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
