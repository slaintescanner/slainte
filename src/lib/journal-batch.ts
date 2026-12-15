import data from "./journal-batch.json";
import days from "./journal-days.json";
import { NEXT_DAILY, enhanceSugarGuide } from "./journal-next";
import healthHalo from "./journal-health-halo.json";

export type BatchBlock =
  | { t: "h2" | "h3" | "p"; x: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; rows: string[][] }
  | { t: "flow"; steps: string[] }
  | { t: "cta"; x: string; to: string }
  | { t: "scores"; key: string }
  | { t: "image"; src: string; alt: string; caption: string }
  | { t: "visual"; title: string; items: string[]; caption: string };

export type BatchArticle = {
  slug: string;
  seoTitle: string;
  description: string;
  h1: string;
  blocks: BatchBlock[];
  faq: { q: string; a: string }[];
  short: string[];
  sources: { label: string; href: string }[];
  category: string | null;
  landing: boolean;
  related: string[];
  img: string;
  heroAlt?: string;
  heroSrc?: string;
  heroCaption?: string;
  /** Daily-run articles carry their own publish date and journal card text. */
  published?: string;
  /** Label review date, kept separate from the editorial publication schedule. */
  updated?: string;
  card?: string;
};

const images = import.meta.glob<string>("@/assets/journal/batch/*.jpg", {
  eager: true,
  import: "default",
});

export const BATCH_PUBLISHED = "2026-10-05";

export const BATCH: BatchArticle[] = (data as BatchArticle[]).map(enhanceSugarGuide);

/** Daily run Days 24 onwards, rendered by the shared batch article view. */
export const DAILY: BatchArticle[] = [...days as BatchArticle[], ...NEXT_DAILY, ...healthHalo as BatchArticle[]];

export const publishedOf = (a: BatchArticle) => a.published ?? BATCH_PUBLISHED;

export function batchImage(article: BatchArticle): string {
  if (article.heroSrc) return article.heroSrc;
  const key = Object.keys(images).find((k) => k.endsWith(`/${article.img}.jpg`));
  return key ? (images[key] ?? "") : "";
}

export const BATCH_BY_SLUG: Record<string, BatchArticle> = Object.fromEntries(
  [...BATCH, ...DAILY].map((a) => [a.slug, a]),
);

/** Short reader-facing labels for related links pointing at older pages. */
const EXISTING_LABELS: Record<string, string> = {
  "/story": "Our story",
  "/how-to-use": "How to use Sláinte",
  "/methodology": "How the Sláinte Score is calculated",
  "/learn/food-scanner-apps-ireland": "Best food scanner apps in Ireland",
  "/learn/food-labels": "How to read a food label",
  "/learn/ingredients-list-ireland": "How to read an ingredients list",
  "/learn/artificial-sweeteners": "Artificial sweeteners explained",
  "/learn/aspartame-e951": "Aspartame (E951) and the evidence",
  "/learn/sucralose-e955": "Sucralose (E955)",
  "/learn/acesulfame-k-e950": "Acesulfame K (E950)",
  "/learn/high-protein": "What high protein really means",
  "/learn/protein-bars": "Are protein bars healthy?",
};

export function linkLabel(path: string): string {
  return BATCH_BY_SLUG[path]?.h1 ?? EXISTING_LABELS[path] ?? path;
}
