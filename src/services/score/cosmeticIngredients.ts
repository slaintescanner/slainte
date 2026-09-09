import type { Concern } from "./types";

/**
 * Reference for cosmetic (INCI) ingredients. Risk levels reflect how much
 * current evidence supports limiting exposure in a leave-on or rinse-off
 * product, never a claim about a single wash.
 */
export interface CosmeticIngredientEntry {
  /** Name as printed on the label, tidied up. */
  name: string;
  /** Canonical display name. */
  displayName: string;
  concern: Concern;
  /** Whether the ingredient is in our reference at all. */
  known: boolean;
  /** What it does in the product. */
  role?: string | undefined;
  /** One plain line on what the concern means for a person. Flagged ingredients only. */
  effect?: string | undefined;
  /** Why Sláinte rates it this way, in plain language. */
  explanation: string;
}

interface KnownCosmeticIngredient {
  match: RegExp;
  name: string;
  concern: Concern;
  role: string;
  effect?: string;
  explanation: string;
}


/** Ordered: the first match wins, so put specific patterns before general ones. */
const KNOWN: KnownCosmeticIngredient[] = [
  {
    match: /\bbht\b|butylated hydroxytoluene/i,
    name: "BHT",
    concern: "high",
    role: "Synthetic antioxidant that stops the formula going off",
    effect:
      "In animal studies high doses affected hormones, the thyroid and reproduction; the EU keeps reviewing it for cosmetic use.",
    explanation:
      "A synthetic antioxidant flagged as a suspected endocrine disruptor and reviewed by the EU for its safety in cosmetics. There are gentler alternatives, so its presence pulls the score down.",
  },
  {
    match: /\bbha\b|butylated hydroxyanisole/i,
    name: "BHA",
    concern: "high",
    role: "Synthetic antioxidant",
    effect:
      "Classed as possibly cancer-causing in humans and shown to disturb hormones in animal studies.",
    explanation:
      "Butylated hydroxyanisole is classified as a suspected endocrine disruptor and is restricted in the EU. Best avoided in products used daily.",
  },
  {
    match: /methylisothiazolinone|methylchloroisothiazolinone|\bmit\b|\bcmit\b/i,
    name: "Isothiazolinone preservative",
    concern: "high",
    role: "Preservative",
    effect:
      "A leading cause of itchy, red contact allergy that, once triggered, can keep flaring for years.",
    explanation:
      "A potent skin sensitiser and a leading cause of contact allergy, which is why the EU has tightened the levels allowed in cosmetics.",
  },
  {
    match: /triclosan|triclocarban/i,
    name: "Antibacterial agent",
    concern: "high",
    role: "Antibacterial",
    effect:
      "Linked to thyroid hormone changes in animal studies and to bacteria becoming harder to kill.",
    explanation:
      "An antibacterial linked to hormone disruption and to bacterial resistance. Plain soap does the same job for everyday hand washing.",
  },
  {
    match: /dmdm hydantoin|imidazolidinyl urea|diazolidinyl urea|quaternium-15|formaldehyde/i,
    name: "Formaldehyde releaser",
    concern: "high",
    role: "Preservative",
    effect:
      "Slowly gives off formaldehyde, which irritates skin and airways and is classed as cancer-causing in humans.",
    explanation:
      "Releases small amounts of formaldehyde, a recognised sensitiser and human carcinogen, into the product over time.",
  },
  {
    match: /\b(?:butyl|propyl|isobutyl|isopropyl)paraben\b/i,
    name: "Paraben preservative",
    concern: "high",
    role: "Preservative",
    effect:
      "Acts weakly like oestrogen in lab studies, which is why these longer-chain parabens are restricted or banned in the EU.",
    explanation:
      "The longer-chain parabens are the ones with the strongest endocrine-disruption evidence, and several are banned or restricted in the EU.",
  },
  {
    match: /\b(?:methyl|ethyl)paraben\b/i,
    name: "Paraben preservative",
    concern: "moderate",
    role: "Preservative",
    effect:
      "Very weak hormone-like activity in lab studies; considered safe at the levels the EU allows.",
    explanation:
      "One of the better-tolerated parabens, still under scrutiny for weak hormonal activity. Considered acceptable at the levels the EU allows.",
  },
  {
    match: /\bparfum\b|\bfragrance\b|\baroma\b/i,
    name: "Fragrance",
    concern: "moderate",
    role: "Scent",
    effect:
      "Undeclared scent chemicals are one of the most common causes of cosmetic rashes and allergy.",
    explanation:
      "\"Fragrance\" can hide dozens of undeclared components, including known allergens. There is no way to tell from the label what is actually in it.",
  },
  {
    match: /phenoxyethanol/i,
    name: "Phenoxyethanol",
    concern: "moderate",
    role: "Preservative",
    effect: "Can sting or irritate skin and eyes, mainly on sensitive or broken skin.",
    explanation:
      "A widely used preservative that is generally well tolerated, but can irritate the skin and is restricted to 1% in the EU.",
  },
  {
    match: /cocamide (?:mea|dea)|\b(?:lauramide|oleamide) dea\b|\bdea\b/i,
    name: "Cocamide MEA/DEA",
    concern: "moderate",
    role: "Foam booster and thickener",
    effect:
      "Can carry nitrosamine traces from manufacturing, a group of compounds linked to cancer in animal studies.",
    explanation:
      "Ethanolamide surfactants can carry nitrosamine impurities from manufacturing, which is why the DEA versions are restricted in the EU.",
  },
  {
    match: /\bext\.? violet\b|\bci \d{5}\b|\b(?:fd&c|d&c) (?:red|blue|yellow|violet|green)\b/i,
    name: "Synthetic colourant",
    concern: "moderate",
    role: "Colour",
    effect:
      "No benefit for your skin, and some dyes in this family can trigger irritation or allergy.",
    explanation:
      "A synthetic dye added purely for looks. It does nothing for your skin, and some of this family are sensitisers.",
  },

  {
    match: /sodium (?:laureth|lauryl) sulfate|\bsles\b|\bsls\b|ammonium laureth sulfate/i,
    name: "Sulfate surfactant",
    concern: "low",
    role: "Cleansing agent",
    explanation:
      "An effective cleanser that can strip and irritate the skin on sensitive or frequently washed hands.",
  },
  {
    match: /\bpareth\b|\bceteareth\b|\blaureth\b|\bsteareth\b/i,
    name: "Ethoxylated surfactant",
    concern: "low",
    role: "Cleansing agent",
    explanation:
      "An ethoxylated cleanser. The chemistry is effective and widely used, but the process can leave trace impurities behind.",
  },
  {
    match: /cocamidopropyl betaine/i,
    name: "Cocamidopropyl betaine",
    concern: "low",
    role: "Mild cleansing agent and foam booster",
    explanation:
      "A gentle coconut-derived cleanser. A recognised, if uncommon, cause of contact allergy.",
  },
  {
    match: /\bpeg-\d+|polyethylene glycol|\bppg-\d+/i,
    name: "PEG compound",
    concern: "low",
    role: "Emulsifier or texture agent",
    explanation:
      "PEG compounds soften and blend the formula. Well tolerated, though the manufacturing process can leave trace contaminants.",
  },
  {
    match: /tetrasodium (?:edta|etidronate)|disodium edta|\bedta\b/i,
    name: "EDTA chelator",
    concern: "low",
    role: "Keeps the formula stable in hard water",
    explanation:
      "Binds minerals so the product still lathers and keeps. Low concern for skin, but it does not break down easily in the environment.",
  },
  {
    match: /propylene glycol|butylene glycol|\bpentylene glycol\b/i,
    name: "Glycol humectant",
    concern: "low",
    role: "Holds moisture and carries other ingredients",
    explanation:
      "A common carrier and humectant. Occasionally irritating on very sensitive skin, otherwise low concern.",
  },
  {
    match: /polyquaternium-\d+|\bquaternium\b/i,
    name: "Polyquaternium conditioner",
    concern: "low",
    role: "Conditioning agent",
    explanation:
      "A synthetic conditioner that leaves skin feeling smooth. Low concern for health, poorly biodegradable.",
  },
  {
    match: /dimethicone|siloxane|cyclopenta|cyclotetra|\bsilicone\b/i,
    name: "Silicone",
    concern: "low",
    role: "Smoothing agent",
    explanation:
      "Gives a silky feel. Low concern on skin, though some of this family raise environmental questions.",
  },
  {
    match: /sodium (?:benzoate|salicylate)|potassium sorbate|benzoic acid|sorbic acid/i,
    name: "Mild preservative",
    concern: "low",
    role: "Preservative",
    explanation:
      "A well-established preservative used at low levels and considered low risk on skin.",
  },
  {
    match: /\balcohol denat\b|\bsd alcohol\b|\bethanol\b/i,
    name: "Denatured alcohol",
    concern: "low",
    role: "Solvent",
    explanation:
      "Evaporates fast and can dry the skin when it appears high in the ingredient list.",
  },
  {
    match: /^(?:aqua|water)(?:\/| |$)|aqua\/water|\bpurified water\b/i,
    name: "Water",
    concern: "none",
    role: "Base",
    explanation: "Plain water. The base of nearly every wash.",
  },
  {
    match: /sodium chloride/i,
    name: "Sodium chloride",
    concern: "none",
    role: "Thickener",
    explanation: "Ordinary salt, used to thicken the formula. No concern.",
  },
  {
    match: /citric acid|sodium citrate|lactic acid|sodium hydroxide|sodium sulfate|glycerin|glycerol/i,
    name: "Basic formulation ingredient",
    concern: "none",
    role: "pH or texture adjustment",
    explanation: "A standard, well-understood formulation ingredient with no attention flags.",
  },
  {
    match: /poloxamer|\bpanthenol\b|tocopherol|aloe barbadensis|\bglycine\b|\bbetaine\b/i,
    name: "Skin-friendly ingredient",
    concern: "none",
    role: "Conditioning or protective",
    explanation: "A mild, well-tolerated ingredient with no attention flags.",
  },
  {
    match: /sodium hyaluronate|hyaluronic acid|\bpropanediol\b|\blecithin\b|hydrogenated starch hydrolysate|\berythritol\b|niacinamide|\bsqualane\b|\ballantoin\b|\bureal?\b/i,
    name: "Humectant or skin conditioner",
    concern: "none",
    role: "Draws in and holds moisture",
    explanation: "A well-tolerated moisturising ingredient with no attention flags.",
  },
  {
    match: /hydroxyacetophenone|ethoxydiglycol|\bpentylene glycol\b|caprylyl glycol|\bxanthan gum\b|\bglyceryl stearate\b/i,
    name: "Mild formulation ingredient",
    concern: "none",
    role: "Solvent, stabiliser or texture",
    explanation: "A standard low-concern ingredient used to keep the formula stable.",
  },
  {
    match: /(?:hibiscus|aphanizomenon|camellia|chamomilla|calendula|rosa|citrus)[a-z ]*extract|\bfruit extract\b|\bflower extract\b|\bleaf extract\b/i,
    name: "Plant extract",
    concern: "none",
    role: "Botanical additive",
    explanation: "A botanical extract used in small amounts. No attention flags.",
  },

  {
    match: /lauric acid|myristic acid|stearic acid|palmitic acid|coconut acid/i,
    name: "Fatty acid",
    concern: "none",
    role: "Soap base",
    explanation: "A plant-derived fatty acid used to build the soap base. No concern.",
  },
  {
    match: /petrolatum|mineral oil|paraffinum liquidum/i,
    name: "Petrolatum",
    concern: "low",
    role: "Occlusive that seals moisture in",
    explanation:
      "Cosmetic-grade petrolatum is refined and considered safe on skin, but it is a petroleum by-product with no benefit beyond sealing water in.",
  },
  {
    match: /acrylates? (?:co)?polymer|carbomer/i,
    name: "Acrylates copolymer",
    concern: "low",
    role: "Thickener and film former",
    explanation:
      "A synthetic thickener with no known health flags on skin. It is here for texture, not for your skin.",
  },
  {
    match: /hydrated silica|\bsilica\b|kaolin/i,
    name: "Silica",
    concern: "none",
    role: "Mild abrasive or texture agent",
    explanation: "A finely ground mineral used for texture or gentle scrub. No attention flags.",
  },
  {
    match: /ammonium chloride|magnesium sulfate|potassium chloride/i,
    name: "Mineral salt",
    concern: "none",
    role: "Thickener",
    explanation: "A simple mineral salt used to thicken the formula. No concern.",
  },
  {
    match: /cera microcristallina|microcrystalline wax|cera alba|beeswax|candelilla|carnauba/i,
    name: "Wax",
    concern: "none",
    role: "Texture and body",
    explanation: "A wax used to give the product body. No attention flags.",
  },
  {
    match: /^ci ?\d{3,5}$|^\d{5}$/i,
    name: "Colour",
    concern: "moderate",
    role: "Colour",
    effect:
      "Purely cosmetic colour with no skin benefit, and some dyes in this family can trigger irritation.",
    explanation:
      "A synthetic colour added only for appearance. It does nothing for your skin, and some cosmetic dyes are linked to irritation, so Sláinte counts it against the score.",
  },

];

/** Splits an INCI list the way it is printed on the pack. */
export function splitCosmeticIngredients(text: string): string[] {
  return text
    .replace(/\bingredients?\s*:/i, "")
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;•·]|\s\/\s|\n/)
    .map((part) => part.replace(/[().*]+$/g, "").trim())
    .filter((part) => part.length > 1 && part.length < 90);
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Assesses every printed ingredient, in label order. */
export function assessCosmeticIngredients(text: string): CosmeticIngredientEntry[] {
  const seen = new Set<string>();
  const entries: CosmeticIngredientEntry[] = [];

  for (const raw of splitCosmeticIngredients(text)) {
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const hit = KNOWN.find((entry) => entry.match.test(raw));
    if (hit) {
      entries.push({
        name: titleCase(raw),
        displayName: titleCase(raw),
        concern: hit.concern,
        known: true,
        role: hit.role,
        effect: hit.effect,
        explanation: hit.explanation,
      });

    } else {
      entries.push({
        name: titleCase(raw),
        displayName: titleCase(raw),
        concern: "none",
        known: false,
        explanation:
          "Sláinte does not have a risk assessment for this ingredient yet, so it is shown as unrated rather than treated as safe.",
      });
    }
  }

  return entries;
}
