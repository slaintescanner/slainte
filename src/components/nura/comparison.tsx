import { Reveal, Section, SectionHeading } from "./section";
import { AppleMark } from "./logo";
import { Mascot } from "./mascot";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import keoghsImage from "@/assets/keoghs-chilli.webp.asset.json";
import { bandFor } from "@/services/score/thresholds";

const products = [
  {
    name: "Tayto Cheese & Onion",
    image: taytoImage,
    alt: "Tayto Cheese & Onion crisps bag",
    score: 21,
    recommended: false,
  },
  {
    name: "Keogh's Spicy Sweet Chilli",
    image: keoghsImage,
    alt: "Keogh's Crinkle Cut Spicy Sweet Chilli crisps bag",
    score: 49,
    recommended: true,
  },
];

export function Comparison() {
  return (
    <Section>
      <SectionHeading
        title="Better choices, made simple."
        copy="Compare products and quickly see which one scores better."
      />
      <div className="mt-8 hidden justify-center sm:flex">
        <Mascot
          character="broccoli"
          bubble="This one's the better swap"
          bubbleSide="left"
          size={88}
          flip
        />
      </div>
      <div className="mx-auto mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
        {products.map((product, index) => {
          const tier = bandFor(product.score);
          return (
            <Reveal key={product.name} delay={index * 100} className="h-full">
              <div
                className={
                  product.recommended
                    ? "flex h-full flex-col items-center rounded-[2rem] border-2 border-accent bg-card p-8 text-center shadow-lift"
                    : "flex h-full flex-col items-center rounded-[2rem] border border-border bg-card p-8 text-center"
                }
              >
                <div className="flex h-[124px] w-[124px] items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-background p-2.5">
                  <img
                    src={product.image.url}
                    alt={product.alt}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>
                <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-primary">
                  {product.name}
                </p>
                <p className={`mt-4 text-6xl font-extrabold leading-none tabular-nums ${tier.text}`}>
                  {product.score}
                </p>
                <p className="mt-2 text-sm font-bold text-muted-foreground">/ 100</p>
                <p className={`mt-4 text-sm font-extrabold uppercase tracking-[0.16em] ${tier.text}`}>
                  {tier.band}
                </p>
                <p className="mt-auto flex items-center justify-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-extrabold text-primary">
                  <AppleMark className="h-5 w-5 shrink-0" />
                  {product.recommended ? "Sláinte recommends this one" : "Lower scoring option"}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
