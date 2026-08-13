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
      <div className="mt-16 grid gap-5 lg:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 100} className="h-full">
            <div className="flex h-full flex-col items-center rounded-[2.5rem] bg-card p-9 text-center shadow-soft sm:p-12">
              <p className="text-xl font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70 sm:text-2xl">
                {group.title}
              </p>
              <p className="mt-5 text-2xl font-semibold leading-snug text-primary sm:text-3xl">
                {group.copy}
              </p>
              <ul className="mt-8 flex flex-wrap justify-center gap-3">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-surface px-6 py-3 text-lg font-bold text-primary sm:text-xl"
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
