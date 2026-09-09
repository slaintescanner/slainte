import { Beef, Cookie, CupSoda, Dumbbell, Gem, Pill, Wheat, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Reveal, Section, SectionHeading } from "./section";
import { Mascot } from "./mascot";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import kineticaImage from "@/assets/kinetica-chocolate.webp.asset.json";
import { bandFor } from "@/services/score/thresholds";

interface FeaturedProduct {
  name: string;
  image: { url: string };
  alt: string;
  score: number;
}

const groups: Array<{
  title: string;
  copy: string;
  items: Array<{ label: string; icon: LucideIcon }>;
  featured: FeaturedProduct;
}> = [
  {
    title: "Food",
    copy: "Snacks, breakfast foods, ready meals and everyday food.",
    items: [
      { label: "Protein bar", icon: Beef },
      { label: "Cereal", icon: Wheat },
      { label: "Drink", icon: CupSoda },
      { label: "Snack", icon: Cookie },
    ],
    featured: {
      name: "Tayto Cheese & Onion",
      image: taytoImage,
      alt: "Tayto Cheese & Onion crisps bag",
      score: 21,
    },
  },
  {
    title: "Supplements",
    copy: "Vitamins, minerals, protein, creatine, peptides and more.",
    items: [
      { label: "Vitamin", icon: Pill },
      { label: "Mineral", icon: Gem },
      { label: "Protein powder", icon: Dumbbell },
      { label: "Creatine", icon: Zap },
    ],
    featured: {
      name: "Kinetica High Protein Milkshake",
      image: kineticaImage,
      alt: "Kinetica High Protein Milkshake bottle",
      score: 34,
    },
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
        className="absolute left-6 top-6 hidden lg:block"
      />
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        {groups.map((group, index) => {
          const tier = bandFor(group.featured.score);
          return (
            <Reveal key={group.title} delay={index * 100} className="h-full">
              <div className="flex h-full flex-col items-center rounded-[2rem] bg-card p-8 text-center shadow-soft sm:p-10">
                <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
                  {group.title}
                </p>
                <p className="mt-4 text-lg font-semibold leading-snug text-primary">{group.copy}</p>
                <ul className="mt-6 flex flex-wrap justify-center gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-bold text-primary"
                    >
                      <item.icon className="h-4 w-4 text-accent-foreground" strokeWidth={2.4} />
                      {item.label}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex w-full items-center gap-4 rounded-3xl bg-surface p-4 text-left">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background p-1.5">
                    <img
                      src={group.featured.image.url}
                      alt={group.featured.alt}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-primary">
                      {group.featured.name}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                      <span className={`inline-block h-2.5 w-2.5 rounded-full bg-current ${tier.text}`} />
                      {group.featured.score}/100 · {tier.band}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
