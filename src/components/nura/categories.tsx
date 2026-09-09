import { Reveal, Section, SectionHeading } from "./section";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";
import strawberriesImage from "@/assets/keelings-strawberries.jpg.asset.json";
import wheyImage from "@/assets/kinetica-whey.jpg.asset.json";
import creatineImage from "@/assets/kinetica-creatine.jpg.asset.json";
import oatgainImage from "@/assets/kinetica-oatgain.jpg.asset.json";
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
  products: FeaturedProduct[];
}> = [
  {
    title: "Food",
    copy: "Snacks, breakfast foods, ready meals and everyday food.",
    products: [
      {
        name: "Keelings Strawberries",
        image: strawberriesImage,
        alt: "Keelings strawberries punnet",
        score: 93,
      },
      {
        name: "Flahavan's Organic Porridge Oats",
        image: oatsImage,
        alt: "Flahavan's organic porridge oats bag",
        score: 79,
      },
      {
        name: "Tayto Cheese & Onion",
        image: taytoImage,
        alt: "Tayto Cheese & Onion crisps bag",
        score: 21,
      },
    ],
  },
  {
    title: "Supplements",
    copy: "Vitamins, minerals, protein, creatine, peptides and more.",
    products: [
      {
        name: "Kinetica Whey Protein",
        image: wheyImage,
        alt: "Kinetica whey protein tub",
        score: 75,
      },
      {
        name: "Kinetica Creatine",
        image: creatineImage,
        alt: "Kinetica creatine monohydrate tub",
        score: 75,
      },
      {
        name: "Kinetica Oatgain",
        image: oatgainImage,
        alt: "Kinetica Oatgain carbohydrate powder tub",
        score: 57,
      },
    ],
  },
];

export function Categories() {
  return (
    <Section className="relative overflow-hidden">
      <SectionHeading
        title="Food and supplements."
        copy="From the food you eat to the supplements you take, Sláinte helps you understand what's inside."
      />
      <div className="mt-12 grid gap-4 lg:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 100} className="h-full">
            <div className="flex h-full flex-col items-center rounded-[2rem] bg-card p-8 text-center shadow-soft sm:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
                {group.title}
              </p>
              <p className="mt-4 text-lg font-semibold leading-snug text-primary">{group.copy}</p>
              <div className="mt-8 flex w-full flex-col gap-3">
                {group.products.map((product) => {
                  const tier = bandFor(product.score);
                  return (
                    <div
                      key={product.name}
                      className="flex w-full items-center gap-4 rounded-3xl bg-surface p-4 text-left"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background p-1.5">
                        <img
                          src={product.image.url}
                          alt={product.alt}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-primary">
                          {product.name}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                          <span
                            className={`inline-block h-2.5 w-2.5 rounded-full bg-current ${tier.text}`}
                          />
                          {product.score}/100 · {tier.band}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
