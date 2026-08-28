import type { Concern, IngredientAssessment } from "./types";

export interface AdditiveRecord {
  name: string;
  concern: Concern;
  evidenceLevel: IngredientAssessment["evidenceLevel"];
  explanation: string;
}

/**
 * Small evidence oriented additive reference. Concern reflects how strongly
 * current evidence supports caution at realistic exposure, not a claim of harm.
 */
const ADDITIVES: Record<string, AdditiveRecord> = {
  E102: { name: "Tartrazine", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic colour linked in some studies to activity and attention effects in children." },
  E104: { name: "Quinoline yellow", concern: "moderate", evidenceLevel: "limited", explanation: "A synthetic colour with restricted use in several regions." },
  E110: { name: "Sunset yellow", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic colour carrying an activity and attention warning in the EU." },
  E122: { name: "Carmoisine", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic colour carrying an activity and attention warning in the EU." },
  E124: { name: "Ponceau 4R", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic colour carrying an activity and attention warning in the EU." },
  E129: { name: "Allura red", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic colour carrying an activity and attention warning in the EU." },
  E171: { name: "Titanium dioxide", concern: "high", evidenceLevel: "strong", explanation: "No longer considered safe as a food additive in the EU because genotoxicity could not be ruled out." },
  E220: { name: "Sulphur dioxide", concern: "moderate", evidenceLevel: "moderate", explanation: "A sulphite preservative that can trigger reactions in sensitive people, especially asthmatics." },
  E223: { name: "Sodium metabisulphite", concern: "moderate", evidenceLevel: "moderate", explanation: "A sulphite preservative that can trigger reactions in sensitive people." },
  E211: { name: "Sodium benzoate", concern: "moderate", evidenceLevel: "limited", explanation: "A preservative that can form benzene with vitamin C in acidic drinks." },
  E202: { name: "Potassium sorbate", concern: "low", evidenceLevel: "limited", explanation: "A widely used preservative with a low level of current concern." },
  E249: { name: "Potassium nitrite", concern: "high", evidenceLevel: "strong", explanation: "Nitrite curing agents can form nitrosamines, which are classified as probably carcinogenic." },
  E250: { name: "Sodium nitrite", concern: "high", evidenceLevel: "strong", explanation: "Nitrite curing agents can form nitrosamines, which are classified as probably carcinogenic." },
  E251: { name: "Sodium nitrate", concern: "moderate", evidenceLevel: "moderate", explanation: "A curing agent that can convert to nitrite in food and the body." },
  E252: { name: "Potassium nitrate", concern: "moderate", evidenceLevel: "moderate", explanation: "A curing agent that can convert to nitrite in food and the body." },
  E320: { name: "BHA", concern: "moderate", evidenceLevel: "moderate", explanation: "A synthetic antioxidant with debated long term exposure concerns." },
  E321: { name: "BHT", concern: "moderate", evidenceLevel: "limited", explanation: "A synthetic antioxidant with debated long term exposure concerns." },
  E407: { name: "Carrageenan", concern: "moderate", evidenceLevel: "limited", explanation: "A thickener with ongoing debate about gut effects at higher intakes." },
  E621: { name: "Monosodium glutamate", concern: "low", evidenceLevel: "moderate", explanation: "A flavour enhancer considered safe at normal use levels, with an intake limit set in the EU." },
  E950: { name: "Acesulfame K", concern: "low", evidenceLevel: "limited", explanation: "A sweetener authorised within an acceptable daily intake." },
  E951: { name: "Aspartame", concern: "moderate", evidenceLevel: "limited", explanation: "Classified as possibly carcinogenic by IARC, while intake limits were left unchanged." },
  E952: { name: "Cyclamate", concern: "moderate", evidenceLevel: "limited", explanation: "A sweetener restricted in some regions." },
  E954: { name: "Saccharin", concern: "low", evidenceLevel: "limited", explanation: "A sweetener authorised within an acceptable daily intake." },
  E955: { name: "Sucralose", concern: "low", evidenceLevel: "limited", explanation: "A sweetener authorised within an acceptable daily intake." },
  E338: { name: "Phosphoric acid", concern: "low", evidenceLevel: "limited", explanation: "Added phosphates are worth limiting for people with kidney concerns." },
  E450: { name: "Diphosphates", concern: "low", evidenceLevel: "limited", explanation: "Added phosphates are worth limiting for people with kidney concerns." },
  // Common additives with no current concern on file, listed so the score can be checked line by line.
  E100: { name: "Curcumin", concern: "none", evidenceLevel: "moderate", explanation: "A colour from turmeric with no current concern at normal use levels." },
  E160a: { name: "Carotenes", concern: "none", evidenceLevel: "moderate", explanation: "A natural colour with no current concern at normal use levels." },
  E296: { name: "Malic acid", concern: "none", evidenceLevel: "moderate", explanation: "An acidity regulator found naturally in fruit." },
  E300: { name: "Ascorbic acid", concern: "none", evidenceLevel: "strong", explanation: "Vitamin C used as an antioxidant, with no concern at food use levels." },
  E306: { name: "Tocopherols", concern: "none", evidenceLevel: "moderate", explanation: "Vitamin E antioxidants, with no concern at food use levels." },
  E322: { name: "Lecithins", concern: "none", evidenceLevel: "strong", explanation: "An emulsifier usually from soy or sunflower, with no current concern." },
  E330: { name: "Citric acid", concern: "none", evidenceLevel: "strong", explanation: "An acidity regulator found naturally in citrus fruit." },
  E331: { name: "Sodium citrates", concern: "none", evidenceLevel: "moderate", explanation: "An acidity regulator with no current concern at normal use levels." },
  E333: { name: "Calcium citrates", concern: "none", evidenceLevel: "moderate", explanation: "An acidity regulator with no current concern at normal use levels." },
  E406: { name: "Agar", concern: "none", evidenceLevel: "moderate", explanation: "A seaweed gelling agent with no current concern." },
  E410: { name: "Locust bean gum", concern: "none", evidenceLevel: "moderate", explanation: "A plant thickener with no current concern." },
  E412: { name: "Guar gum", concern: "none", evidenceLevel: "moderate", explanation: "A plant thickener with no current concern at food use levels." },
  E414: { name: "Acacia gum", concern: "none", evidenceLevel: "moderate", explanation: "A plant thickener with no current concern." },
  E415: { name: "Xanthan gum", concern: "none", evidenceLevel: "moderate", explanation: "A fermentation derived thickener with no current concern." },
  E440: { name: "Pectins", concern: "none", evidenceLevel: "strong", explanation: "A fruit fibre gelling agent with no current concern." },
  E471: { name: "Mono and diglycerides of fatty acids", concern: "none", evidenceLevel: "limited", explanation: "A very common emulsifier with no specific concern on file, though it signals processing." },
  E500: { name: "Sodium carbonates", concern: "none", evidenceLevel: "strong", explanation: "A raising agent with no current concern." },
  E501: { name: "Potassium carbonates", concern: "none", evidenceLevel: "moderate", explanation: "A raising agent with no current concern." },
  E503: { name: "Ammonium carbonates", concern: "none", evidenceLevel: "moderate", explanation: "A raising agent with no current concern." },
  E504: { name: "Magnesium carbonates", concern: "none", evidenceLevel: "moderate", explanation: "An anti caking agent with no current concern." },
};


export function additiveByCode(code: string): AdditiveRecord | undefined {
  return ADDITIVES[code.toUpperCase()];
}

const NAME_INDEX: Record<string, { code: string; record: AdditiveRecord }> = Object.fromEntries(
  Object.entries(ADDITIVES).map(([code, record]) => [record.name.toLowerCase(), { code, record }]),
);

/** Finds an additive record from a plain ingredient name, for example "aspartame". */
export function additiveByName(
  name: string,
): { code: string; record: AdditiveRecord } | undefined {
  return NAME_INDEX[name.trim().toLowerCase()];
}

export function additiveCodeFromText(text: string): string | null {
  return codeOf(text);
}

const SWEETENER_CODES = new Set(["E950", "E951", "E952", "E954", "E955", "E960", "E961", "E962"]);

function codeOf(tag: string): string | null {
  const match = tag.toUpperCase().match(/E\s?(\d{3}[A-Z]?)/);
  return match ? `E${match[1]!.replace(/[A-Z]$/, "")}` : null;
}

export function assessAdditives(additiveTags: string[]): IngredientAssessment[] {
  const seen = new Set<string>();
  const out: IngredientAssessment[] = [];

  for (const tag of additiveTags) {
    const code = codeOf(tag);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const record = ADDITIVES[code];
    out.push({
      ingredient: tag,
      normalizedName: record ? `${code} ${record.name}` : code,
      concern: record ? record.concern : "none",
      evidenceLevel: record ? record.evidenceLevel : "insufficient",
      explanation: record
        ? record.explanation
        : "Nura has no specific concern on file for this additive at typical use levels.",
    });
  }

  return out;
}

export const ADDITIVE_PENALTY: Record<Concern, number> = { none: 0, low: 4, moderate: 14, high: 32 };
const PENALTY = ADDITIVE_PENALTY;


export function ingredientScore(assessments: IngredientAssessment[]): number {
  let score = 100;
  for (const item of assessments) score -= PENALTY[item.concern];
  // Long additive lists carry a small extra penalty for overall complexity.
  if (assessments.length > 6) score -= (assessments.length - 6) * 2;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function containsSweetener(additiveTags: string[]): boolean {
  return additiveTags.some((tag) => {
    const code = codeOf(tag);
    return code ? SWEETENER_CODES.has(code) : false;
  });
}
