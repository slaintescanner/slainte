import { useEffect, useState } from "react";
import {
  Candy,
  CheckCircle2,
  Droplet,
  Droplets,
  Dumbbell,
  Flame,
  FlaskConical,
  Wheat,
} from "lucide-react";

import { Reveal, Section, SectionHeading } from "./section";
import { AppleMark } from "./logo";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { bandFor } from "@/services/score/thresholds";

import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import keoghsImage from "@/assets/keoghs-sour-cream.jpg.asset.json";
import oreoImage from "@/assets/oreo-original.jpg.asset.json";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";
import nutellaImage from "@/assets/nutella.jpg.asset.json";
import peanutImage from "@/assets/whole-earth-peanut-butter.jpg.asset.json";
import princeImage from "@/assets/prince-biscuits.jpg.asset.json";
import strawberriesImage from "@/assets/keelings-strawberries.jpg.asset.json";

type TagTone = "good" | "watch" | "bad";

type Tag = {
  label: string;
  icon: typeof Candy;
  tone: TagTone;
};

type Item = {
  name: string;
  image: { url: string };
  alt: string;
  score: number;
  tags: Tag[];
};

const toneClass: Record<TagTone, string> = {
  good: "bg-success/10 text-success",
  watch: "bg-warning/10 text-warning",
  bad: "bg-destructive/10 text-destructive",
};

const pairs: { id: string; label: string; lower: Item; better: Item }[] = [
  {
    id: "crisps",
    label: "Crisps",
    lower: {
      name: "Tayto Cheese & Onion",
      image: taytoImage,
      alt: "Tayto Cheese & Onion crisps bag",
      score: 21,
      tags: [
        { label: "Too salty", icon: Droplets, tone: "bad" },
        { label: "Energy dense", icon: Flame, tone: "watch" },
        { label: "Has additives", icon: FlaskConical, tone: "watch" },
      ],
    },
    better: {
      name: "Keogh's Sour Cream & Onion",
      image: keoghsImage,
      alt: "Keogh's Crinkle Cut Sour Cream & Onion crisps bag",
      score: 49,
      tags: [
        { label: "No additives", icon: CheckCircle2, tone: "good" },
        { label: "Low in sugars", icon: Candy, tone: "good" },
        { label: "Still salty", icon: Droplets, tone: "bad" },
      ],
    },
  },
  {
    id: "breakfast",
    label: "Breakfast",
    lower: {
      name: "Oreo Original",
      image: oreoImage,
      alt: "Oreo Original biscuits pack",
      score: 24,
      tags: [
        { label: "Too sweet", icon: Candy, tone: "bad" },
        { label: "Saturated fat", icon: Droplet, tone: "watch" },
        { label: "Has additives", icon: FlaskConical, tone: "watch" },
      ],
    },
    better: {
      name: "Flahavan's Organic Oats",
      image: oatsImage,
      alt: "Flahavan's Organic Porridge Oats pack",
      score: 82,
      tags: [
        { label: "High in fibre", icon: Wheat, tone: "good" },
        { label: "No additives", icon: CheckCircle2, tone: "good" },
        { label: "Low in sugars", icon: Candy, tone: "good" },
      ],
    },
  },
  {
    id: "spreads",
    label: "Spreads",
    lower: {
      name: "Nutella",
      image: nutellaImage,
      alt: "Nutella hazelnut spread jar",
      score: 26,
      tags: [
        { label: "Too sweet", icon: Candy, tone: "bad" },
        { label: "High saturated fat", icon: Droplet, tone: "bad" },
        { label: "Has additives", icon: FlaskConical, tone: "watch" },
      ],
    },
    better: {
      name: "Whole Earth Peanut Butter",
      image: peanutImage,
      alt: "Whole Earth crunchy peanut butter jar",
      score: 47,
      tags: [
        { label: "High in protein", icon: Dumbbell, tone: "good" },
        { label: "No additives", icon: CheckCircle2, tone: "good" },
        { label: "Salt worth a look", icon: Droplets, tone: "watch" },
      ],
    },
  },
  {
    id: "snacks",
    label: "Sweet snack",
    lower: {
      name: "Prince Biscuits",
      image: princeImage,
      alt: "Prince chocolate filled biscuits pack",
      score: 24,
      tags: [
        { label: "Too sweet", icon: Candy, tone: "bad" },
        { label: "Energy dense", icon: Flame, tone: "watch" },
        { label: "Has additives", icon: FlaskConical, tone: "watch" },
      ],
    },
    better: {
      name: "Keelings Strawberries",
      image: strawberriesImage,
      alt: "Keelings fresh strawberries punnet",
      score: 68,
      tags: [
        { label: "Low in sugars", icon: Candy, tone: "good" },
        { label: "Light in energy", icon: Flame, tone: "good" },
        { label: "No additives", icon: CheckCircle2, tone: "good" },
      ],
    },
  },
];

function ProductCard({ item, recommended }: { item: Item; recommended: boolean }) {
  const tier = bandFor(item.score);
  const isRecommended = recommended && item.score >= 50;
  return (
    <div
      className={
        recommended
          ? "flex h-full flex-col items-center rounded-[2rem] border-2 border-accent bg-card p-6 text-center shadow-lift sm:p-8"
          : "flex h-full flex-col items-center rounded-[2rem] border border-border bg-card p-6 text-center sm:p-8"
      }
    >
      <div className="flex h-[112px] w-[112px] items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-background p-2.5">
        <img
          src={item.image.url}
          alt={item.alt}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
      <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-primary">{item.name}</p>
      <p className={`mt-4 text-6xl font-extrabold leading-none tabular-nums ${tier.text}`}>
        {item.score}
      </p>
      <p className="mt-2 text-sm font-bold text-muted-foreground">/ 100</p>
      <p className={`mt-3 text-sm font-extrabold uppercase tracking-[0.16em] ${tier.text}`}>
        {tier.band}
      </p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {item.tags.map((tag) => {
          const Icon = tag.icon;
          return (
            <li
              key={tag.label}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${toneClass[tag.tone]}`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {tag.label}
            </li>
          );
        })}
      </ul>
      <p className="mt-auto flex items-center justify-center gap-2 rounded-full bg-surface px-4 py-2.5 pt-2.5 text-sm font-extrabold text-primary [margin-top:1.25rem]">
        <AppleMark className="h-5 w-5 shrink-0" />
        {recommended
          ? isRecommended
            ? "Sláinte recommends this one"
            : "Better of the two"
          : "Lower scoring option"}
      </p>
    </div>
  );
}

export function Comparison() {
  const [api, setApi] = useState<CarouselApi>();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setActive(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  return (
    <Section>
      <SectionHeading
        title="Better choices, made simple."
        copy="Swipe through real swaps. Both products move together, so the comparison always stays matched."
      />
      <Reveal className="mx-auto mt-6 max-w-3xl">
        <Carousel setApi={setApi} opts={{ loop: true, align: "start" }}>
          <CarouselContent>
            {pairs.map((pair) => (
              <CarouselItem key={pair.id}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ProductCard item={pair.lower} recommended={false} />
                  <ProductCard item={pair.better} recommended />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden sm:flex" />
          <CarouselNext className="hidden sm:flex" />
        </Carousel>
        <div className="mt-5 flex items-center justify-center gap-2">
          {pairs.map((pair, index) => (
            <button
              key={pair.id}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Show ${pair.label} comparison`}
              aria-current={active === index}
              className={`h-2.5 rounded-full transition-all ${
                active === index ? "w-7 bg-primary" : "w-2.5 bg-border"
              }`}
            />
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
