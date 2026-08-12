import { Reveal, Section, SectionHeading } from "./section";

const groups = [
  {
    title: "Food",
    items: ["Protein bar", "Cereal", "Drink", "Snack"],
    copy: "Snacks, breakfast foods, ready meals and everyday food.",
  },
  {
    title: "Supplements",
    items: ["Vitamin", "Mineral", "Protein powder", "Creatine", "Peptide supplement"],
    copy: "Vitamins, minerals, protein, creatine, peptides and more.",
  },
];

export function Categories() {
  return (
    <Section>
      <SectionHeading
        title="Food and supplements."
        copy="From the food you eat to the supplements you take, Nura helps you understand what's inside."
      />
      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 100}>
            <div className="h-full rounded-[2.5rem] bg-card p-8 shadow-soft sm:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/70">
                {group.title}
              </p>
              <p className="mt-4 text-lg font-semibold leading-relaxed text-primary">
                {group.copy}
              </p>
              <ul className="mt-7 flex flex-wrap gap-2.5">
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
