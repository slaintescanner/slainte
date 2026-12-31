/**
 * Sláinte's own category layer. Source categories are messy and multilingual, so
 * we map them onto a small, stable list and record how sure we are.
 *
 * Non-food packs are settled first, sharing the very patterns the cosmetic and
 * household scoring uses, so a body wash called "Shower Milk" can never be
 * filed as a dairy product.
 */

import {
  COSMETIC_PATTERN,
  HOUSEHOLD_PATTERN,
  HOUSEHOLD_BRAND_PATTERN,
  NON_FOOD_NAME_PATTERN,
  looksLikeInciList,
} from "@/services/score/cosmeticScore";
import {
  ALCOHOL_BRAND_PATTERN,
  ALCOHOL_FREE_PATTERN,
  ALCOHOL_INGREDIENT_PATTERN,
  ALCOHOL_PATTERN,
  withoutSoftDrinkNames,
  BEVERAGE_NAME_PATTERN,
} from "@/services/score/thresholds";
import { crispShelf } from "./crispCategory";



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
  "personal_care",
  "household_cleaning",
  "non_food_other",
  "butter",
  "cheese",
  "cream",
  "eggs",
  "potatoes",
  "deli_meats",
  "alcoholic_drinks",
  "beverages",
  "food",
  "other",
  "unknown",



] as const;

export type SláinteCategory = (typeof SLÁINTE_CATEGORIES)[number];
export type CategoryConfidence = "high" | "medium" | "low" | "none";

/** Foods and soft drinks whose names borrow drink words: wine gums, ginger beer. */
const ALCOHOL_LOOKALIKE_PATTERN =
  /wine gums?|ginger beer|root beer|rum (?:and|&|n) raisin|beer batter|(?:cider|wine|malt) vinegar|gingerbread|ginger ale|shandy bass|\bgum\b|jelly|sweets|chocolate|sauce|gravy|stock|marinade|cake|pudding|trifle|mustard|marmalade|jam\b|bbq|barbecue|\brub\b|fudge|toffee|creams?\b|biscuits?|\bmix\b|chilli|recipe|lountza|morue|bouch[eé]es|glaze|ice cream|truffles?|wine guns|liqueurs\b|smok(?:e)?y/i;

/** Alcohol-free beers and brands that only make alcohol-free drinks. */
const ALCOHOL_FREE_EXTRA = /(?:^|\s)0\s*%|impossibrew|lost af|\bzero\b/i;

/** Keyword rules, most specific first so "energy drink" beats "drink". */
const RULES: Array<{ category: SláinteCategory; keywords: string[]; confidence: CategoryConfidence }> = [
  { category: "energy_drinks", keywords: ["energy drink", "energy-drink"], confidence: "high" },
  { category: "sports_drinks", keywords: ["sports drink", "isotonic"], confidence: "high" },
  { category: "protein_powders", keywords: ["protein powder", "whey", "casein"], confidence: "high" },
  { category: "protein_drinks", keywords: ["protein drink", "protein shake"], confidence: "high" },
  { category: "supplements", keywords: ["supplement", "vitamin", "mineral", "creatine", "omega", "capsule", "tablet", "cod liver"], confidence: "high" },
  { category: "breakfast_cereal", keywords: ["breakfast cereal", "muesli", "granola", "porridge", "oat flake"], confidence: "high" },
  { category: "cereal", keywords: ["cereal", "oats", "oatlet", "oatmeal"], confidence: "medium" },
  { category: "plant_milk", keywords: ["oat drink", "soy drink", "almond drink", "plant milk", "plant-based milk", "oat milk", "soy milk", "almond milk"], confidence: "high" },
  { category: "milk", keywords: ["milk", "dairy drink"], confidence: "medium" },
  { category: "yogurt", keywords: ["yogurt", "yoghurt", "yaourt"], confidence: "high" },
  { category: "nuts", keywords: ["peanut butter", "nut butter", "almond butter", "cashew butter"], confidence: "high" },
  { category: "butter", keywords: ["butter", "spreadable", "dairy spread", "margarine"], confidence: "medium" },
  { category: "cheese", keywords: ["cheese", "cheddar", "mozzarella", "feta", "brie", "parmesan"], confidence: "high" },
  { category: "eggs", keywords: ["free range eggs", "eggs"], confidence: "medium" },
  { category: "deli_meats", keywords: ["ham", "rasher", "bacon", "sausage", "black pudding", "white pudding", "salami", "chorizo", "deli slice"], confidence: "high" },
  { category: "potatoes", keywords: ["potato", "rooster", "maris piper", "mash"], confidence: "medium" },

  { category: "chocolate", keywords: ["chocolate", "cocoa", "chocolat", "hazelnut spread"], confidence: "high" },
  { category: "biscuits", keywords: ["biscuit", "cookie", "cracker"], confidence: "high" },
  { category: "sweets", keywords: ["candy", "candies", "sweets", "confectioner", "gum", "gums", "winegum", "gummi", "gummy", "jelly"], confidence: "high" },
  { category: "crisps", keywords: ["crisp", "chips", "tortilla"], confidence: "high" },
  { category: "ice_cream", keywords: ["ice cream", "gelato", "frozen dessert"], confidence: "high" },
  { category: "cream", keywords: ["double cream", "single cream", "whipping cream", "fresh cream", "sour cream", "creme fraiche"], confidence: "high" },

  { category: "bread", keywords: ["bread", "loaf", "baguette", "bread roll", "bap"], confidence: "high" },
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

/** Short keywords that sit inside other words: "gum" is in "legumes", which filed lentils and beans as sweets. */
const WHOLE_WORD_KEYWORDS = new Map([["gum", /\bgum\b/], ["gums", /\bgums\b/]]);

export interface CategoryMatch {
  category: SláinteCategory;
  confidence: CategoryConfidence;
  matchedSource: string | null;
}

/** Catalogues that only ever carry non-food packs. */
const BEAUTY_SOURCES = ["open_beauty_facts"];
const HOUSEHOLD_SOURCES = ["open_products_facts"];

/**
 * Classifies from the source category tags plus the product name. Non-food packs
 * are settled first, so food words borrowed by washes and cleaners cannot pull
 * them into a food bucket. Nothing is forced: an unmatched product stays unknown
 * rather than being guessed into a bucket it may not belong to.
 */
export function classifyCategory(input: {
  categoryTags?: string[] | undefined;
  productName?: string | undefined;
  brand?: string | null | undefined;
  source?: string | null | undefined;
  ingredientsText?: string | null | undefined;
  hasNutrition?: boolean | undefined;
}): CategoryMatch {
  const haystacks = [
    ...(input.categoryTags ?? []).map((tag) => tag.toLowerCase().replace(/-/g, " ")),
    ...(input.productName ? [input.productName.toLowerCase()] : []),
    ...(input.brand ? [input.brand.toLowerCase()] : []),
  ];
  const joined = haystacks.join(" ");

  // 1. Wording that only ever describes a cleaner or a personal-care pack. This
  //    runs before every food keyword, so "milk", "butter", "cream" or "sugar"
  //    on a wash or a cleaner cannot pull it onto the food path.
  const cosmeticWording = COSMETIC_PATTERN.test(joined) || NON_FOOD_NAME_PATTERN.test(joined);
  if (HOUSEHOLD_PATTERN.test(joined) || (!cosmeticWording && HOUSEHOLD_BRAND_PATTERN.test(joined))) {
    return { category: "household_cleaning", confidence: "high", matchedSource: joined };
  }
  if (cosmeticWording) {
    return { category: "personal_care", confidence: "high", matchedSource: joined };
  }

  // 2. The catalogue itself only carries non-food packs. With no wording or
  //    ingredient signal the shelf stays deliberately vague, never guessed.
  if (input.source && BEAUTY_SOURCES.includes(input.source)) {
    return { category: "personal_care", confidence: "medium", matchedSource: input.source };
  }

  // 3. A cosmetics or cleaning ingredient list with no nutrition panel settles it
  //    even when the name reads like a food ("Shower Milk", "Body Butter").
  if (!input.hasNutrition && looksLikeInciList(input.ingredientsText)) {
    return { category: "personal_care", confidence: "medium", matchedSource: "ingredient list" };
  }

  // 4. Alcohol is kept and scored (capped in Bad); alcohol-free versions are
  //    filed as drinks so the beverage sugar and sweetener rules apply.
  const nameAndBrand = [input.productName ?? "", input.brand ?? ""].join(" ");
  const alcoholFree =
    ALCOHOL_FREE_PATTERN.test(nameAndBrand) || ALCOHOL_FREE_EXTRA.test(nameAndBrand);
  if (
    !alcoholFree &&
    !ALCOHOL_LOOKALIKE_PATTERN.test(nameAndBrand) &&
    (ALCOHOL_PATTERN.test(withoutSoftDrinkNames(nameAndBrand)) ||
      ALCOHOL_BRAND_PATTERN.test(nameAndBrand) ||
      ALCOHOL_INGREDIENT_PATTERN.test(input.ingredientsText ?? ""))
  ) {
    return { category: "alcoholic_drinks", confidence: "high", matchedSource: nameAndBrand };
  }

  if (crispShelf({ name: input.productName, brand: input.brand })) {
    return { category: "crisps", confidence: "high", matchedSource: nameAndBrand };
  }

  for (const rule of RULES) {
    for (const keyword of rule.keywords) {
      const whole = WHOLE_WORD_KEYWORDS.get(keyword);
      const hit = haystacks.find((value) => (whole ? whole.test(value) : value.includes(keyword)));
      if (hit) {
        return { category: rule.category, confidence: rule.confidence, matchedSource: hit };
      }
    }
  }

  if (alcoholFree || BEVERAGE_NAME_PATTERN.test(nameAndBrand)) {
    return { category: "beverages", confidence: "medium", matchedSource: nameAndBrand };
  }

  // The general product catalogue mixes shelves, so an unmatched pack from it is
  // recorded as non-food without claiming which shelf it belongs to.
  if (input.source && HOUSEHOLD_SOURCES.includes(input.source) && !input.hasNutrition) {
    return { category: "non_food_other", confidence: "low", matchedSource: input.source };
  }

  // 5. A food with a full nutrition panel but no aisle match still scores on the
  //    general food scale rather than sitting unscored.
  if (input.hasNutrition) {
    return { category: "food", confidence: "low", matchedSource: "nutrition panel" };
  }

  return { category: "unknown", confidence: "none", matchedSource: null };



}
