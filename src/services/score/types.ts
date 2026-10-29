export type FoodCategory = "general" | "beverage" | "cheese" | "fat_oil";

export type ScoreBand = "Excellent" | "Good" | "Poor" | "Bad";

export type Confidence = "High" | "Moderate" | "Low";

export interface NutritionScoreResult {
  rawScore: number;
  normalizedScore: number;
  category: FoodCategory;
  grade: "A" | "B" | "C" | "D" | "E";
  components: {
    energy?: number;
    sugars?: number;
    saturatedFat?: number;
    salt?: number;
    fibre?: number;
    protein?: number;
    fruitVegetablePulse?: number;
  };
}

export type Concern = "none" | "low" | "moderate" | "high";

export interface IngredientAssessment {
  ingredient: string;
  normalizedName: string;
  concern: Concern;
  evidenceLevel: "strong" | "moderate" | "limited" | "insufficient";
  explanation: string;
  /** Master flags such as the EU colour warning or sulphite labelling. */
  flags?: string[] | undefined;
  euFoodStatus?: string | undefined;
  regulatoryNote?: string | undefined;
  functionalClass?: string | undefined;
}

export interface ConfidenceCheck {
  label: string;
  present: boolean;
}

export interface SláinteScoreResult {
  score: number;
  band: ScoreBand;
  confidence: Confidence;
  confidenceChecks: ConfidenceCheck[];
  nutrition: NutritionScoreResult;
  ingredientScore: number;
  qualityScore: number;
  /** Distinct artificial sweeteners found in the ingredients. */
  sweetenerCount: number;
  /** Bounded points removed from the final score for those sweeteners. */
  sweetenerPenalty: number;
  additives: IngredientAssessment[];
  flaggedIngredients: IngredientAssessment[];
  criticalFlag: boolean;
  reasons: string[];
  organic: boolean;
  /** Clean miso or cooking paste, held at the bottom of Good. */
  culinaryPaste?: boolean;
}
