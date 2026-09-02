export type FoodCategory = "general" | "beverage" | "cheese" | "fat_oil";

export type ScoreBand = "Excellent" | "Very good" | "Good" | "Consider" | "Poor";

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
  additives: IngredientAssessment[];
  flaggedIngredients: IngredientAssessment[];
  criticalFlag: boolean;
  reasons: string[];
  organic: boolean;
}
