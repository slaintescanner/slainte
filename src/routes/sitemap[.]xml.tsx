import { createFileRoute } from "@tanstack/react-router";
import { BATCH, BATCH_PUBLISHED } from "@/lib/journal-batch";

const paths = [
  "/",
  "/how-slainte-works",
  "/slainte-score",
  "/slainte-score/explained",
  "/scan",
  "/recommendations",
  "/compare",
  "/compare/protein-bars",
  "/compare/cereal",
  "/compare/protein-powder",
  "/compare/supplements",
  "/compare/vitamins",
  "/food",
  "/food/protein-bars",
  "/food/cereal",
  "/food/drinks",
  "/supplements",
  "/supplements/vitamins",
  "/supplements/minerals",
  "/supplements/protein-powder",
  "/supplements/creatine",
  "/learn/nutrition",
  "/learn/food-labels",
  "/learn/food-scanner-apps-ireland",
  "/learn/irish-supermarkets",
  "/learn/ultra-processed-foods-ireland",
  "/learn/e-numbers-ireland",
  "/learn/artificial-sweeteners",
  "/learn/protein-bars",
  "/learn/ingredients-list-ireland",
  "/learn/emulsifiers",
  "/learn/preservatives",
  "/learn/common-food-additives-ireland",
  "/learn/msg-e621",
  "/learn/sodium-nitrite-e250",
  "/learn/maltodextrin",
  "/learn/are-seed-oils-bad-for-you",
  "/learn/protein-yoghurt",
  "/learn/how-to-choose-breakfast-cereal",
  "/learn/granola-vs-muesli",
  "/learn/acesulfame-k-e950",
  "/methodology",
  "/learn/sucralose-e955",
  "/learn/aspartame-e951",
  "/learn/high-protein",
  "/learn/supplements",
  "/learn/ingredients",
  "/learn/faqs",
  
  "/story",
  "/media",

  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  ...BATCH.map((a) => a.slug),
];

const lastmod: Record<string, string> = {
  "/": "2026-09-16",
  "/how-slainte-works": "2026-09-15",
  "/slainte-score": "2026-09-15",
  "/slainte-score/explained": "2026-09-15",
  "/scan": "2026-09-16",
  "/recommendations": "2026-09-28",
  "/compare": "2026-09-15",
  "/compare/protein-bars": "2026-09-15",
  "/compare/cereal": "2026-09-15",
  "/compare/protein-powder": "2026-09-15",
  "/compare/supplements": "2026-09-15",
  "/compare/vitamins": "2026-09-15",
  "/food": "2026-09-15",
  "/food/protein-bars": "2026-09-15",
  "/food/cereal": "2026-09-15",
  "/food/drinks": "2026-09-15",
  "/supplements": "2026-09-15",
  "/supplements/vitamins": "2026-09-15",
  "/supplements/minerals": "2026-09-15",
  "/supplements/protein-powder": "2026-09-15",
  "/supplements/creatine": "2026-09-15",
  "/learn/nutrition": "2026-09-15",
  "/learn/food-labels": "2026-09-21",
  "/learn/food-scanner-apps-ireland": "2026-09-21",
  "/learn/irish-supermarkets": "2026-09-21",
  "/learn/ultra-processed-foods-ireland": "2026-09-22",
  "/learn/e-numbers-ireland": "2026-09-23",
  "/learn/artificial-sweeteners": "2026-09-24",
  "/learn/protein-bars": "2026-09-26",
  "/learn/ingredients-list-ireland": "2026-09-26",
  "/learn/emulsifiers": "2026-09-28",
  "/learn/preservatives": "2026-09-29",
  "/learn/common-food-additives-ireland": "2026-09-30",
  "/learn/msg-e621": "2026-10-05",
  "/learn/sodium-nitrite-e250": "2026-10-06",
  "/learn/maltodextrin": "2026-10-07",
  "/learn/are-seed-oils-bad-for-you": "2026-10-08",
  "/learn/protein-yoghurt": "2026-10-09",
  "/learn/how-to-choose-breakfast-cereal": "2026-10-10",
  "/learn/granola-vs-muesli": "2026-10-11",
  "/media": "2026-10-11",
  "/learn/acesulfame-k-e950": "2026-10-04",
  "/learn/sucralose-e955": "2026-10-03",
  "/learn/aspartame-e951": "2026-10-02",
  "/learn/high-protein": "2026-09-28",
  "/learn/supplements": "2026-09-15",
  "/learn/ingredients": "2026-09-21",
  "/learn/faqs": "2026-09-21",
  "/story": "2026-09-21",
  "/faq": "2026-09-15",
  "/contact": "2026-09-17",
  "/privacy": "2026-09-15",
  "/terms": "2026-09-02",
  "/cookies": "2026-09-15",
  ...Object.fromEntries(BATCH.map((a) => [a.slug, BATCH_PUBLISHED])),
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        const forwarded =
          url.hostname === "localhost" ? request.headers.get("x-forwarded-host") : null;
        const origin = forwarded ? `https://${forwarded}` : url.origin;
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((path) => `  <url><loc>${origin}${path}</loc>${lastmod[path] ? `<lastmod>${lastmod[path]}</lastmod>` : ""}</url>`)
  .join("\n")}
</urlset>`;
        return new Response(body, {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
