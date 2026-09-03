import { ADDITIVE_MASTER, type AdditiveMasterRecord } from "./additive-data";
import { ADDITIVE_SCORE_FLOOR, SWEETENER_PENALTY } from "./thresholds";
import type { Concern, IngredientAssessment } from "./types";

export interface AdditiveRecord {
  code: string;
  name: string;
  category: string;
  functionalClass: string;
  /** Editorial Sláinte attention profile, 0 to 100. Higher means less attention. Never shown as a number. */
  attentionScore: number;
  attentionBand: string;
  reviewLevel: string;
  euFoodStatus: string;
  regulatoryNote: string;
  flags: string[];
  concern: Concern;
  evidenceLevel: IngredientAssessment["evidenceLevel"];
  explanation: string;
}

/**
 * Maps the master attention band, review level and EU status onto the four
 * attention levels the interface already uses. This is an attention profile,
 * not a safety or medical judgement.
 */
function concernOf(row: AdditiveMasterRecord): Concern {
  if (row.st === "not_currently_authorised_for_food") return "high";
  if (row.rl === "regulatory_attention" || row.rl === "high") return "high";
  if (row.b === "high_attention") return "high";
  if (row.b === "higher_attention") return "moderate";
  if (row.b === "moderate_attention") return "low";
  return "none";
}

function evidenceOf(row: AdditiveMasterRecord): IngredientAssessment["evidenceLevel"] {
  return row.st === "not_currently_authorised_for_food" ? "strong" : "moderate";
}

function toRecord(row: AdditiveMasterRecord): AdditiveRecord {
  return {
    code: row.e,
    name: row.n,
    category: row.c,
    functionalClass: row.fc,
    attentionScore: row.s,
    attentionBand: row.b,
    reviewLevel: row.rl,
    euFoodStatus: row.st,
    regulatoryNote: row.rn,
    flags: row.f ? row.f.split("|").filter(Boolean) : [],
    concern: concernOf(row),
    evidenceLevel: evidenceOf(row),
    explanation:
      row.x ||
      "Sláinte recognises this additive and has no specific attention note on file for it.",
  };
}

/** Normalises E330, E 330, e-330 and e330 to the same deterministic lookup key. */
function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[\s._-]+/g, "");
}

const BY_KEY: Map<string, AdditiveRecord> = (() => {
  const map = new Map<string, AdditiveRecord>();
  for (const row of ADDITIVE_MASTER) {
    const record = toRecord(row);
    const keys = [row.e, row.k, ...(row.a ? row.a.split("|") : [])];
    for (const key of keys) {
      const normalized = normalizeKey(key);
      if (normalized && !map.has(normalized)) map.set(normalized, record);
    }
  }
  return map;
})();

const BY_NAME: Map<string, AdditiveRecord> = (() => {
  const map = new Map<string, AdditiveRecord>();
  for (const row of ADDITIVE_MASTER) {
    const record = toRecord(row);
    for (const part of row.n.split(";")) {
      const key = part.trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, record);
    }
  }
  return map;
})();

export function additiveByCode(code: string): AdditiveRecord | undefined {
  const direct = BY_KEY.get(normalizeKey(code));
  if (direct) return direct;
  // Fall back to the base number when a lettered variant is not on file.
  const base = code.toUpperCase().match(/E\s?(\d{3})/);
  return base ? BY_KEY.get(normalizeKey(`e${base[1]}`)) : undefined;
}

/** Finds an additive record from a plain ingredient name, for example "aspartame". */
export function additiveByName(
  name: string,
): { code: string; record: AdditiveRecord } | undefined {
  const record = BY_NAME.get(name.trim().toLowerCase());
  return record ? { code: record.code, record } : undefined;
}

export function additiveCodeFromText(text: string): string | null {
  return codeOf(text);
}

const SWEETENER_CODES = new Set([
  "E950",
  "E951",
  "E952",
  "E954",
  "E955",
  "E960",
  "E961",
  "E962",
]);

/** Extracts a canonical E number from an Open Food Facts tag or label fragment. */
function codeOf(tag: string): string | null {
  const match = tag.toUpperCase().match(/E\s?-?(\d{3}[A-Z]?)/);
  if (!match) return null;
  const raw = `E${match[1]}`;
  const record = additiveByCode(raw);
  return record ? record.code : raw.replace(/[A-Z]$/, "");
}

export function assessAdditives(additiveTags: string[]): IngredientAssessment[] {
  const seen = new Set<string>();
  const out: IngredientAssessment[] = [];

  for (const tag of additiveTags) {
    const code = codeOf(tag);
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const record = additiveByCode(code);
    out.push({
      ingredient: tag,
      normalizedName: record ? `${record.code} ${record.name}` : code,
      concern: record ? record.concern : "none",
      evidenceLevel: record ? record.evidenceLevel : "insufficient",
      explanation: record
        ? record.explanation
        : "Sláinte has no record on file for this additive yet.",
      flags: record ? record.flags : [],
      euFoodStatus: record?.euFoodStatus,
      regulatoryNote: record?.regulatoryNote || undefined,
      functionalClass: record?.category,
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
  // Bounded below, so no single ingredient can destroy an otherwise good product.
  return Math.max(ADDITIVE_SCORE_FLOOR, Math.min(100, Math.round(score)));
}

/** Distinct artificial sweeteners present, by canonical E number. */
export function sweetenerCodes(additiveTags: string[]): string[] {
  const found = new Set<string>();
  for (const tag of additiveTags) {
    const code = codeOf(tag);
    if (code && SWEETENER_CODES.has(code)) found.add(code);
  }
  return [...found];
}

export function containsSweetener(additiveTags: string[]): boolean {
  return sweetenerCodes(additiveTags).length > 0;
}

/**
 * Escalating but capped penalty for artificial sweeteners. Applied to the final
 * score, because a sweetener blend is a property of the whole product rather
 * than of its nutrition table.
 */
export function sweetenerPenalty(count: number): number {
  if (count <= 0) return 0;
  const raw = SWEETENER_PENALTY.first + (count - 1) * SWEETENER_PENALTY.additional;
  return Math.min(SWEETENER_PENALTY.max, raw);
}
