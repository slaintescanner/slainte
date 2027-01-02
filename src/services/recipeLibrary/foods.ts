/**
 * The ingredients of the recipe library, each tied to one record in the UK's official food tables:
 * McCance and Widdowson's Composition of Foods Integrated Dataset 2021 (Public Health England,
 * Open Government Licence v3.0). `per100` is kcal, protein, carbohydrate and fat per 100 g, copied
 * from the record named beside it; a trace counts as 0.
 *
 * `contains` is what the food is or is always made with. `check` is what some packs carry or warn of,
 * so a person avoiding it is never shown the recipe as a match.
 */
export const ALLERGENS = ["wheat", "rye", "barley", "oats", "crustaceans", "eggs", "fish", "peanuts", "soybeans", "milk", "nuts", "celery", "mustard", "sesame", "sulphites", "lupin", "molluscs"] as const;
export type Allergen = (typeof ALLERGENS)[number];

/** What a food is, for working out diets. Cheese is apart from other dairy because of animal rennet. */
export type FoodKind = "plant" | "honey" | "egg" | "dairy" | "cheese" | "fish" | "shellfish" | "meat" | "pork";

export type Food = {
  record: string | null;
  /** Null for seasonings used by the pinch, which the sums leave out. */
  per100: readonly [kcal: number, protein: number, carbs: number, fat: number] | null;
  kind: FoodKind;
  contains: readonly Allergen[];
  check: readonly Allergen[];
};

export const FOODS = {
  oats: { record: "11-788 Porridge oats, unfortified", per100: [381.0, 10.9, 70.7, 8.1], kind: "plant", contains: ["oats"], check: ["wheat", "rye", "barley"] },
  wholemealFlour: { record: "11-889 Flour, wheat, wholemeal", per100: [327.0, 11.6, 69.9, 2.0], kind: "plant", contains: ["wheat"], check: ["rye", "barley", "oats"] },
  plainFlour: { record: "11-886 Flour, wheat, white, plain, soft", per100: [352.0, 9.1, 80.9, 1.4], kind: "plant", contains: ["wheat"], check: ["rye", "barley", "oats"] },
  wholemealBread: { record: "11-981 Bread, wholemeal, average", per100: [217.0, 9.4, 42.0, 2.5], kind: "plant", contains: ["wheat"], check: ["rye", "barley", "oats", "soybeans", "milk", "sesame"] },
  pearlBarley: { record: "11-002 Barley, pearl, raw", per100: [360.0, 7.9, 83.6, 1.7], kind: "plant", contains: ["barley"], check: ["wheat", "rye", "oats"] },
  basmati: { record: "11-857 Rice, white, basmati, raw", per100: [351.0, 8.1, 83.7, 0.5], kind: "plant", contains: [], check: [] },
  milk: { record: "12-313 Milk, semi-skimmed, pasteurised, average", per100: [46.0, 3.5, 4.7, 1.7], kind: "dairy", contains: ["milk"], check: [] },
  greekYogurt: { record: "12-555 Yogurt, Greek style, plain", per100: [133.0, 5.7, 4.8, 10.2], kind: "dairy", contains: ["milk"], check: [] },
  butter: { record: "17-661 Butter, unsalted", per100: [744.0, 0.6, 0.6, 82.2], kind: "dairy", contains: ["milk"], check: [] },
  cheddar: { record: "12-346 Cheese, Cheddar, English", per100: [416.0, 25.4, 0.1, 34.9], kind: "cheese", contains: ["milk"], check: [] },
  soyaDrink: { record: "12-524 Milk, soya, non-dairy alternative to milk, unsweetened, fortified", per100: [26.0, 2.4, 0.5, 1.6], kind: "plant", contains: ["soybeans"], check: [] },
  egg: { record: "12-937 Eggs, chicken, whole, raw", per100: [131.0, 12.6, 0.0, 9.0], kind: "egg", contains: ["eggs"], check: [] },
  salmon: { record: "16-356 Salmon, farmed, flesh only, raw", per100: [217.0, 20.4, 0.0, 15.0], kind: "fish", contains: ["fish"], check: [] },
  smokedSalmon: { record: "16-412 Salmon, smoked (cold-smoked)", per100: [184.0, 22.8, 0.5, 10.1], kind: "fish", contains: ["fish"], check: [] },
  smokedHaddock: { record: "16-492 Haddock, flesh only, smoked, raw", per100: [83.0, 19.7, 0.0, 0.5], kind: "fish", contains: ["fish"], check: [] },
  mussels: { record: "16-497 Mussels, raw", per100: [74.0, 12.1, 2.5, 1.8], kind: "shellfish", contains: ["molluscs"], check: ["crustaceans"] },
  chickenBreast: { record: "18-290 Chicken, light meat, raw", per100: [106.0, 24.0, 0.0, 1.1], kind: "meat", contains: [], check: [] },
  turkey: { record: "18-349 Turkey, light meat, raw", per100: [105.0, 24.4, 0.0, 0.8], kind: "meat", contains: [], check: [] },
  rumpSteak: { record: "18-043 Beef, rump steak, raw, lean", per100: [125.0, 22.0, 0.0, 4.1], kind: "meat", contains: [], check: [] },
  stewingLamb: { record: "18-182 Lamb, stewing, raw, lean and fat", per100: [203.0, 22.5, 0.0, 12.6], kind: "meat", contains: [], check: [] },
  porkLoin: { record: "18-519 Pork, loin medallions, raw, lean and fat", per100: [141.0, 23.0, 0.0, 5.4], kind: "pork", contains: [], check: [] },
  potato: { record: "13-489 Potatoes, old, raw, flesh only", per100: [82.0, 1.9, 19.6, 0.1], kind: "plant", contains: [], check: [] },
  newPotato: { record: "13-618 Potatoes, new and salad, flesh only, raw", per100: [68.0, 1.7, 16.1, 0.1], kind: "plant", contains: [], check: [] },
  carrot: { record: "13-496 Carrots, old, raw", per100: [34.0, 0.5, 7.7, 0.4], kind: "plant", contains: [], check: [] },
  onion: { record: "13-499 Onions, raw", per100: [35.0, 1.0, 8.0, 0.1], kind: "plant", contains: [], check: [] },
  springOnion: { record: "13-352 Spring onions, bulbs and tops, raw", per100: [23.0, 2.0, 3.0, 0.5], kind: "plant", contains: [], check: [] },
  leek: { record: "13-624 Leeks, raw", per100: [23.0, 1.5, 4.1, 0.2], kind: "plant", contains: [], check: [] },
  cabbage: { record: "13-510 Cabbage, green, raw", per100: [27.0, 2.4, 4.1, 0.2], kind: "plant", contains: [], check: [] },
  kale: { record: "13-234 Curly kale, raw", per100: [33.0, 3.4, 1.4, 1.6], kind: "plant", contains: [], check: [] },
  garlic: { record: "13-244 Garlic, raw", per100: [98.0, 7.9, 16.3, 0.6], kind: "plant", contains: [], check: [] },
  ginger: { record: "13-890 Ginger, fresh", per100: [44.0, 1.8, 8.1, 0.8], kind: "plant", contains: [], check: [] },
  mushroom: { record: "13-505 Mushrooms, white, raw", per100: [7.0, 1.0, 0.3, 0.2], kind: "plant", contains: [], check: [] },
  spinach: { record: "13-521 Spinach, baby, raw", per100: [16.0, 2.6, 0.2, 0.6], kind: "plant", contains: [], check: [] },
  cauliflower: { record: "13-512 Cauliflower, raw", per100: [30.0, 2.5, 4.4, 0.4], kind: "plant", contains: [], check: [] },
  redPepper: { record: "13-524 Pepper, capsicum, red, raw", per100: [21.0, 0.8, 4.3, 0.2], kind: "plant", contains: [], check: [] },
  cherryTomato: { record: "13-519 Tomatoes, cherry, raw", per100: [22.0, 1.1, 3.6, 0.5], kind: "plant", contains: [], check: [] },
  tinnedTomato: { record: "13-530 Tomatoes, canned, whole contents", per100: [19.0, 1.1, 3.8, 0.1], kind: "plant", contains: [], check: [] },
  peas: { record: "13-527 Peas, frozen, raw", per100: [68.0, 5.3, 10.7, 0.7], kind: "plant", contains: [], check: [] },
  avocado: { record: "14-386 Avocado, Hass, flesh only", per100: [171.0, 1.8, 1.8, 17.4], kind: "plant", contains: [], check: [] },
  redLentils: { record: "13-657 Lentils, red, split, dried, raw", per100: [311.0, 25.6, 51.2, 1.8], kind: "plant", contains: [], check: ["wheat", "barley", "oats", "rye"] },
  chickpeas: { record: "13-670 Beans, chick peas, canned, re-heated, drained", per100: [129.0, 8.4, 18.3, 3.0], kind: "plant", contains: [], check: [] },
  kidneyBeans: { record: "13-660 Beans, red kidney, canned in water, re-heated, drained", per100: [100.0, 8.6, 15.1, 1.0], kind: "plant", contains: [], check: [] },
  cannellini: { record: "13-666 Beans, cannellini, canned, re-heated, drained", per100: [104.0, 7.6, 15.9, 1.6], kind: "plant", contains: [], check: [] },
  cookingApple: { record: "14-362 Apples, cooking, raw, flesh only, peeled", per100: [37.0, 0.3, 8.9, 0.3], kind: "plant", contains: [], check: [] },
  apple: { record: "14-319 Apples, eating, raw, flesh and skin", per100: [51.0, 0.6, 11.6, 0.5], kind: "plant", contains: [], check: [] },
  banana: { record: "14-318 Bananas, flesh only", per100: [81.0, 1.2, 20.3, 0.1], kind: "plant", contains: [], check: [] },
  blueberries: { record: "14-325 Blueberries", per100: [40.0, 0.9, 9.1, 0.2], kind: "plant", contains: [], check: [] },
  rhubarb: { record: "14-252 Rhubarb, stems only, raw", per100: [7.0, 0.9, 0.8, 0.1], kind: "plant", contains: [], check: [] },
  raisins: { record: "14-393 Raisins, dried", per100: [256.0, 3.0, 62.6, 1.0], kind: "plant", contains: [], check: ["sulphites"] },
  lemonJuice: { record: "14-277 Lemon juice, fresh", per100: [7.0, 0.3, 1.6, 0.0], kind: "plant", contains: [], check: [] },
  almonds: { record: "14-870 Almonds, flaked and ground", per100: [612.0, 21.1, 6.9, 55.8], kind: "plant", contains: ["nuts"], check: ["peanuts"] },
  peanutButter: { record: "14-892 Peanut butter, smooth", per100: [607.0, 22.8, 13.1, 51.8], kind: "plant", contains: ["peanuts"], check: ["nuts"] },
  pumpkinSeeds: { record: "14-842 Pumpkin seeds", per100: [565.0, 24.4, 15.2, 45.6], kind: "plant", contains: [], check: ["sesame", "peanuts", "nuts"] },
  sesameSeeds: { record: "14-844 Sesame seeds", per100: [598.0, 18.2, 0.9, 58.0], kind: "plant", contains: ["sesame"], check: ["nuts", "peanuts"] },
  coconutMilk: { record: "14-889 Coconut milk, retail", per100: [169.0, 1.1, 3.3, 16.9], kind: "plant", contains: [], check: ["sulphites"] },
  honey: { record: "17-050 Honey", per100: [288.0, 0.4, 76.4, 0.0], kind: "honey", contains: [], check: [] },
  brownSugar: { record: "17-060 Sugar, brown", per100: [380.0, 0.1, 101.3, 0.0], kind: "plant", contains: [], check: [] },
  cocoa: { record: "12-545 Cocoa powder", per100: [312.0, 18.5, 11.5, 21.7], kind: "plant", contains: [], check: ["milk"] },
  oliveOil: { record: "17-038 Oil, olive", per100: [899.0, 0.0, 0.0, 99.9], kind: "plant", contains: [], check: [] },
  rapeseedOil: { record: "17-041 Oil, rapeseed", per100: [899.0, 0.0, 0.0, 99.9], kind: "plant", contains: [], check: [] },
  soySauce: { record: "17-721 Soy sauce, light and dark varieties", per100: [79.0, 3.0, 17.9, 0.0], kind: "plant", contains: ["soybeans", "wheat"], check: [] },
  wholegrainMustard: { record: "17-365 Mustard, wholegrain", per100: [140.0, 8.2, 4.2, 10.2], kind: "plant", contains: ["mustard"], check: ["sulphites"] },
  curryPowder: { record: "13-876 Curry powder", per100: [233.0, 9.5, 26.1, 10.8], kind: "plant", contains: [], check: ["mustard", "celery"] },
  ciderVinegar: { record: "17-339 Vinegar", per100: [22.0, 0.4, 0.6, 0.0], kind: "plant", contains: [], check: ["sulphites"] },
  parsley: { record: "13-844 Parsley, fresh", per100: [34.0, 3.0, 2.7, 1.3], kind: "plant", contains: [], check: [] },
  chives: { record: "13-887 Chives, fresh", per100: [27.0, 3.3, 1.9, 0.7], kind: "plant", contains: [], check: [] },
  thyme: { record: "13-893 Thyme, fresh", per100: [95.0, 3.0, 15.1, 2.5], kind: "plant", contains: [], check: [] },
  coriander: { record: "13-888 Coriander leaves, fresh", per100: [18.0, 2.1, 1.2, 0.5], kind: "plant", contains: [], check: [] },
  // Used by the pinch or the spoon: too little to count, and no full record in the tables for most.
  salt: { record: null, per100: null, kind: "plant", contains: [], check: [] },
  blackPepper: { record: null, per100: null, kind: "plant", contains: [], check: ["mustard", "celery"] },
  groundSpice: { record: null, per100: null, kind: "plant", contains: [], check: ["mustard", "celery", "peanuts"] },
  bicarbonate: { record: null, per100: null, kind: "plant", contains: [], check: [] },
  water: { record: null, per100: null, kind: "plant", contains: [], check: [] },
} as const satisfies Record<string, Food>;

export type FoodId = keyof typeof FOODS;
