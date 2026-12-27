import type { Product } from "@/services/products/types";
import { bandFor } from "./thresholds";
import type { Concern, Confidence } from "./types";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";
import type { CosmeticScoreResult } from "./cosmeticScore";
import { isElectrolyteProduct } from "./electrolytes";

/**
 * Supplements carry no per 100 g nutrition panel, so they are scored on what
 * the capsule, tablet or gummy is made of: the excipients holding it together,
 * the chemical form of each nutrient, and how it is delivered. Same 0 to 100
 * scale and bands as food and cosmetics.
 */
export type SupplementScoreResult = CosmeticScoreResult;

export type SupplementPillar = "excipient" | "form" | "delivery" | "active";

interface KnownSupplementIngredient {
  match: RegExp;
  name: string;
  concern: Concern;
  pillar: SupplementPillar;
  role: string;
  effect?: string;
  explanation: string;
}

/** Ordered: the first match wins, so specific patterns sit above general ones. */
export const SUPPLEMENT_REFERENCE: KnownSupplementIngredient[] = [
  // ---- High: banned in EU food, or colours that carry an EU warning ----
  {
    match: /titanium dioxide|\be ?171\b/i,
    name: "Titanium dioxide (E171)",
    concern: "high",
    pillar: "excipient",
    role: "Whitens the tablet coating",
    effect: "Removed from EU food in 2022 because EFSA could no longer rule out damage to DNA.",
    explanation:
      "EFSA concluded in 2021 that E171 can no longer be considered safe as a food additive. It is still allowed in some medicines, but in a supplement it only changes the colour.",
  },
  {
    match:
      /tartrazine|sunset yellow|carmoisine|azorubine|ponceau|allura red|quinoline yellow|(?:fd&c )?(?:red|yellow)\s*(?:no\.?|#)?\s*(?:40|5|6)\b|\be ?(102|104|110|122|124|129)\b/i,
    name: "Azo colour",
    concern: "high",
    pillar: "excipient",
    role: "Colours the tablet or gummy",
    effect: "Packs with these colours must say they may affect activity and attention in children.",
    explanation:
      "1 of the six colours from the 2007 Southampton study that need a warning on EU food. In a vitamin, the colour is there for looks only.",
  },
  {
    match: /partially hydrogenated|hydrogenated (?:vegetable |soybean |palm |cottonseed )?oil/i,
    name: "Hydrogenated oil",
    concern: "high",
    pillar: "excipient",
    role: "Binds or coats the tablet",
    effect: "Partially hydrogenated fats are a source of trans fat, which raises LDL cholesterol.",
    explanation:
      "The EU limits trans fat in food to 2 g per 100 g of fat. There are fully plant-based binders that do the same job without it.",
  },

  // ---- Moderate: sweeteners, sugar-led formats, gut-irritant thickeners ----
  {
    match: /aspartame|sucralose|acesulfame|saccharin|cyclamate|\be ?(950|951|952|954|955)\b/i,
    name: "Artificial sweetener",
    concern: "moderate",
    pillar: "delivery",
    role: "Sweetens a chewable, gummy or fizzy tablet",
    effect: "Keeps a preference for very sweet tastes going, and adds nothing to the nutrient you are buying.",
    explanation:
      "Approved in the EU, but the WHO advised in 2023 against relying on non-sugar sweeteners. In a supplement it is there to make the format palatable.",
  },
  {
    match: /carrageenan|\be ?407\b/i,
    name: "Carrageenan (E407)",
    concern: "moderate",
    pillar: "excipient",
    role: "Thickens the softgel or gummy",
    effect: "Linked to gut inflammation in animal studies; human evidence is still limited.",
    explanation:
      "EFSA kept the approval in 2018 but asked for more data on infants and on its breakdown products. Gelatin or pectin can usually do the same job.",
  },
  {
    match: /^(?:sugar|sucrose|glucose syrup|glucose|dextrose|corn syrup|cane sugar|invert sugar syrup)$/i,
    name: "Added sugar",
    concern: "moderate",
    pillar: "delivery",
    role: "Bulks out and sweetens the gummy",
    effect: "Two gummies a day can add 4 to 6 g of sugar that a capsule would not.",
    explanation:
      "Sugar is a food, not a hazard, but when it is near the top of a supplement label the product is closer to a sweet with vitamins added.",
  },
  {
    match: /\bpolyethylene glycol\b|\bpolyethy\s*leneglycol\b|\bpeg[- ]?\d|\be ?1521\b/i,
    name: "Polyethylene glycol",
    concern: "moderate",
    pillar: "excipient",
    role: "Coating plasticiser",
    explanation:
      "A synthetic polymer used to make tablet coatings flexible. It is approved, but a plain capsule shell avoids the need for it.",
  },

  // ---- Low: common flow agents and fillers, and poorly absorbed forms ----
  {
    match: /magnesium stearate|stearic acid|calcium stearate|^fatty acids$|\be ?(470b|570|1518|1422|1404|466)\b/i,
    name: "Stearate flow agent",
    concern: "low",
    pillar: "excipient",
    role: "Stops powder sticking to the machine",
    explanation:
      "Used in tiny amounts and considered safe. It is a manufacturing aid with no benefit to you, so it counts for very little.",
  },
  {
    match: /silicon dioxide|silica|\be ?551\b/i,
    name: "Silicon dioxide (E551)",
    concern: "low",
    pillar: "excipient",
    role: "Anti-caking agent",
    explanation:
      "EFSA could not set a safe intake in 2018 because data on its tiny particles were incomplete. Amounts in a tablet are small.",
  },
  {
    match: /\btalc\b|\be ?553b?\b/i,
    name: "Talc (E553b)",
    concern: "low",
    pillar: "excipient",
    role: "Glidant in tablet pressing",
    explanation:
      "Permitted in food, but it is a mined mineral used only to help tablets slide out of the press. Many brands now leave it out.",
  },
  {
    match: /maltodextrin|microcrystalline cellulose|dicalcium phosphate|calcium phosphate|croscarmellose|carboxymeth(?:yl|ly) ?cellulose|cross-?linked sodium carboxy ?methyl ?cellulose|\bstarch\b|triacetin|crospovidone|hydroxypropyl ?cellulose|polyvinylpyrrolidone|polivinylpyrrolidone|polyvinylprrolid one|polydextrose|povidone|shellac|\be ?(460|341|468|1200|1201|904)\b/i,
    name: "Tablet filler or binder",
    concern: "low",
    pillar: "excipient",
    role: "Bulks, binds or breaks up the tablet",
    explanation:
      "Standard tableting aids. Safe at these amounts, but a long list of them is a sign of a heavily processed tablet.",
  },
  {
    match: /sorbitol|maltitol|mannitol|xylitol|isomalt|erythritol|\be ?(420|421|965|967|953|968)\b/i,
    name: "Sugar alcohol",
    concern: "low",
    pillar: "delivery",
    role: "Sweetens or softens the capsule",
    explanation:
      "Lower in calories than sugar. Larger amounts can loosen the bowels, which is why packs with over 10% must say so.",
  },
  {
    match: /carmine|cochineal|\be ?120\b/i,
    name: "Carmine (E120)",
    concern: "low",
    pillar: "excipient",
    role: "Colours the gummy red",
    explanation: "A colour made from insects. Safe for most people but a known, if rare, cause of allergic reactions.",
  },
  {
    match: /(?:artificial |natural )?flavou?r(?:ing)?s?\b/i,
    name: "Flavouring",
    concern: "low",
    pillar: "delivery",
    role: "Masks taste or fishy aftertaste",
    explanation: "Usually harmless, but the label rarely says what it is made of.",
  },
  {
    match: /magnesium oxide|zinc oxide|calcium carbonate/i,
    name: "Low-absorption mineral form",
    concern: "low",
    pillar: "form",
    role: "Supplies the mineral",
    explanation:
      "A cheap, dense form that the body absorbs less of than citrate, bisglycinate or gluconate forms. Not harmful, just less of it reaches you.",
  },
  {
    match: /dl[-\s]*alpha[-\s]*tocopher/i,
    name: "Synthetic vitamin E (dl-alpha)",
    concern: "low",
    pillar: "form",
    role: "Supplies vitamin E",
    explanation:
      "The synthetic form is a mix in which only part is the natural RRR form, so it is roughly half as active weight for weight.",
  },

  {
    match: /\bbht\b|butylated hydroxytoluene|\be ?321\b/i,
    name: "BHT",
    concern: "high",
    pillar: "excipient",
    role: "Synthetic preservative",
    effect: "Being studied for effects on hormones; EFSA lowered its safe daily intake in 2012.",
    explanation:
      "A synthetic antioxidant. Natural tocopherols do the same job, so there is no need for it in a vitamin.",
  },
  {
    match: /mineral oil|paraffin(?:um)? liquidum|liquid paraffin|\be ?905\b/i,
    name: "Mineral oil",
    concern: "moderate",
    pillar: "excipient",
    role: "Coating and release aid",
    effect: "A petroleum oil. EFSA has flagged that some of it builds up in body fat over time.",
    explanation: "Used to make tablets shiny and stop them sticking. It adds nothing for you.",
  },
  {
    match: /sodium selenite|sodium selenate/i,
    name: "Selenium salt",
    concern: "low",
    pillar: "form",
    role: "Supplies selenium",
    explanation: "A cheap inorganic form. The body keeps less of it than selenomethionine or selenium yeast.",
  },
  // ---- No concern: shells, natural antioxidants, actives ----
  {
    match: /potassium sorbate/i,
    name: "Food preservative",
    concern: "none",
    pillar: "excipient",
    role: "Protects the liquid formula",
    explanation: "An established food preservative declared in the liquid supplement, assessed without a formulation deduction.",
  },
  {
    match: /^sodium (?:hydrogen )?carbonates?$|^sodium bicarbonate$|^e\s?500(?:\s*\([iv]+\))?$/i,
    name: "Sodium carbonates",
    concern: "none",
    pillar: "excipient",
    role: "Regulates acidity and helps an effervescent tablet fizz",
    explanation: "Sodium carbonates (E500) are established food acidity regulators. In a fizzy tablet they react with the food acid; this formulation assessment adds no deduction for the declared ingredient.",
  },
  {
    match: /^(?:organic )?beetroot juice(?: powder| from concentrate)?$/i,
    name: "Beetroot juice ingredient",
    concern: "none",
    pillar: "excipient",
    role: "Adds colour from beetroot",
    explanation: "A declared beetroot juice ingredient used for colour. It receives the same no-deduction assessment as the existing fruit and vegetable colour entries, without assuming an active dose or extra health benefit.",
  },
  {
    match: /gelatin|gelatine|hydroxypropyl ?methyl ?cellulose|hydroxproplmethylcellulose|hydroxymethyl cellulose|hypromellose|\bhpmc\b|\be ?464\b|pullulan|vegetable capsule|vegetarian capsule|softgel|capsule shell|\bpectin\b|agar/i,
    name: "Capsule shell",
    concern: "none",
    pillar: "excipient",
    role: "Holds the contents",
    explanation: "A plain capsule material with no known concern at these amounts.",
  },
  {
    match: /mixed tocopherols|tocopherol|rosemary extract|ascorbyl palmitate|\be ?(306|307|304)\b/i,
    name: "Natural antioxidant",
    concern: "none",
    pillar: "excipient",
    role: "Stops the oil going rancid",
    explanation: "Protects oils from oxidising, which is a good sign in a fish oil.",
  },
  {
    match: /^(?:citric acid|carnauba wax|coconut oil|medium chain triglycerides|mct oil|mct|glycerin|glycerol|triglycerides|acacia gum|gum arabic|water|purified water|rice flour|stone-ground rice flour|rice bran|cellulose|sunflower oil|sunflower seed oil|olive oil|beeswax|sunflower lecithin|soy lecithin|lecithins?|salt|sodium|sodium hydrogen)$/i,
    name: "Simple carrier",
    concern: "none",
    pillar: "excipient",
    role: "Carrier or softener",
    explanation: "A plain carrier with no known concern at these amounts.",
  },
  {
    match: /bisglycinate|glycinate|citrate|picolinate|gluconate|malate|methylcobalamin|methylfolate|5-mthf|l-methylfolate|cholecalciferol|vitamin d3|menaquinone|\bk2\b|d-alpha[- ]tocopher|rrr-alpha/i,
    name: "Well-absorbed nutrient form",
    concern: "none",
    pillar: "form",
    role: "Supplies the nutrient",
    explanation: "A form the body takes up well, so more of what is on the label reaches you.",
  },
  {
    match: /fish oil|cod liver oil|krill oil|algal oil|algae oil|omega[- ]?3|\bepa\b|\bdha\b|eicosapentaenoic|docosahexaenoic|anchov|sardine|mackerel|herring|salmon oil/i,
    name: "Omega-3 oil",
    concern: "none",
    pillar: "active",
    role: "Supplies EPA and DHA",
    explanation: "The active ingredient. Its quality depends on freshness, which the antioxidant helps protect.",
  },
  {
    match: /vitamin|thiamin|riboflavin|niacin|nicotinic acid amide|pantothen|pyridoxine|biotin|folic acid|folate|cobalamin|retinol|retinyl|beta[-\s]*carotene|betacarotene|ascorbic acid|ascorbate|phylloquinone|phytomenadione|nicotinamide|pteroylmonoglutamic|magnesium|zinc|iron|ferrous|ferric|calcium|selenium|iodine|potassium iodide|copper|cupric|manganese|chromium|molybdenum|sodium molybdate|probiotic|lactobacillus|lactococcus|bifidobacterium|bacillus|collagen|glucosamine|chondroitin|turmeric|curcumin|curcuma longa|ashwagandha|co-?enzyme q10|ubiquinol|lutein|creatine|evening primrose|flaxseed oil|ginseng|guarana|garlic|quercetin|acerola|elderflower|sambucus|tagete|seacal|inulin|fructooligosaccharides|\bfos fibres\b|\be ?101\b/i,
    name: "Active nutrient",
    concern: "none",
    pillar: "active",
    role: "What you are buying it for",
    explanation: "The declared active ingredient. Sláinte scores what surrounds it, not whether you need it.",
  },
  {
    match: /phosphorus|chloride|potassium|boron|silicon|nickel|vanadium|choline|inositol|lycopene|ferrochel|ksm-66|withania|black pepper extract|piperine|melatonin|passion ?flower|chamomile|lemon balm|valerian|floraglo|superfood|antioxidant (?:powder )?blend|bioperine|apple cider vinegar|herbal extract|proprietary blend|amino acids? blend|caffeine/i,
    name: "Active nutrient",
    concern: "none",
    pillar: "active",
    role: "What you are buying it for",
    explanation: "A declared active, mineral or plant extract. Sláinte scores what surrounds it, not whether you need it.",
  },
  {
    match: /^(?:tapioca syrup|beet sugar|brown rice syrup|rice syrup|fruit and vegetable juice|fruit juice concentrate)$/i,
    name: "Added sugar",
    concern: "moderate",
    pillar: "delivery",
    role: "Bulks out and sweetens the gummy",
    effect: "Two gummies a day can add 4 to 6 g of sugar that a capsule would not.",
    explanation:
      "Sugar under another name. Near the top of a supplement label, it makes the product closer to a sweet with vitamins added.",
  },
  {
    match: /fd&c blue|blue\s*(?:no\.?|#)?\s*[12]\b|brilliant blue|indigo carmine|\be ?(133|132)\b/i,
    name: "Synthetic colour",
    concern: "moderate",
    pillar: "excipient",
    role: "Colours the tablet or gummy",
    explanation:
      "A synthetic dye approved in the EU without a warning label, but there only for looks. Plant colours do the same job.",
  },
  {
    match: /^(?:colou?rs? added|colou?ring|colou?rs?)$/i,
    name: "Unnamed colouring",
    concern: "low",
    pillar: "excipient",
    role: "Colours the gummy or capsule",
    explanation: "The label doesn't say which colour, so it can't be checked. Usually a fruit or vegetable colour in US gummies.",
  },
  {
    match: /vegetable oil|palm oil|coconut oil|sunflower oil|corn oil|bees ?wax|carnauba|glazing agents?/i,
    name: "Coating oil or wax",
    concern: "low",
    pillar: "excipient",
    role: "Stops gummies sticking together",
    explanation: "A thin coat of oil or wax. Safe and used in tiny amounts.",
  },
  {
    match: /\bacacia\b|gum arabic|cellulose gum|gellan|pectin|agar|\btapioca\b|beadlets/i,
    name: "Plant gum or thickener",
    concern: "low",
    pillar: "excipient",
    role: "Sets the gummy or holds the tablet together",
    explanation: "A plant-based gelling or binding agent. Safe, and the gentler choice next to gelatin or synthetic binders.",
  },
  {
    match: /lactic acid|malic acid|citric acid|tartaric acid|\be ?(270|296|330|334)\b/i,
    name: "Food acid",
    concern: "low",
    pillar: "delivery",
    role: "Adds a sour, fruity taste",
    explanation: "The same acids found in fruit and yoghurt. Harmless, there for taste.",
  },
  {
    match: /^(?:bulking agents?|anti-?caking agents?)$/i,
    name: "Tablet filler or binder",
    concern: "low",
    pillar: "excipient",
    role: "Bulks, binds or breaks up the tablet",
    explanation: "The label names the job but not the ingredient. Usually cellulose or a phosphate, safe at these amounts.",
  },
  {
    match: /annatto/i,
    name: "Plant colour",
    concern: "low",
    pillar: "excipient",
    role: "Colours the gummy orange",
    explanation: "A seed extract used for colour. Safe for most people, a rare cause of allergy.",
  },
  {
    match: /^organic (?:carrot|apple|black ?currant|beet|beetroot|pomegranate|purple carrot|blueberry|cherry)$/i,
    name: "Fruit or vegetable colour",
    concern: "none",
    pillar: "excipient",
    role: "Colours the gummy naturally",
    explanation: "Juice or extract from real fruit and vegetables, used for colour.",
  },
  {
    match: /steviol glycosides|\bstevia\b|\be ?960[a-z]?\b/i,
    name: "Stevia sweetener",
    concern: "moderate",
    pillar: "delivery",
    role: "Sweetens a chewable, gummy or fizzy tablet",
    effect: "Adds sweetness without using sugar.",
    explanation: "A non-sugar sweetener used to make the format palatable. It receives the same formulation deduction as other non-sugar sweeteners.",
  },
  {
    match: /^fructose$/i,
    name: "Added sugar",
    concern: "moderate",
    pillar: "delivery",
    role: "Sweetens the supplement",
    effect: "Adds sugar that a plain capsule would not contain.",
    explanation: "A declared sugar. Near the top of a supplement label, it makes the product closer to a sweet with vitamins added.",
  },
  {
    match: /^(?:coconut|canola|palm|coconut (?:&|and) palm(?: kernel)?|palm and palm kernel)$/i,
    name: "Coating oil or wax",
    concern: "low",
    pillar: "excipient",
    role: "Stops gummies sticking together",
    explanation: "A thin coat of plant oil. Safe and used in tiny amounts.",
  },
  {
    match: /sulphite ammonia caramel|mono- and diglycerides of fatty acids|xanthan gum/i,
    name: "Colour, emulsifier or thickener",
    concern: "low",
    pillar: "excipient",
    role: "Controls colour or texture",
    explanation: "A formulation aid used for colour or texture, with a small formulation deduction.",
  },
  {
    match: /sodium salts of o(?:rto|rho)phosphoric acid/i,
    name: "Food acid",
    concern: "low",
    pillar: "delivery",
    role: "Regulates acidity",
    explanation: "A declared acidity regulator used in the effervescent formula.",
  },
  {
    match: /natural peppermint oil|orange oil/i,
    name: "Flavouring",
    concern: "low",
    pillar: "delivery",
    role: "Adds flavour",
    explanation: "A declared flavouring oil used to make the supplement palatable.",
  },
  {
    match: /natural rice extract|\bnu ?mag\b/i,
    name: "Plant-based flow agent",
    concern: "low",
    pillar: "excipient",
    role: "Stops powder sticking to the machine",
    explanation: "A rice-derived manufacturing aid used instead of a mineral flow agent. It has no active benefit in the formula.",
  },
  {
    match: /^(?:beetroot (?:powder|concentrate|red)|beetroot juice powder concentrate|red beet juice concentrate in powder|black carrot (?:powder|juice concentrate)|carrot concentrate in powder|concentrate of carrot and paprika|orange juice in powder(?: - \d+(?:\.\d+)?%)?|carotenes?|e ?160a)$/i,
    name: "Fruit or vegetable colour",
    concern: "none",
    pillar: "excipient",
    role: "Adds colour from fruit or vegetables",
    explanation: "A declared fruit or vegetable ingredient used for colour, with no formulation deduction or added health claim.",
  },
  {
    match: /^e ?170$/i,
    name: "Mineral colour",
    concern: "none",
    pillar: "excipient",
    role: "Colours the tablet",
    explanation: "Calcium carbonate used as a declared white mineral colour, with no formulation deduction.",
  },
];

/** Label headings such as "Contains less than 2% of" are not ingredients. */
const LABEL_HEADING = /^(?:(?:contains|may also contain|may contain)\b.*)?(?:less than|<)\s*2\s*%/i;
const NON_INGREDIENT_HEADING = /^(?:acidity regulators?|preservatives?|antioxidants?|sweeteners?|tablet coating|coating|diluent|emulsifier|thickener|colou?ring agents?|colou?ring food|salts|acid|ingredients per capsule\b.*|\d+\s*×\s*\d+|nano|fish\)?|soya|crustaceans?|sunflower|[ivx]+\)?(?:\s+(?:sulphate|sulfate))?)$/i;

const QUALIFIER =
  /^(?:bovine|porcine|fish|marine|halal|kosher|from .*|and\/or .*|or .*|rspo.*|.*certified|palm and palm kernel oils|\d+(?:\.\d+)?\s*%|\d+.*(?:mg|mcg|µg|iu))$/i;

/** Split a label on commas outside brackets, flattening sub-lists such as a capsule shell. */
export function splitSupplementIngredients(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text.replace(/(\d),(?=\d)/g, "$1.").replace(/\.$/, "")) {
    if (char === "(" || char === "[") depth += 1;
    if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    if ((char === "," || char === ";") && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  parts.push(current);

  const out: string[] = [];
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    const open = part.search(/[([]/);
    if (open === -1) {
      out.push(part);
      continue;
    }
    const head = part.slice(0, open).trim();
    const inner = part.slice(open + 1).replace(/[)\]]+\s*$/, "");
    if (head) out.push(head);
    for (const sub of splitSupplementIngredients(inner)) out.push(sub);
  }
  return out
    .map((item) => item.replace(/^[^a-z0-9]+|[^a-z0-9)%]+$/gi, "").replace(/\s+/g, " ").trim())
    // "Colour: Titanium Dioxide" is scored as titanium dioxide.
    .map((item) => item.replace(/^[a-z -]{3,30}:\s*/i, ""))
    // Sourcing notes in brackets ("bovine", "RSPO certified") describe, they are not ingredients.
    .filter((item) => !QUALIFIER.test(item))
    .filter((item) => !LABEL_HEADING.test(item))
    .filter((item) => !NON_INGREDIENT_HEADING.test(item))
    .filter((item) => item.length > 1);
}

export function assessSupplementIngredients(
  text: string,
): (CosmeticIngredientEntry & { pillar?: SupplementPillar })[] {
  return splitSupplementIngredients(text).map((name) => {
    const hit = SUPPLEMENT_REFERENCE.find((entry) => entry.match.test(name));
    if (!hit) {
      return {
        name,
        displayName: name,
        concern: "none" as Concern,
        known: false,
        explanation: "Not in the Sláinte supplement reference yet, so it is not counted either way.",
      };
    }
    return {
      name,
      displayName: name,
      concern: hit.concern,
      known: true,
      group: hit.name,
      role: hit.role,
      effect: hit.effect,
      explanation: hit.explanation,
      pillar: hit.pillar,
    };
  });
}

/** Points removed for one ingredient. Same scale as the cosmetics engine. */
export const SUPPLEMENT_DEDUCTION: Record<Concern, number> = {
  high: 30,
  moderate: 12,
  low: 4,
  none: 0,
};
export const SUPPLEMENT_MAX_DEDUCTION = 85;
export const SUPPLEMENT_HIGH_CAP = 49;
export const SUPPLEMENT_MULTI_HIGH_CAP = 24;
/** Sugar in the first two places means the format is mostly sweet. */
export const SUGAR_LED_CAP = 64;
export const MIN_SUPPLEMENT_ENTRIES = 3;

const SUPPLEMENT_WORDS =
  /\bsupplements?\b|multivitamin|vitamin|\bomega[- ]?3\b|fish oil|cod liver|krill oil|probiotic|capsules?|softgels?|tablets?|gummies|effervescent|\b\d+ ?(?:iu|mcg|µg)\b|magnesium|zinc|glucosamine|collagen|biotin|folic acid|iron \d/i;
const MEDICINE_WORDS =
  /paracetamol|ibuprofen|aspirin|codeine|naproxen|loratadine|cetirizine|antihistamine|antacid|omeprazole|nurofen|panadol|solpadeine|lemsip|strepsils|dishwasher|laundry|toothpaste|mouthwash|shampoo|conditioner|serum|cream|lotion|soap|cleanser|sunscreen|\bspf\b|body wash|shower|face wash|toner/i;
const FOOD_FORMAT_WORDS =
  /\bbars?\b|flapjack|\bdrinks?\b|\bwater\b|beverage|lemonade|juice|cereal|granola|muesli|trail mix|\bmix\b|candy|sweets|chocolate|biscuit|fish fingers?|fillets?|\bspread\b|yeast extract|\bshake\b|\bmilk\b|yog(?:h)?urt/i;
const ACTIVE_NAME_WORDS =
  /multi ?vitamin|vitamin(?:s)?\b|\bomega[- ]?3|fish oil|cod liver|krill|probiotic|collagen|glucosamine|magnesium|\bzinc\b|\biron\b|biotin|folic|\b\d+ ?(?:iu|mcg|µg)\b|supplement/i;
const TABLET_EXCIPIENTS =
  /microcrystalline cellulose|magnesium stearate|dicalcium phosphate|softgel|gelatin capsule|capsule shell|hydroxypropyl ?methyl ?cellulose/i;
const FORMAT_WORDS = /capsules?|softgels?|tablets?|caplets?|gummies|effervescent|lozenges?|\bsachets?\b|drops\b/i;

/**
 * True for capsules, tablets, softgels and gummies. Bars, shakes and powders
 * with a real nutrition panel stay on the food path, because they are eaten
 * as food and declare it.
 */
export function isSupplementProduct(product: Product): boolean {
  if (isElectrolyteProduct(product)) return true;
  const tags = [product.category ?? "", ...(product.nutriments.categoryTags ?? [])].join(" ");
  const name = product.name;
  const all = `${tags} ${name}`;
  if (MEDICINE_WORDS.test(all)) return false;
  // Bars, drinks, waters, sweets and cereals are eaten as food, whatever they are fortified with.
  if (FOOD_FORMAT_WORDS.test(name)) return false;
  const supplementCategory = /supplement/i.test(tags) || product.source === "nih_dsld" || product.source === "dsld";
  const activeInName = ACTIVE_NAME_WORDS.test(name);
  const format =
    FORMAT_WORDS.test(`${name} ${product.ingredientsText ?? ""}`) ||
    TABLET_EXCIPIENTS.test(product.ingredientsText ?? "");
  if (!(supplementCategory || activeInName)) return false;
  const kcal = product.nutriments.energyKcal100g;
  const hasRealPanel =
    typeof kcal === "number" && kcal > 0 && typeof product.nutriments.sugars100g === "number";
  // A mis-filed chocolate or sweetener with a full panel and no active in its name is food.
  if (supplementCategory && !activeInName && hasRealPanel) return false;
  if (format) return true;
  return supplementCategory && activeInName && !hasRealPanel;
}

export function calculateSupplementScore(product: Product): SupplementScoreResult | null {
  const text = product.ingredientsText?.trim();
  if (!text) return null;
  const electrolyte = isElectrolyteProduct(product);
  const ingredients = electrolyte ? assessElectrolyteIngredients(text) : assessSupplementIngredients(text);
  if (ingredients.length < MIN_SUPPLEMENT_ENTRIES) return null;
  const knownCount = ingredients.filter((entry) => entry.known).length;
  // An unfamiliar electrolyte formula cannot earn points from ingredients we have not assessed.
  if (electrolyte && knownCount !== ingredients.length) return null;
  // A scrap of label text with nothing recognisable is not scored.
  if (knownCount < 2) return null;

  const counts: Record<Concern, number> = { high: 0, moderate: 0, low: 0, none: 0 };
  const seen = new Map<string, number>();
  let deduction = 0;
  for (const entry of ingredients) {
    if (!entry.known) continue;
    counts[entry.concern] += 1;
    const group = entry.group ?? entry.name;
    const repeats = seen.get(group) ?? 0;
    seen.set(group, repeats + 1);
    // Three stearates are one manufacturing choice, not three.
    const repeatWeight = repeats === 0 ? 1 : repeats < 3 ? 0.3 : 0.1;
    const cost = electrolyte && entry.group === "Electrolyte filler" ? 16 : SUPPLEMENT_DEDUCTION[entry.concern];
    deduction += cost * repeatWeight;
  }

  let score = Math.round(100 - Math.min(deduction, SUPPLEMENT_MAX_DEDUCTION));
  const sugarLed = ingredients.slice(0, 2).some((entry) => entry.group === "Added sugar");
  if (sugarLed) score = Math.min(score, SUGAR_LED_CAP);
  if (counts.high >= 2) score = Math.min(score, SUPPLEMENT_MULTI_HIGH_CAP);
  else if (counts.high === 1) score = Math.min(score, SUPPLEMENT_HIGH_CAP);
  score = Math.max(0, Math.min(100, score));

  const unratedCount = ingredients.length - knownCount;
  const knownShare = knownCount / ingredients.length;
  const confidence: Confidence = knownShare >= 0.8 ? "High" : knownShare >= 0.55 ? "Moderate" : "Low";

  const reasons: string[] = [];
  if (counts.high > 0) {
    reasons.push(
      counts.high === 1
        ? "Contains one ingredient EU food rules restrict, which caps the score."
        : `Contains ${counts.high} ingredients EU food rules restrict.`,
    );
  }
  if (sugarLed) reasons.push("Sugar is one of the first two ingredients, so it is held below Excellent.");
  if (counts.moderate > 0)
    reasons.push(`${counts.moderate} ingredient${counts.moderate > 1 ? "s" : ""} worth some attention.`);
  if (counts.low > 0 && !electrolyte)
    reasons.push(`${counts.low} filler${counts.low > 1 ? "s" : ""}, flow agent${counts.low > 1 ? "s" : ""} or less absorbed form${counts.low > 1 ? "s" : ""}.`);
  if (counts.high === 0 && counts.moderate === 0 && counts.low === 0)
    reasons.push("Nothing around the active ingredient carries a flag.");
  if (unratedCount > 0)
    reasons.push(`${unratedCount} ingredient${unratedCount > 1 ? "s" : ""} not rated yet.`);

  return { score, band: bandFor(score).band, confidence, ingredients, unratedCount, counts, reasons };
}

/** Context-specific roles; the shared supplement deductions still apply. */
function assessElectrolyteIngredients(text: string): ReturnType<typeof assessSupplementIngredients> {
  const parts = splitSupplementIngredients(text).filter((part) =>
    !/^(?:bulking agents?|acidity regulators?|acids?|anti-?caking agents?|flavou?r|sweeteners?|colou?rs?|mitoreds®?)$/i.test(part));
  return parts.map<ReturnType<typeof assessSupplementIngredients>[number]>((name) => {
    const entry = assessSupplementIngredients(name)[0];
    if (/^(?:red beetroot|carrot|jujube|tomato|pomegranate|hawth(?:orn|ron)|goji berry|maqui|raspberry|blueberry|blackberry|cranberry|strawberry|bilberry|tart cherry|elderberry|acai|papaya|pineapple|grape skin|grape seed|lemon|apple|pear|watermelon|grapefruit|camu camu|plum|blood orange)$/i.test(name)) return {
      name, displayName: name, known: true, concern: "none", group: "Declared plant blend", pillar: "active",
      role: "Part of the declared fruit and plant blend", explanation: "A named plant ingredient assessed without a formulation deduction. The label does not establish an individual dose or hydration benefit; the blend earns no extra points.",
    };
    if (/^(?:taurine|l-selenomethionine|mitoprime®?|l-ergothioneine)$/i.test(name)) return {
      name, displayName: name, known: true, concern: "none", group: "Declared active", pillar: "active",
      role: /selen/i.test(name) ? "Supplies selenium" : "Additional declared active",
      explanation: "Assessed as an active rather than a filler, with no formulation deduction or bonus. This does not establish a hydration benefit or a suitable dose for you.",
    };
    if (/maltodextrin/i.test(name)) return {
      name, displayName: name, known: true, concern: "low", group: "Electrolyte filler", pillar: "excipient",
      role: "Bulks out the powder", explanation: "A digestible carbohydrate used as a filler. Its position on the label does not reveal its exact dose. This formulation rule deducts 16 points, not a safety warning.",
    };
    if (/steviol|stevia|monk fruit|mogroside|\be ?960[a-z]?\b/i.test(name)) return {
      name, displayName: name, known: true, concern: "low", group: "Electrolyte sweetener", pillar: "delivery",
      role: "Makes the mineral mix palatable", explanation: "A non-sugar sweetener. It takes away 4 formulation points without the diet-soft-drink cap. Plant origin does not prove it is healthier than other approved sweeteners.",
    };
    if (/^(?:sodium chloride|salt|pink himalayan (?:rock )?salt|trisodium phosphate|sodium citrate|potassium chloride)$/i.test(name)) return {
      name, displayName: name, known: true, concern: "none", group: "Electrolyte mineral", pillar: "active",
      role: "Supplies an electrolyte", explanation: "An active mineral salt, not a food salt penalty. More is not automatically better; follow the serving directions and seek medical advice if you have kidney disease or take medicines affecting electrolytes.",
    };
    if (/fruit powder|^(?:lime|lemon|orange|berry|mixed berry|pink lemonade) powder$/i.test(name)) return {
      name, displayName: name, known: true, concern: "none", group: "Fruit powder", pillar: "delivery",
      role: "Adds fruit taste", explanation: "Fruit powder used for taste. An unspecified amount does not establish a meaningful fruit serving or health benefit.",
    };
    return entry ?? { name, displayName: name, known: false, concern: "none", explanation: "Insufficient ingredient identity to assess." };
  });
}
