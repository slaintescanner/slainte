/**
 * Sláinte's own category layer. Source categories are messy and multilingual, so
 * we map them onto a small, stable list and record how sure we are.
 */

export const SLÁINTE_CATEGORIES = [
  "soft_drinks",
  "energy_drinks",
  "sports_drinks",
  "protein_drinks",
  "protein_powders",
  "milk",
  "plant_milk",
  "yogurt",
  "cereal",
  "breakfast_cereal",
  "bread",
  "wraps",
  "crisps",
  "snacks",
  "chocolate",
  "sweets",
  "biscuits",
  "ice_cream",
  "ready_meals",
  "sauces",
  "condiments",
  "canned_food",
  "frozen_food",
  "meat",
  "fish",
  "meat_alternatives",
  "fruit",
  "vegetables",
  "nuts",
  "seeds",
  "coffee",
  "tea",
  "supplements",
  "other",
  "unknown",
] as const;

export type SláinteCategory = (typeof SLÁINTE_CATEGORIES)[number];
export type CategoryConfidence = "high" | "medium" | "low" | "none";

/** Keyword rules, most specific first so "energy drink" beats "drink". */
const RULES: Array<{ category: SláinteCategory; keywords: string[]; confidence: CategoryConfidence }> = [
  { category: "energy_drinks", keywords: ["energy drink", "energy-drink"], confidence: "high" },
  { category: "sports_drinks", keywords: ["sports drink", "isotonic"], confidence: "high" },
  { category: "protein_powders", keywords: ["protein powder", "whey", "casein"], confidence: "high" },
  { category: "protein_drinks", keywords: ["protein drink", "protein shake"], confidence: "high" },
  { category: "supplements", keywords: ["supplement", "vitamin", "mineral", "creatine", "omega", "capsule", "tablet", "cod liver"], confidence: "high" },
  { category: "breakfast_cereal", keywords: ["breakfast cereal", "muesli", "granola", "porridge", "oat flake"], confidence: "high" },
  { category: "cereal", keywords: ["cereal", "oats"], confidence: "medium" },
  { category: "plant_milk", keywords: ["oat drink", "soy drink", "almond drink", "plant milk", "plant-based milk", "oat milk", "soy milk", "almond milk"], confidence: "high" },
  { category: "milk", keywords: ["milk", "dairy drink"], confidence: "medium" },
  { category: "yogurt", keywords: ["yogurt", "yoghurt", "yaourt"], confidence: "high" },
  { category: "chocolate", keywords: ["chocolate", "cocoa", "chocolat", "hazelnut spread"], confidence: "high" },
  { category: "biscuits", keywords: ["biscuit", "cookie", "cracker"], confidence: "high" },
  { category: "sweets", keywords: ["candy", "sweets", "confectionery", "gum", "jelly"], confidence: "high" },
  { category: "crisps", keywords: ["crisp", "chips", "tortilla"], confidence: "high" },
  { category: "ice_cream", keywords: ["ice cream", "gelato", "frozen dessert"], confidence: "high" },
  { category: "bread", keywords: ["bread", "loaf", "baguette", "roll"], confidence: "high" },
  { category: "wraps", keywords: ["wrap", "tortilla wrap", "pita"], confidence: "high" },
  { category: "ready_meals", keywords: ["ready meal", "prepared dish", "microwave meal", "pizza"], confidence: "medium" },
  { category: "sauces", keywords: ["sauce", "ketchup", "mayonnaise", "dressing"], confidence: "high" },
  { category: "condiments", keywords: ["condiment", "mustard", "vinegar", "seasoning"], confidence: "medium" },
  { category: "canned_food", keywords: ["canned", "tinned", "in brine"], confidence: "medium" },
  { category: "frozen_food", keywords: ["frozen"], confidence: "medium" },
  { category: "meat_alternatives", keywords: ["meat alternative", "meat substitute", "tofu", "seitan", "tempeh", "vegan burger"], confidence: "high" },
  { category: "meat", keywords: ["meat", "chicken", "beef", "pork", "sausage", "bacon", "ham"], confidence: "medium" },
  { category: "fish", keywords: ["fish", "salmon", "tuna", "seafood", "sardine"], confidence: "medium" },
  { category: "nuts", keywords: ["nut", "peanut", "almond", "cashew"], confidence: "medium" },
  { category: "seeds", keywords: ["seed", "chia", "flax"], confidence: "medium" },
  { category: "fruit", keywords: ["fruit", "apple", "banana", "berries"], confidence: "low" },
  { category: "vegetables", keywords: ["vegetable", "salad", "carrot", "tomato"], confidence: "low" },
  { category: "coffee", keywords: ["coffee", "espresso", "café"], confidence: "high" },
  { category: "tea", keywords: ["tea", "infusion", "thé"], confidence: "high" },
  { category: "snacks", keywords: ["snack", "bar"], confidence: "low" },
  { category: "soft_drinks", keywords: ["soft drink", "soda", "cola", "lemonade", "carbonated"], confidence: "high" },
];

export interface CategoryMatch {
  category: SláinteCategory;
  confidence: CategoryConfidence;
  matchedSource: string | null;
}

/**
 * Classifies from the source category tags plus the product name. Nothing is
 * forced: an unmatched product stays unknown rather than being guessed into a
 * bucket it may not belong to.
 */
export function classifyCategory(input: {
  categoryTags?: string[] | undefined;
  productName?: string | undefined;
}): CategoryMatch {
  const haystacks = [
    ...(input.categoryTags ?? []).map((tag) => tag.toLowerCase().replace(/-/g, " ")),
    ...(input.productName ? [input.productName.toLowerCase()] : []),
  ];

  for (const rule of RULES) {
    for (const keyword of rule.keywords) {
      const hit = haystacks.find((value) => value.includes(keyword));
      if (hit) {
        return { category: rule.category, confidence: rule.confidence, matchedSource: hit };
      }
    }
  }

  return { category: "unknown", confidence: "none", matchedSource: null };
}
