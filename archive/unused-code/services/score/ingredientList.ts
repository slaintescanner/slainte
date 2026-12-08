import type { Product } from "@/services/products/types";
import { additiveByCode, additiveByName, additiveCodeFromText } from "./additives";
import type { Concern } from "./types";

export interface IngredientEntry {
  /** Name as printed on the label, tidied up. */
  name: string;
  /** Canonical display name, for example "E171 Titanium dioxide". */
  displayName: string;
  concern: Concern;
  /** What the ingredient does in the product. */
  role?: string | undefined;
  /** Why Sláinte rates it this way, in plain language. */
  explanation: string;
  evidence?: "strong" | "moderate" | "limited" | "insufficient" | undefined;
}

interface KnownIngredient {
  match: RegExp;
  name: string;
  concern: Concern;
  role: string;
  explanation: string;
  evidence: IngredientEntry["evidence"];
}

/**
 * Reference for ingredients that are not E numbers. Concern reflects how much
 * current evidence supports limiting intake, never a claim about one serving.
 */
const KNOWN: KnownIngredient[] = [
  {
    match: /hydrogenated|hydrog[eé]n[eé]e?s?|trans fat/i,
    name: "Partially hydrogenated fat",
    concern: "high",
    role: "Fat used for texture and shelf life",
    explanation:
      "Partially hydrogenated fats are the main source of industrial trans fats, which raise cardiovascular risk and are restricted in the EU.",
    evidence: "strong",
  },
  {
    match: /nitrite curing salt|curing salt/i,
    name: "Curing salt",
    concern: "high",
    role: "Preserves cured meat",
    explanation:
      "Curing salts carry nitrites, which can form nitrosamines. Processed meat is classified as carcinogenic to humans by IARC.",
    evidence: "strong",
  },
  {
    match: /glucose[- ]fructose syrup|high fructose corn syrup|fructose syrup|sirop de glucose[- ]fructose|jarabe de glucosa/i,
    name: "Glucose fructose syrup",
    concern: "moderate",
    role: "Sweetener",
    explanation:
      "A refined liquid sugar that adds free sugars without fibre. Worth limiting rather than avoiding outright.",
    evidence: "moderate",
  },
  {
    match: /palm oil|palm fat|palm kernel|huile de palme|aceite de palma|palm(?:in|itin)?fett|olio di palma/i,
    name: "Palm oil",
    concern: "moderate",
    role: "Fat for texture and shelf life",
    explanation:
      "High in saturated fat, and refining can create process contaminants. Fine occasionally, less so as a daily staple.",
    evidence: "moderate",
  },
  {
    match: /lecithin|l[eé]cithine|lecitina/i,
    name: "Lecithin",
    concern: "none",
    role: "Emulsifier",
    explanation: "A common emulsifier from soy or sunflower with no specific concern on file.",
    evidence: "strong",
  },
  {
    match: /^sugar$|^sucre|az[uú]car|zucker|zucchero|cane sugar|invert sugar|dextrose|maltodextrin|glucose syrup/i,
    name: "Added sugar",
    concern: "low",
    role: "Sweetener",
    explanation:
      "Counts towards free sugars. The nutrition part of the score already reflects how much is in this product.",
    evidence: "strong",
  },
  {
    match: /\bsalt\b|sodium chloride|^sel\b|^sal\b|^sale\b|^salz\b|\bsale marino\b|\bsel marin\b/i,
    name: "Salt",
    concern: "low",
    role: "Flavour and preservation",
    explanation:
      "Common and useful in small amounts. The nutrition part of the score already accounts for the level here.",
    evidence: "strong",
  },
  {
    match: /flavouring|flavoring|natural flavour|artificial flavour|ar[oô]mes?\b|vanillin|vanilline|aroma/i,
    name: "Flavourings",
    concern: "low",
    role: "Flavour",
    explanation:
      "Authorised flavourings do not have to be named individually, so the label gives little detail. No specific concern on file.",
    evidence: "limited",
  },
  {
    match: /caffeine/i,
    name: "Caffeine",
    concern: "low",
    role: "Stimulant",
    explanation:
      "Well tolerated by most adults up to about 400 mg a day. Worth tracking if you drink several caffeinated products.",
    evidence: "strong",
  },
  {
    match: /cocoa (?:butter|mass|solids|liquor|powder)|fat[- ]reduced cocoa|\bcacao\b|shea butter|beurre de (?:cacao|karit[eé])/i,
    name: "Cocoa ingredient",
    concern: "none",
    role: "Chocolate base",
    explanation:
      "The cocoa part of chocolate. No attention flags of its own; the sugar and saturated fat around it are what the nutrition score reflects.",
    evidence: "strong",
  },
  {
    match: /peanut butter|almond butter|cashew butter|nut butter/i,
    name: "Nut butter",
    concern: "none",
    role: "Ground nut paste",
    explanation:
      "Ground nuts, so it brings protein, fibre and unsaturated fat. A common allergen worth checking if nuts are an issue for you.",
    evidence: "strong",
  },
  {
    match:
      /\bniacin\b|\bthiamin\b|riboflavin|folic acid|pantothenic acid|\bvitamins?\b|vitamin [abcdek]\d?\b|\bcalcium carbonate\b|ferrous (?:fumarate|sulphate|sulfate)|\biron\b|\bzinc oxide\b|\bpotassium iodide\b/i,
    name: "Added vitamin or mineral",
    concern: "none",
    role: "Fortification",
    explanation:
      "A nutrient added back into the food, often because law or custom requires it. No attention flags at the levels used.",
    evidence: "strong",
  },
  {
    match: /^(?:water|carbonated water|spring water|filtered water|eau|acqua|wasser|agua)$/i,
    name: "Water",
    concern: "none",
    role: "Base liquid",
    explanation: "Plain water. It dilutes everything else and carries no attention flags.",
    evidence: "strong",
  },
  {
    match:
      /wheat ?_? ?flour|\bflour\b|\bwholewheat\b|\bsourdough\b|\bsour dough\b|\bmillet\b|wholemeal|wholegrain|whole grain|rye flour|rice flour|oat flour|spelt|semolina|malted barley|barley malt|\bbarley\b|\bwheat\b|\bgluten\b|soya? flour|\bmaize\b|corn ?flour|\boats?\b|\brice\b|\brye\b|\bquinoa\b|\bbuckwheat\b|\bfarine\b|\bharina\b/i,
    name: "Cereal or flour",
    concern: "none",
    role: "Cereal base",
    explanation:
      "A grain or flour making up the body of the food. Wholegrain versions bring more fibre; several of these are gluten sources.",
    evidence: "strong",
  },
  {
    match: /modified (?:maize|corn|potato|tapioca|wheat)? ?starch|modified starch/i,
    name: "Modified starch",
    concern: "low",
    role: "Thickener and texture",
    explanation:
      "Starch treated so it thickens reliably. A sign of processing rather than a health flag in itself.",
    evidence: "moderate",
  },
  {
    match: /\b(?:potato|maize|corn|tapioca|wheat|rice|pea) starch\b|^starch$|\bamidon\b/i,
    name: "Starch",
    concern: "none",
    role: "Thickener and texture",
    explanation: "A plain starch used to bind or thicken. No attention flags.",
    evidence: "strong",
  },
  {
    match:
      /rapeseed|sunflower oil|\bsunflower\b|olive oil|\bolive\b|coconut oil|\bcoconut\b|vegetable oils?|vegetable fats?|huiles? v[eé]g[eé]tales?|\bpflanzen[oö]l\b|shea (?:oil|fat)|\brice bran oil\b|\bhuile\b/i,
    name: "Vegetable oil or fat",
    concern: "none",
    role: "Fat for texture and cooking",
    explanation:
      "A plant oil or fat. Mostly unsaturated, apart from coconut, so the amount matters more than the ingredient itself.",
    evidence: "strong",
  },
  {
    match: /\bpeanuts?\b|\balmonds?\b|\bhazelnuts?\b|\bcashews?\b|\bwalnuts?\b|\bpistachios?\b|\bpecans?\b|seeds?\b|\bsesame\b|\btahini\b/i,
    name: "Nuts or seeds",
    concern: "none",
    role: "Whole food ingredient",
    explanation:
      "Whole nuts or seeds, bringing protein, fibre and unsaturated fat. Also a declared allergen group.",
    evidence: "strong",
  },
  {
    match:
      /\bspices?\b|\bherbs?\b|black pepper|\bpepper\b|\bturmeric\b|\bpaprika\b|\bbasil\b|\bparsley\b|\boregano\b|\bcumin\b|\bcinnamon\b|\bginger\b|\bcoriander\b|\bchilli\b|\bthyme\b|\brosemary\b|garlic(?: powder| pur[eé]e)?|onions?(?: powder)?|\bcelery\b|\bmustard\b/i,
    name: "Herb, spice or aromatic",
    concern: "none",
    role: "Flavour",
    explanation:
      "A culinary herb, spice or aromatic used for flavour. No attention flags; celery and mustard are declared allergens.",
    evidence: "strong",
  },
  {
    match:
      /\btomato(?:es)?\b|\bcarrots?\b|\bpotato(?:es)?\b|\bapples?\b|\bdates?\b|\braisins?\b|dried fruit|\bsalvia hispanica\b|\bchia\b|\blovage\b|\bsultanas?\b|\bbananas?\b|\bstrawberr\w+|\bblueberr\w+|\bpeas\b|\bspinach\b|\bpeppers\b|\bcourgette\b|\bmushrooms?\b|\bchickpeas?\b|\blentils?\b|\bbeans?\b|fruit pur[eé]e|vegetable pur[eé]e/i,
    name: "Fruit, vegetable or pulse",
    concern: "none",
    role: "Whole food ingredient",
    explanation: "A whole fruit, vegetable or pulse. These are the ingredients the score rewards.",
    evidence: "strong",
  },
  {
    match: /yeast extract|\byeast\b|\blevure\b|\bhefe\b|\blievito\b/i,
    name: "Yeast or yeast extract",
    concern: "none",
    role: "Raising agent or savoury flavour",
    explanation:
      "Baker's yeast raises dough; yeast extract adds a savoury, salty taste through naturally occurring glutamates. No attention flags.",
    evidence: "strong",
  },
  {
    match: /spirit vinegar|\bvinegar\b|\bvinaigre\b|branntweinessig|\bessig\b|lemon juice|lime juice|citrus juice/i,
    name: "Vinegar or citrus juice",
    concern: "none",
    role: "Acid for taste and keeping quality",
    explanation: "A kitchen acid used for tang and shelf life. No attention flags.",
    evidence: "strong",
  },
  {
    match: /\bhoney\b|\bmolasses\b|demerara sugar|muscovado|\bhonig\b|\bmiel\b|invert sugar syrup|\bagave\b|fruit juice concentrate|rice syrup|golden syrup|\btreacle\b/i,
    name: "Free sugar syrup",
    concern: "low",
    role: "Sweetener",
    explanation:
      "Counts as free sugars just like table sugar, whatever the source. The nutrition part of the score already reflects the amount.",
    evidence: "strong",
  },
  {
    match: /mono ?- ?and diglycerides|mono- and di-glycerides|diglycerides of fatty acids/i,
    name: "Mono- and diglycerides of fatty acids",
    concern: "low",
    role: "Emulsifier",
    explanation:
      "A fat-based emulsifier that keeps oil and water mixed. Authorised in the EU; mainly a marker of an industrial recipe.",
    evidence: "moderate",
  },
  {
    match: /\bpectin\b|gellan gum|guar gum|locust bean gum|xanthan gum|\bcarrageenan\b|\bagar\b|\binulin\b|chicory root fibre|\bpsyllium\b/i,
    name: "Plant fibre or gum",
    concern: "none",
    role: "Thickener or added fibre",
    explanation:
      "A plant fibre or gum used to thicken or set. Well tolerated, though large amounts of gums can unsettle some stomachs.",
    evidence: "moderate",
  },
  {
    match: /raising agents?|sodium bicarbonate|bicarbonate of soda|baking powder|\bcream of tartar\b/i,
    name: "Raising agent",
    concern: "none",
    role: "Makes baked goods rise",
    explanation: "A baking salt that lifts dough. No attention flags at the levels used.",
    evidence: "strong",
  },
  {
    match:
      /\bpalm\b|\bshea\b|\bpalmfett\b|\bpalme\b/i,
    name: "Palm oil",
    concern: "moderate",
    role: "Fat for texture and shelf life",
    explanation:
      "High in saturated fat, and refining can create process contaminants. Fine occasionally, less so as a daily staple.",
    evidence: "moderate",
  },
  {
    match: /\bsoya?\b|\bsoja\b|soya protein|soy protein|\btofu\b|\bedamame\b/i,
    name: "Soya ingredient",
    concern: "none",
    role: "Plant protein or emulsifier source",
    explanation:
      "A soya-based ingredient bringing plant protein. No attention flags, and it is a declared allergen.",
    evidence: "strong",
  },
  {
    match:
      /\bcalcium\b|tricalcium phosphate|\bmagnesium\b|\bpotassium\b|\bthiamine\b|\bcyanocobalamin\b|\bfolate\b|\bbiotin\b|\bselenium\b|\biodine\b|\bzinc\b|with calcium/i,
    name: "Added vitamin or mineral",
    concern: "none",
    role: "Fortification",
    explanation:
      "A mineral or vitamin added to the recipe, often to meet a legal standard. No attention flags at the levels used.",
    evidence: "strong",
  },
  {
    match:
      /\blactose\b|\byogh?urts?\b|\bcheese\b|\bmozzarella\b|\bcheddar\b|\bquark\b|\bcultures?\b|\bstreptococcus\b|\blactobacillus\b|\bbifidobacterium\b|\bthermophilus\b|\bbulgaricus\b|\bfromage\b/i,
    name: "Dairy or live culture",
    concern: "none",
    role: "Dairy base or fermentation culture",
    explanation:
      "Milk sugar, cheese or the live cultures that ferment yogurt. No attention flags; relevant if you avoid dairy or lactose.",
    evidence: "strong",
  },
  {
    match: /\beggs?\b|\begg white\b|\begg yolk\b|\boeufs?\b|\bhuevo\b|\bfish\b|\bsalmon\b|\btuna\b|\bchicken\b|\bpork\b|\bbeef\b|\bturkey\b/i,
    name: "Egg, fish or meat ingredient",
    concern: "none",
    role: "Protein ingredient",
    explanation:
      "An animal protein ingredient. No attention flags of its own; egg and fish are declared allergens, and processed meats are scored more strictly.",
    evidence: "strong",
  },
  {
    match:
      /ammonium bicarbonate|sodium hydrogen carbonate|sodium acid carbonate|dipotassium phosphate|disodium diphosphate|sodium acid pyrophosphate|calcium phosphate|potassium bicarbonate/i,
    name: "Raising agent",
    concern: "none",
    role: "Makes baked goods rise",
    explanation: "A baking salt that lifts dough. No attention flags at the levels used.",
    evidence: "strong",
  },
  {
    match:
      /\bfructose\b|brown sugar|caramelised sugar(?: syrup)?|caramelized sugar|partially inverted sugar syrup|sirop de glucose|\bsucrose\b|\bsyrup\b|\bcandy\b/i,
    name: "Free sugar syrup",
    concern: "low",
    role: "Sweetener",
    explanation:
      "Counts as free sugars whatever the source. The nutrition part of the score already reflects how much is in this product.",
    evidence: "strong",
  },
  {
    match: /\bspeisesalz\b|\bmeersalz\b/i,
    name: "Salt",
    concern: "low",
    role: "Flavour and preservation",
    explanation:
      "Common and useful in small amounts. The nutrition part of the score already accounts for the level here.",
    evidence: "strong",
  },
  {
    match: /\bweizenmehl\b|\bdinkelmehl\b|\bhaferflocken\b|\bharina de trigo\b|\bfarine de bl[eé]\b/i,
    name: "Cereal or flour",
    concern: "none",
    role: "Cereal base",
    explanation:
      "A grain or flour making up the body of the food. Wholegrain versions bring more fibre; this one is a gluten source.",
    evidence: "strong",
  },
  {
    match: /\bsonnenblumen[oö]l\b|\brapsöl\b|\bolivenöl\b|\baceite de girasol\b|\bhuile de tournesol\b/i,
    name: "Vegetable oil or fat",
    concern: "none",
    role: "Fat for texture and cooking",
    explanation: "A plant oil, mostly unsaturated. The amount matters more than the ingredient itself.",
    evidence: "strong",
  },
  {
    match:
      /\bpotato(?:es)?\b|\bvegetables?\b|\bcorn\b|\bleek\b|\bcranberr\w+|\braspberr\w+|\bblackcurrant\w*|\bcherr\w+|\bmango\b|\bpineapple\b|\borange\b|\blemon\b|\bcabbage\b|\bbroccoli\b|\bcauliflower\b|\bpumpkin\b|\bsweetcorn\b|\bcucumber\b|\bbeetroot\b|\bavocado\b/i,
    name: "Fruit, vegetable or pulse",
    concern: "none",
    role: "Whole food ingredient",
    explanation: "A whole fruit or vegetable. These are the ingredients the score rewards.",
    evidence: "strong",
  },
  {
    match: /\bpine nuts?\b|\bcoconuts?\b|\bnuts?\b|\bwalnut\b/i,
    name: "Nuts or seeds",
    concern: "none",
    role: "Whole food ingredient",
    explanation:
      "Whole nuts or seeds, bringing protein, fibre and unsaturated fat. Also a declared allergen group.",
    evidence: "strong",
  },
  {
    match: /vanilla extract|\bvanilla\b|\bcocoa\b|\bcoffee\b|\bseasoning\b|\bnutmeg\b|\bcloves?\b|\bcardamom\b|\bmint\b|\bcitrus peel\b/i,
    name: "Natural flavour ingredient",
    concern: "none",
    role: "Flavour",
    explanation: "A real food used for flavour rather than an unnamed flavouring. No attention flags.",
    evidence: "strong",
  },
  {
    match: /tocopherol[- ]rich extract|\btocopherols?\b|\bascorbic acid\b|\brosemary extract\b/i,
    name: "Natural antioxidant",
    concern: "none",
    role: "Stops fats going rancid",
    explanation: "A vitamin-based antioxidant that keeps fats fresh. No attention flags.",
    evidence: "strong",
  },
  {
    match: /oligofructose|citrus fibre|citrus fiber|\bfibre\b|\bfiber\b|\bbran\b|\bpea protein\b|\brice protein\b|\bmilk protein\b/i,
    name: "Added fibre or protein",
    concern: "none",
    role: "Boosts fibre or protein",
    explanation: "An isolated fibre or protein used to lift the nutrition of the recipe. No attention flags.",
    evidence: "moderate",
  },
  {
    match: /\bglycerine?\b|\bglycerol\b|\bglyc[eé]rine\b/i,
    name: "Glycerine",
    concern: "low",
    role: "Keeps food moist",
    explanation:
      "A sugar alcohol that holds moisture in bars and baked goods. Large amounts can loosen the stomach.",
    evidence: "moderate",
  },
  {
    match: /\bsulphites?\b|\bsulfites?\b|sodium metabisulphite|sodium metabisulfite/i,
    name: "Sulphites",
    concern: "moderate",
    role: "Preservative",
    explanation:
      "Sulphites keep colour and freshness but must be declared because they trigger reactions in some people, especially with asthma.",
    evidence: "strong",
  },
  {
    match: /annatto(?: norbixin| bixin)?|\bnorbixin\b|\bpaprika extract\b|\bbeetroot red\b|\bcarotenes?\b|\bchlorophyll\b|\bcurcumin\b|\bcaramel(?:ised)? colour\b/i,
    name: "Natural colour",
    concern: "none",
    role: "Colour",
    explanation:
      "A colour taken from a plant or spice source. No attention flags at the levels used in food.",
    evidence: "moderate",
  },
  {
    match: /\bdark chocolate\b|\bmilk chocolate\b|\bwhite chocolate\b|chocolate chips?|\bchocolate\b/i,
    name: "Chocolate",
    concern: "low",
    role: "Confectionery ingredient",
    explanation:
      "Chocolate brings cocoa along with sugar and saturated fat, which the nutrition part of the score already counts.",
    evidence: "strong",
  },
  {
    match: /\bparsnips?\b|\bfenugreek\b|\bsoybeans?\b|\bpotato flakes?\b|\bcelery salt\b|\bkale\b|\bswede\b|\bturnip\b|\bsquash\b/i,
    name: "Fruit, vegetable or pulse",
    concern: "none",
    role: "Whole food ingredient",
    explanation: "A whole vegetable, pulse or spice seed. These are the ingredients the score rewards.",
    evidence: "strong",
  },
  {
    match: /sodium carbonate|sodium citrate|potassium citrate|calcium citrate|citronens[aä]ure|\bacide citrique\b|\bacido citrico\b/i,
    name: "Acidity regulator",
    concern: "none",
    role: "Balances acidity or acts as a melting salt",
    explanation:
      "A food-grade salt that sets the acidity of the recipe. No attention flags at the levels used.",
    evidence: "strong",
  },
  {
    match: /whey|lactoserum|lactos[eé]rum|\bmilk\b|\blait\b|leche|milch|cream|cr[eè]me|butter|beurre/i,
    name: "Dairy ingredient",
    concern: "none",
    role: "Dairy base",
    explanation: "A standard food ingredient with no specific concern. Relevant only if you avoid dairy.",
    evidence: "strong",
  },
];

// Label wording and ingredient class names, which are not ingredients in themselves.
const NOISE =
  /^(?:contains?|may contain|of which|ingredients?|ingr[eé]dients?|and|or|traces of|sans .*|without .*|free from .*|peut contenir.*|emulsifiants?|[eé]mulsifiants?|emulsifiers?|conservateurs?|preservatives?|antioxydants?|antioxidants?|colorants?|colours?|colors?|stabilisers?|stabilisants?|thickeners?|[eé]paississants?|acids?|acidity regulators?|flour treatment agents?|humectants?|gelling agents?|firming agents?|anti[- ]caking agents?|raising agents?|sweeteners?|flavour enhancers?|glazing agents?|allergy advice.*|for allergens.*|see ingredients in bold.*|including cereals containing gluten|cereals containing gluten|ee|e|nutrition(?:al)? information.*|storage.*|best before.*|produced in a factory.*|not suitable for.*|suitable for vegetarians?.*|suitable for vegans?.*|dietary advice.*|in varying proportions|bulking agents?|stabili[sz]ers?|emulgator(?:en)?|zutaten|ingredienti|ingredientes|natural flavou?rs?|artificial flavou?rs?|minerals?|acidifiers?|allergen advice.*|contains a source of phenylalanine|sustainable.*|quot|www.*|co|minimum.*|no artificial colours.*|caramel ed)$/i;

/** Splits a label ingredient list into individual ingredients. */
export function parseIngredients(text: string): string[] {
  const flattened = text
    // Strip quantities first so decimal commas like "7,4%" do not split an ingredient.
    .replace(/\d+(?:[.,]\d+)?\s?%/g, " ")
    .replace(/[()\[\]{}]/g, ",")
    .replace(/\*|\u00a0|_/g, " ")
    .replace(/&quot;?|&amp;?/gi, " ")
    .replace(/\s+/g, " ");

  const seen = new Set<string>();
  const out: string[] = [];

  for (const part of flattened.split(/,|;|:|\./)) {
    const cleaned = part
      .replace(/\d+([.,]\d+)?\s?%?/g, "")
      .replace(/^[\s\-_]+|[\s\-_]+$/g, "")
      .trim();
    if (cleaned.length < 2 || cleaned.length > 60) continue;
    if (NOISE.test(cleaned)) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }

  return out;
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function assessOne(raw: string): IngredientEntry {
  const code = additiveCodeFromText(raw);
  const byCode = code ? additiveByCode(code) : undefined;
  if (code && byCode) {
    return {
      name: titleCase(raw),
      displayName: `${code} ${byCode.name}`,
      concern: byCode.concern,
      role: "Additive",
      explanation: byCode.explanation,
      evidence: byCode.evidenceLevel,
    };
  }

  const byName = additiveByName(raw);
  if (byName) {
    return {
      name: titleCase(raw),
      displayName: `${byName.code} ${byName.record.name}`,
      concern: byName.record.concern,
      role: "Additive",
      explanation: byName.record.explanation,
      evidence: byName.record.evidenceLevel,
    };
  }

  const known = KNOWN.find((entry) => entry.match.test(raw));
  if (known) {
    return {
      name: titleCase(raw),
      displayName: titleCase(raw),
      concern: known.concern,
      role: known.role,
      explanation: known.explanation,
      evidence: known.evidence,
    };
  }

  if (code) {
    return {
      name: titleCase(raw),
      displayName: code,
      concern: "none",
      role: "Additive",
      explanation:
        "An authorised additive with no specific concern on file at typical use levels in Sláinte's reference.",
      evidence: "insufficient",
    };
  }

  return {
    name: titleCase(raw),
    displayName: titleCase(raw),
    concern: "none",
    explanation: "A standard food ingredient with no concern on file at normal intake.",
    evidence: "moderate",
  };
}

const ORDER: Record<Concern, number> = { high: 0, moderate: 1, low: 2, none: 3 };

/**
 * Builds the ingredient by ingredient breakdown shown on the product page.
 * Label ingredients come first, then any additive tags the label text missed.
 */
export function assessIngredientList(product: Product): IngredientEntry[] {
  const entries: IngredientEntry[] = [];
  const seen = new Set<string>();

  const push = (entry: IngredientEntry) => {
    const key = entry.displayName.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(entry);
  };

  if (product.ingredientsText) {
    for (const raw of parseIngredients(product.ingredientsText)) push(assessOne(raw));
  }

  for (const tag of product.additives) {
    const entry = assessOne(tag);
    // Unknown codes are usually already listed by name on the label.
    if (entry.concern === "none" && entry.evidence === "insufficient") continue;
    push(entry);
  }

  return entries.sort((a, b) => ORDER[a.concern] - ORDER[b.concern]);
}

export function concernLabel(concern: Concern): string {
  switch (concern) {
    case "high":
      return "Higher attention";
    case "moderate":
      return "Some attention";
    case "low":
      return "Low attention";
    default:
      return "No attention flags";
  }
}
