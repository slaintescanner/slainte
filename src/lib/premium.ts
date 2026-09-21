import offlineApple from "@/assets/premium/offline-apple.png";
import aiBroccoli from "@/assets/premium/ai-broccoli.png";
import insightsCarrot from "@/assets/premium/insights-carrot.png";
import lifetimeJar from "@/assets/premium/lifetime-jar.png";

export type PremiumFeature = {
  image: string;
  title: string;
  body: string;
};

export const PREMIUM_FEATURES: PremiumFeature[] = [
  {
    image: offlineApple,
    title: "Offline Scanning",
    body: "Scan when you are not connected to the internet.",
  },
  {
    image: aiBroccoli,
    title: "AI Shopping Assistance",
    body: "Set up meal plans, workout plans and become your personal assistant.",
  },
  {
    image: insightsCarrot,
    title: "Deeper Insights",
    body: "Be productive with the data from the food or products you consume.",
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
