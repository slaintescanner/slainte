import { createFileRoute } from "@tanstack/react-router";

const paths = [
  "/",
  "/how-slainte-works",
  "/slainte-score",
  "/slainte-score/explained",
  "/methodology",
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
];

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
  .map((path) => `  <url><loc>${origin}${path === "/" ? "/" : path}</loc></url>`)
  .join("\n")}
</urlset>`;
        return new Response(body, {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
