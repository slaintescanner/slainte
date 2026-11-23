import { Reveal, Section, SectionHeading } from "./section";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";
import strawberriesImage from "@/assets/keelings-strawberries.jpg.asset.json";
import wheyImage from "@/assets/kinetica-whey.jpg.asset.json";
import goldStandardImage from "@/assets/on-gold-standard-whey.jpg.asset.json";
import creamOfRiceImage from "@/assets/per4m-cream-of-rice.jpg.asset.json";
import { bandFor } from "@/services/score/thresholds";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "./irish-badge";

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
    copy: "\n",
    products: [
      {
        name: "Flahavan's Organic Porridge Oats",
        image: oatsImage,
        alt: "Flahavan's organic porridge oats bag",
        score: 82,
      },
      {
        name: "Keelings Strawberries",
        image: strawberriesImage,
        alt: "Keelings strawberries punnet",
        score: 68,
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
    copy: "\n",
    products: [
      {
        name: "Per4m Cream of Rice",
        image: creamOfRiceImage,
        alt: "Per4m Cream of Rice tub",
        score: 67,
      },
      {
        name: "Kinetica Whey Vanilla",
        image: wheyImage,
        alt: "Kinetica whey protein tub",
        score: 65,
      },
      {
        name: "Optimum Nutrition Gold Standard Whey",
        image: goldStandardImage,
        alt: "Optimum Nutrition 100% Whey Gold Standard tub",
        score: 47,
      },
    ],
  },
];

export function Categories() {
  return (
    <Section className="relative overflow-hidden">
      <SectionHeading
        title="More categories coming soon."
        copy="You deserve to know what's in the stuff you use. Everyday products contain additives that are still being evaluated for their potential effects."
      />
      <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-2">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 100} className="h-full min-w-0">
            <div className="flex h-full min-w-0 flex-col items-center rounded-[2rem] bg-card p-4 text-center shadow-soft sm:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
                {group.title}
              </p>
              {group.copy.trim() ? (
                <p className="mt-4 text-lg font-semibold leading-snug text-primary">{group.copy}</p>
              ) : null}
              <div className="mt-4 flex w-full min-w-0 flex-col gap-3 sm:mt-8">
                {group.products.map((product) => {
                  const tier = bandFor(product.score);
                  return (
                    <div
                      key={product.name}
                      className="flex w-full min-w-0 items-center gap-3 rounded-3xl bg-surface p-3 text-left sm:gap-4 sm:p-4"
                    >
                      <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background p-1.5">
                        <img
                          src={product.image.url}
                          alt={product.alt}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-extrabold leading-snug text-primary">
                          {product.name}
                        </p>
                        {isIrishProduct({ brand: product.name }) ? (
                          <IrishBadge className="mt-1.5 px-2 py-0.5 text-[11px]" />
                        ) : null}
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
