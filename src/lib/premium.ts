import offlineApple from "@/assets/premium/offline-apple.webp";
import aiBroccoli from "@/assets/premium/ai-broccoli.webp";
import insightsCarrot from "@/assets/premium/insights-carrot.webp";
import swapsApple from "@/assets/premium/swaps-apple.webp";
import lifetimeJar from "@/assets/premium/lifetime-jar.webp";

export type PremiumFeature = {
  image: string;
  title: string;
  body: string;
  /** Members-area page for this feature, if it has one. */
  to?: "/plus/offline" | "/plus/assistant" | "/plus/insights" | "/plus/swaps";
  /** True when the feature works today rather than showing "Coming soon". */
  ready?: boolean;
};

export const PREMIUM_FEATURES: PremiumFeature[] = [
  {
    image: offlineApple,
    title: "Offline Scanning",
    to: "/plus/offline",
    body: "Scan when you are not connected to the internet.",
  },
  {
    image: aiBroccoli,
    title: "AI Shopping Assistance",
    to: "/plus/assistant",
    ready: true,
    body: "Set up meal plans, workout plans and become your personal assistant.",
  },
  {
    image: insightsCarrot,
    title: "Deeper Insights",
    to: "/plus/insights",
    ready: true,
    body: "Be productive with the data from the food or products you consume.",
  },
  {
    image: swapsApple,
    title: "Better Swaps",
    to: "/plus/swaps",
    ready: true,
    body: "Every better-scoring alternative on every product, with the reasons, plus swaps for your own lowest scorers.",
  },
  {
    image: lifetimeJar,
    title: "Lifetime Launch Membership",
    body: "Once off, for life. Early supporters get extra goodies.",
  },
];

/** Open pricing stops for the yearly membership, in euro. */
export const YEARLY_PRICE_STOPS = [9, 12, 15, 20, 30] as const;

/** Index of the preselected stop. */
export const DEFAULT_PRICE_INDEX = 1;

/** One off lifetime launch membership, in euro. */
export const LIFETIME_PRICE = 39;
