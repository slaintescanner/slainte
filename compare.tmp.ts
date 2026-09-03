import { mapOffProduct } from "@/services/products/openFoodFactsAdapter";
import { ADDITIVE_PENALTY, assessAdditives, containsSweetener } from "@/services/score/additives";
import { calculateFoodScore } from "@/services/score/foodScore";
import { nutriScore2023, resolveFoodCategory } from "@/services/score/nutriScore2023";
import type { Product } from "@/services/products/types";

const TERMS = [
  "Lucozade Sport",
  "Coca-Cola Zero",
  "Pepsi Max",
  "Grenade Carb Killa protein bar",
  "Special K",
  "Weetabix",
  "Coco Pops",
  "Muller Light",
  "Activia natural yoghurt",
  "Glenisk organic yoghurt",
  "Avonmore milk",
  "Cream crackers",
  "Optimum Nutrition whey protein",
  "Centrum multivitamin",
  "Cod liver oil capsules",
  "Berocca",
  "Diet Coke",
  "Volvic Touch of Fruit",
];

const CODES: [string, string][] = [
  ["5449000131805", "Coke Zero"],
  ["5000112637939", "Pepsi Max"],
  ["5000112548167", "Pepsi Max (alt)"],
  ["50184453", "Lucozade Sport"],
  ["5060221208194", "Grenade protein bar"],
  ["5000159484695", "Snickers"],
  ["5053827207454", "Special K"],
  ["5010029000276", "Weetabix"],
  ["5000108001615", "Kelloggs Coco Pops"],
  ["4008400402222", "Muller Light yoghurt"],
  ["3033490004743", "Activia natural yoghurt"],
  ["20030101", "Glenisk organic yoghurt"],
  ["5391520941016", "Avonmore milk"],
  ["3017620422003", "Nutella"],
  ["5000168203294", "Jacobs cream crackers"],
  ["8710428019424", "Optimum Nutrition whey"],
  ["5060258883638", "Vitamin supplement"],
];

/** The previous model: 70/20/10, no additive floor, sweetener folded into quality. */
function oldScore(product: Product): number {
  const category = resolveFoodCategory(product.category, product.nutriments.categoryTags);
  const n = product.nutriments;
  const nutrition = nutriScore2023(
    {
      energyKcal100g: n.energyKcal100g,
      sugars100g: n.sugars100g,
      saturatedFat100g: n.saturatedFat100g,
      fat100g: n.fat100g,
      salt100g: n.salt100g,
      fibre100g: n.fibre100g,
      protein100g: n.protein100g,
      fruitVegetablePulsePercent: n.fruitVegetablePulse100g,
    },
    category,
  );

  const flagged = assessAdditives(product.additives);
  let ingredients = 100;
  for (const item of flagged) ingredients -= ADDITIVE_PENALTY[item.concern];
  if (flagged.length > 6) ingredients -= (flagged.length - 6) * 2;
  ingredients = Math.max(0, Math.min(100, Math.round(ingredients)));

  let quality = 60;
  if (product.novaGroup === 1) quality += 40;
  else if (product.novaGroup === 2) quality += 25;
  else if (product.novaGroup === 3) quality += 8;
  else if (product.novaGroup === 4) quality -= 12;
  if (n.fibre100g !== undefined && n.fibre100g >= 6) quality += 10;
  const count = product.ingredientsText
    ? product.ingredientsText.split(/,|;/).filter((p) => p.trim().length > 1).length
    : undefined;
  if (count !== undefined) {
    if (count <= 5) quality += 10;
    else if (count > 20) quality -= 10;
  }
  if (containsSweetener(product.additives)) quality -= 8;
  quality = Math.max(0, Math.min(100, Math.round(quality)));

  return Math.max(
    0,
    Math.min(100, Math.round(nutrition.normalizedScore * 0.7 + ingredients * 0.2 + quality * 0.1)),
  );
}

function oldBand(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Very good";
  if (score >= 60) return "Good";
  if (score >= 40) return "Consider";
  return "Poor";
}

const rows: string[] = [];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const resolved: [string, string][] = [...CODES];
for (const term of TERMS) {
  await sleep(2500);
  const r = await fetch(
    `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(term)}&json=1&page_size=1&fields=code,product_name`,
    { headers: { "User-Agent": "Slainte/1.0 (score calibration)" } },
  );
  if (!r.ok) {
    rows.push(`SEARCH ${term} | HTTP ${r.status}`);
    continue;
  }
  const j = (await r.json()) as { products?: { code?: string }[] };
  const code = j.products?.[0]?.code;
  if (code) resolved.push([term, code]);
  else rows.push(`SEARCH ${term} | no result`);
}

for (const [label, code] of resolved.map(([a, b]) => (/^\d+$/.test(a) ? [b, a] : [a, b]) as [string, string])) {
  await sleep(2500);
  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${code}.json?lc=en&cc=ie`,
    { headers: { "User-Agent": "Slainte/1.0 (score calibration)" } },
  );
  if (!res.ok) {
    rows.push(`${label} (${code}) | HTTP ${res.status}`);
    continue;
  }
  const json = (await res.json()) as { status?: number; product?: unknown };
  if (json.status !== 1 || !json.product) {
    rows.push(`${label} (${code}) | not found`);
    continue;
  }
  const product = mapOffProduct(code, json.product as never);
  if (!product) {
    rows.push(`${label} (${code}) | unmappable`);
    continue;
  }
  const nu = calculateFoodScore(product);
  const ol = oldScore(product);
  rows.push(
    [
      product.name.slice(0, 34).padEnd(34),
      `old ${String(ol).padStart(3)} ${oldBand(ol).padEnd(9)}`,
      `new ${String(nu.score).padStart(3)} ${nu.band.padEnd(9)}`,
      `d ${String(nu.score - ol).padStart(4)}`,
      `nutri ${String(nu.nutrition.normalizedScore).padStart(3)}`,
      `add ${String(nu.ingredientScore).padStart(3)}`,
      `qual ${String(nu.qualityScore).padStart(3)}`,
      `swt ${nu.sweetenerCount}/-${nu.sweetenerPenalty}`,
    ].join(" | "),
  );
}
console.log(rows.join("\n"));
