import type { ScoreBand } from "./types";

/**
 * Single source of truth for Sláinte Score bands, their colours and their
 * plain-language verdicts. Four tiers, one set of cutoffs, used by the scoring
 * engine, the score card and every public page that describes the scale.
 */
export interface BandDefinition {
  band: ScoreBand;
  /** Lowest score that still belongs to this band. */
  min: number;
  /** Highest score that still belongs to this band. */
  max: number;
  /** Human range label, e.g. "75 to 100". */
  range: string;
  /** Semantic colour tokens. */
  text: string;
  fill: string;
  /** Border token for the circular score ring. */
  ring: string;
  /** Soft background wash behind the score ring. */
  soft: string;
  /** Plain-language verdict line, no numbers. */
  verdict: string;
  /** Longer description for the public score pages. */
  description: string;
}

/** Ordered from best to worst. */
export const SCORE_BANDS: BandDefinition[] = [
  {
    band: "Excellent",
    min: 75,
    max: 100,
    range: "75 to 100",
    text: "text-risk-free",
    fill: "bg-risk-free",
    ring: "border-risk-free",
    soft: "bg-risk-free/10",
    verdict: "Good for you.",
    description: "A strong overall profile according to the Sláinte methodology.",
  },
  {
    band: "Good",
    min: 50,
    max: 74,
    range: "50 to 74",
    text: "text-risk-low",
    fill: "bg-risk-low",
    ring: "border-risk-low",
    soft: "bg-risk-low/10",
    verdict: "Mostly good for you.",
    description: "A generally favourable profile, with some characteristics worth understanding.",
  },
  {
    band: "Poor",
    min: 25,
    max: 49,
    range: "25 to 49",
    text: "text-risk-moderate",
    fill: "bg-risk-moderate",
    ring: "border-risk-moderate",
    soft: "bg-risk-moderate/10",
    verdict: "Best kept occasional.",
    description: "A weak profile. Several characteristics pull the score down.",
  },
  {
    band: "Bad",
    min: 0,
    max: 24,
    range: "0 to 24",
    text: "text-risk-high",
    fill: "bg-risk-high",
    ring: "border-risk-high",
    soft: "bg-risk-high/10",
    verdict: "Avoid.",
    description: "A poor profile according to the Sláinte methodology.",
  },
];

export function bandFor(score: number): BandDefinition {
  return SCORE_BANDS.find((entry) => score >= entry.min) ?? SCORE_BANDS[SCORE_BANDS.length - 1]!;
}

/** Verdict shown when a high concern ingredient overrides the band. */
export const CRITICAL_VERDICT = "Avoid, contains a high concern ingredient.";

/** Named nutrient cutoffs used to build the plain-language reason lines. */
export const NUTRIENT_CUTOFFS = {
  nutritionStrong: 75,
  nutritionMiddling: 55,
  sugarsHigh: 15,
  sugarsLow: 5,
  saltHigh: 1.2,
  fibreGood: 6,
  noAdditiveConcern: 95,
} as const;

/**
 * Component weights for the final score. Nutrition still leads, but no longer
 * dominates: what is in the product now carries close to half the weight.
 */
export const SCORE_WEIGHTS = {
  nutrition: 0.55,
  ingredients: 0.3,
  quality: 0.15,
} as const;

/**
 * Artificial sweeteners are penalised separately from the general additive
 * assessment, and the penalty escalates when several are combined in one
 * product. Every part of it is bounded.
 */
export const SWEETENER_PENALTY = {
  /** Points removed for the first artificial sweetener. */
  first: 7,
  /** Extra points removed for each additional sweetener beyond the first. */
  additional: 5,
  /** Hard ceiling on the sweetener penalty, however many are present. */
  max: 17,
} as const;

/**
 * Floor on the additive component, so a single flagged ingredient can never
 * wipe out an otherwise good product on its own.
 */
export const ADDITIVE_SCORE_FLOOR = 40;

/**
 * Guard rails that stop the lighter nutrition weighting from flattering
 * nutritionally poor products that simply happen to have a short additive list.
 */
export const SCORE_CAPS = {
  /** A product can finish at most this far above its own nutrition score. */
  nutritionHeadroom: 15,
  /** An artificially sweetened product is never presented as Excellent. */
  sweetenedMax: 74,
  /** A processed yogurt with two or more artificial sweeteners is never presented as Good. */
  sweetenedYogurtMax: 49,
  /** A dense sauce, dressing or condiment is never presented as Good. */
  condimentMax: 49,
  /** A fried or extruded savoury snack is never presented as Good. */
  snackMax: 49,
  /** A dense donut, cake, pastry or confection is presented as Bad. */
  sweetBakeryMax: 24,
  /** Sweets whose pack claims palm oil free sit just above the other sweets. */
  sweetBakeryPalmFreeMax: 29,
  /** Irish butter confectionery with no palm or vegetable fat (traditional fudge). */
  artisanButterConfectioneryMax: 34,
  /** Extra room for lighter sweets: under 25 g sugar and 5 g saturated fat per 100 g. */
  lighterSweetBonus: 4,
  /** A breaded, battered or crumbed product is never presented as Excellent. */
  breadedMax: 74,
  /** An alcoholic drink is never presented as anything but Bad. */
  alcoholMax: 20,
  /** A sausage, ham, bacon or other processed meat is never presented as Excellent. */
  processedMeatMax: 74,
  /** A processed meat with sulphites, nitrites or phosphate binders stays in Poor. */
  preservedMeatMax: 49,
  /** A chocolate-style protein bar is confectionery, scored like a chocolate bar. */
  junkProteinBarMax: 24,
  /** A soft drink with added sugar in Ireland's higher sugar-tax band (8 g+ per 100 ml) is Bad. */
  sugaryDrinkMax: 24,
  /** A soft drink with added sugar in the lower sugar-tax band (5 to 8 g per 100 ml) is never Good. */
  sweetDrinkMax: 49,
} as const;

/**
 * Sugar levels per 100 ml for water-based soft drinks with added sugar, matching
 * the two bands of Ireland's Sugar Sweetened Drinks Tax.
 */
export const SUGARY_DRINK_SUGARS = { lower: 2.5, higher: 8 } as const;

/** Added sugars in a drink's ingredient list. Fruit juice alone does not count. */
export const ADDED_SUGAR_PATTERN =
  /\bsugars?\b|\bsucrose\b|\bglucose\b|\bfructose\b|\bdextrose\b|\bsyrup\b|\binvert\b|\bhoney\b|\bcane\b|\bmolasses\b|\bagave\b/i;

/**
 * Live-culture fermented drinks such as kombucha and water kefir. Their sugar is
 * food for the culture, so only what is left after brewing reaches the drinker.
 */
export const LIVE_FERMENTED_DRINK_PATTERN =
  /\bkombucha\b|water kefir|\bscoby\b|\btibicos\b/i;

/**
 * Live probiotic or prebiotic sodas: verified live bacteria or prebiotic plant
 * fibre on the label. Under LIVE_SODA_MAX_SUGARS with no artificial sweeteners
 * or synthetic preservatives they are judged on their own panel.
 */
export const LIVE_SODA_PATTERN =
  /\blive (?:and active )?(?:cultures?|bacteria)\b|\blactobacill|\bbifidobacteri|\bbacillus coagulans\b|\binulin\b|chicory root fib(?:re|er)|\bprebiotic fib(?:re|er)\b/i;
export const LIVE_SODA_MAX_SUGARS = 5;
export const LIVE_SODA_EXCLUDED_PATTERN =
  /sucralose|aspartame|acesulfame|saccharin|cyclamate|neotame|advantame|sorbate|benzoate|\bsulphite|\bsulfite|\bE ?9(?:50|51|52|54|55|61|62)\b|\bE ?2[01]\d\b/i;

/** Milk-based drinks sit outside the sugar tax and are scored on their own panel. */
export const DAIRY_DRINK_PATTERN =
  /\bmilk\b|milkshake|\bkefir\b|yog(?:h)?urt|\blassi\b|\blatte\b|cappuccino|\bwhey\b|protein shake|\bdairy\b|\bquark\b|\bskyr\b/i;

/**
 * Chocolate-style protein bars: a protein bar whose pack or ingredients show
 * chocolate or cocoa plus a sweetener, polyol or palm fat. These are
 * confectionery with added protein isolate, so they share the chocolate bar cap.
 */
export function isJunkProteinBar(text: string, ingredients: string): boolean {
  const all = `${text} ${ingredients}`.toLowerCase();
  if (!/protein/.test(all) || !/\bbars?\b/.test(text.toLowerCase())) return false;
  if (!/chocolate|cocoa|cacao/.test(all)) return false;
  return /maltitol|sucralose|acesulfame|aspartame|stevi|erythritol|xylitol|sorbitol|isomalt|polydextrose|lactitol|\bpalm\b|e95[0-9]|e96[0-9]|e420|e421/.test(
    all,
  );
}

/**
 * Sausages, cured and reformed meats. Their protein flatters the nutrition
 * score, so they get no clean-label headroom and are never presented as Excellent.
 */
export const PROCESSED_MEAT_PATTERN =
  /\bsausages?\b|\bchipolatas?\b|\bfrankfurters?\b|\bhot ?dogs?\b|\bwieners?\b|\bbratwurst\b|\bbacon\b|\brashers?\b|\bham\b|\bgammon\b|\bsalami\b|\bpepperoni\b|\bchorizo\b|\bprosciutto\b|\bpancetta\b|\bpastrami\b|\bcorned beef\b|luncheon meat|\bspam\b|\bblack pudding\b|\bwhite pudding\b|\bp[aâ]t[eé]\b|\bdeli (meats?|slices?)\b|\bcooked (chicken|turkey) slices?\b|\bmeatballs?\b|\bburgers?\b|\bprocessed meat|\bcharcuterie\b|\bcured meat|\bsaucisson\b|\bkabanos\b/i;

/** Sulphites E220 to E228, nitrites and nitrates E249 to E252, phosphates E338 to E341 and E450 to E452. */
export const MEAT_PRESERVATIVE_CODES =
  /^E(22[0-8]|249|25[0-2]|33[89]|34[01]|45[0-2])/i;


/**
 * Additive component used when a product has no ingredient list and no additive
 * tags at all. An unknown label is neutral, not clean, so a thin record can no
 * longer float up to a Good rating on missing data alone.
 */
export const UNKNOWN_INGREDIENTS_SCORE = 55;


/**
 * Floors that stop an unprocessed, single-ingredient whole food from being
 * ranked below an ultra-processed snack simply because one nutrient is naturally
 * high, as with honey, nuts, olive oil or plain cheese.
 */
export const SCORE_FLOORS = {
  /** Lowest score a NOVA 1, additive-free, single-ingredient food can receive. */
  wholeFood: 55,
} as const;



/**
 * Levels at which a single nutrient is extreme enough to dominate the whole
 * product. When any of these is met the nutrition headroom is suspended, so a
 * short clean ingredient list can no longer lift the score above what the
 * nutrition itself supports.
 */
export const EXTREME_NUTRIENTS = {
  salt100g: 5,
  sugars100g: 50,
  saturatedFat100g: 40,
} as const;

/**
 * Seasonings, table salts and stock cubes are eaten in grams, not in 100 g
 * portions. Until a portion model exists they are treated as always subject to
 * the extreme-nutrient rule above.
 */
export const SEASONING_PATTERN =
  /\bsalts?\b|\baromat\b|seasoning|table salt|sea salt|stock cube|bouillon|gravy granul|spice mix|meat rub/i;

/**
 * Sauces, dressings and condiments are eaten by the spoon, not by the 100 g.
 * A clean ingredient list must not lift them above what their own nutrition
 * supports, so they are treated like seasonings above.
 */
export const CONDIMENT_PATTERN =
  /mayonnaise|\bmayo\b|ketchup|\branch\b|dressing|salad cream|relish|\bsauces?\b|\bgravy\b|mustard|aioli|\bbbq\b|barbecue|sweet chilli|sweet chili|hot sauce|sriracha|pesto|\bdips?\b|tartare|salsa|\bmarinade\b|\bchutney\b/i;

/**
 * A condiment dense on any of these per 100 g is capped in the Poor band. Light
 * condiments fall below every line here and are scored on their own merits.
 */
export const CONDIMENT_DENSITY = {
  fat100g: 20,
  salt100g: 1.2,
  sugars100g: 15,
} as const;

/**
 * Crisps, tortilla chips, extruded and fried savoury snacks. Their fibre and
 * protein points flatter them, so they get no clean-label headroom.
 */
export const SNACK_PATTERN =
  /\bcrisps?\b|tortilla chips?|\bnachos?\b|doritos|pringles|\bchips\b|\bpopcorn\b|corn snack|potato snack|cheese puffs?|\bpuffs?\b|\bpretzels?\b|\bcheetos\b|\btaytos?\b|hula hoops|savou?ry snack/i;

/** A savoury snack dense on any of these per 100 g is capped in the Poor band. */
export const SNACK_DENSITY = {
  fat100g: 17,
  salt100g: 1,
} as const;


/**
 * Donuts, cakes, pastries, biscuits, sweets and chocolate bars. These are
 * confectionery by intent, so they get no clean-label headroom and a dense one
 * is capped in the Bad band.
 */
export const SWEET_BAKERY_PATTERN =
  /\bdonuts?\b|\bdoughnuts?\b|iced ring|\bcakes?\b|\bmuffins?\b|\bcupcakes?\b|\bpastr(y|ies)\b|croissant|\bdanish\b|\bbrownies?\b|\bcookies?\b|\bbiscuits?\b|\bwaffles?\b|\bdessert\b|\bswiss roll\b|\béclair\b|\beclair\b|\bscones?\b|\bbuns?\b|\bconfectioner|\bsweets\b|\bcandy\b|\bchocolate bar\b|\bchoc bar\b|\bcandies\b|\btoffee\b|\bfudge\b|\bwafers?\b|\bmilk chocolate\b|\bwhite chocolate\b|kit ?kat|\btwix\b|chocolate spread|hazelnut spread|\bnutella\b|\badvent(?: calend[ae]rs?)?\b|\bselection box(?:es)?\b|\bmince pies?\b|\bchristmas puddings?\b/i;

/**
 * An ingredient list that opens with chocolate: the product is a chocolate
 * confection whatever the shop filed it under ("Peppermint Bark" arrives as a
 * snack). A coated something leads with its own ingredient instead.
 */
export const CHOCOLATE_LED_PATTERN =
  /^\W*(?:dark |milk |white |plain |couverture )?chocolate\b/i;

/**
 * A sweet bakery item dense on either of these per 100 g is capped in the Bad
 * band. A genuinely light item falls below both lines and is scored on merit.
 */
export const SWEET_BAKERY_DENSITY = {
  sugars100g: 10,
  saturatedFat100g: 3,
} as const;

/**
 * Drinks whose stored record carries no category at all. Beverages are scored on
 * the beverage thresholds, where 11 g of sugar per 100 ml is a lot; read as a
 * general food the same figures look unremarkable, which flattered energy drinks.
 */
export const BEVERAGE_NAME_PATTERN =
  /energy drink|red bull|monster energy|\bcola\b|coca.?cola|\bpepsi\b|\bfanta\b|\bsprite\b|\b7.?up\b|lucozade|club orange|\bcider\b|\blager\b|\bbeer\b|\bale\b|\bstout\b|\bwine\b|lemonade|\bsoda\b|\bsquash\b|\bcordial\b|iced tea|kombucha|\bsmoothie\b|\bjuice\b|sparkling water|still water|mineral water|milkshake|\bcappuccino\b|\blatte\b|\bkefir\b|drinking yogh?urt|\btonic\b|\bmixer\b|isotonic|sports drink/i;

/**
 * Breaded, battered and crumbed products. The coating adds refined flour, oil
 * and salt to what is otherwise a plain piece of meat or fish, so these are
 * never presented as Excellent and get no clean-label headroom.
 */
export const BREADED_PATTERN =
  /\bbreaded\b|\bbread.?crumbed\b|\bcrumbed\b|\bbattered\b|\bbatter\b|\bgoujons?\b|\bnuggets?\b|\bkievs?\b|\bdippers?\b|\bstrips? in crumb\b|southern fried|\btempura\b|\bschnitzel\b|\bcordon bleu\b|\bfritters?\b|\bcrispy coated\b|\bcoated chicken\b|\bfish fingers?\b|\bpopcorn chicken\b/i;

/**
 * Plain, single-ingredient fresh foods: raw or simply cooked meat, fish, eggs,
 * fruit and vegetables. These often reach us with no ingredient list at all
 * because there is nothing to list, so the unknown-label penalty is not applied
 * to them, as long as nothing on the record suggests a coating or a recipe.
 */
/**
 * Alcoholic drinks. A wine or spirit record usually arrives with almost no
 * nutrition data, which used to read as a clean, simple label and let a bottle
 * of wine finish in the Excellent band. Alcohol itself is the health story, so
 * these are always capped in the Bad band.
 */
export const ALCOHOL_PATTERN =
  /\bwine\b|\bwines\b|\bchianti\b|\bmerlot\b|\bshiraz\b|\bsyrah\b|\bcabernet\b|sauvignon|\bpinot\b|\brioja\b|\bmalbec\b|\bprosecco\b|\bchampagne\b|\bcava\b|\bsangria\b|\bport\b(?:\s|$)|\bsherry\b|\bvermouth\b|\bbeer\b|\blager\b|\bstout\b|\bale\b|\bipa\b|\bcider\b|\bvodka\b|\bgin\b|\bwhiske?y\b|\bbourbon\b|\brum\b|\btequila\b|\bbrandy\b|\bcognac\b|\bliqueur\b|\bcream liqueur\b|\bspirit drink\b|\bschnapps\b|\bsake\b|\bmead\b|\balcoholic\b|\d+(?:[.,]\d+)?\s*%\s*vol|\bvol\.?\s*\d+(?:[.,]\d+)?\s*%/i;

/**
 * Ginger ale, ginger beer and root beer are soft drinks despite the name. They
 * are taken out of the text before the alcohol check; a real alcoholic one
 * still states its strength, which the check keeps catching.
 */
export function withoutSoftDrinkNames(text: string): string {
  return text.replace(/\b(?:ginger\s*(?:ale|beer)|root\s*beer)\b/gi, " ");
}

/** A declared alcohol strength, the one figure that settles a baked good's case. */
export const ALCOHOL_STRENGTH_PATTERN =
  /\d+(?:[.,]\d+)?\s*%\s*vol|\bvol\.?\s*\d+(?:[.,]\d+)?\s*%/i;

/** Cider, beer and wine brands whose records often arrive without a category. */
export const ALCOHOL_BRAND_PATTERN =
  /\bstonewell\b|\bbulmers\b|\bmagners\b|\bkopparberg\b|\brekorderlig\b|\bstrongbow\b|orchard thieves|\bsomersby\b|\bguinness\b|\bheineken\b|\bcoors\b|\bbudweiser\b|\bcarlsberg\b|\bsmithwick'?s\b|\bhop house\b|\bbaileys\b/i;

/** Ingredient lists that are plainly an alcoholic drink (not cider vinegar). */
export const ALCOHOL_INGREDIENT_PATTERN =
  /^(?:\W*)(?:cider|wine|beer|lager|perry)\b(?!\s*vinegar)|chaptali[sz]ation|fermented apple juice|\bmalted barley\b.*\bhops\b/i;

/** Wording that marks a drink as alcohol free, so the alcohol cap is skipped. */
export const ALCOHOL_FREE_PATTERN =
  /alcohol.?free|non.?alcoholic|\b0[.,]0\s*%|\b0\s*%\s*(?:abv|vol)|de.?alcoholi|\bzero alcohol\b/i;

export const PLAIN_WHOLE_FOOD_PATTERN =
  /\bchicken (breasts?|fillets?|thighs?|mince|wings?|drumsticks?)\b|\bturkey (breasts?|mince)\b|\bbeef (mince|steaks?)\b|\bsteaks?\b|\blamb (chops?|liver|mince)\b|\bpork (chops?|steaks?|loin)\b|\bsalmon fillets?\b|\bcod fillets?\b|\bhaddock fillets?\b|\bwhite fish fillets?\b|\bprawns?\b|\bfree range eggs?\b|\beggs?\b|\bbananas?\b|\bapples?\b|\boranges?\b|\bcarrots?\b|\bbroccoli\b|\bpotatoes\b|\bonions?\b|\btomatoes\b|\bspinach\b|\bblueberries\b|\bstrawberries\b/i;







/**
 * Presentation-only scales for the nutrient panel bars. Each scale is four
 * segments defined by five breakpoints, ordered from the first to the last
 * boundary. `direction` says which end is good: "lowerBetter" paints
 * green -> red, "higherBetter" paints red -> green.
 */
export interface NutrientScale {
  breakpoints: [number, number, number, number, number];
  direction: "lowerBetter" | "higherBetter";
  /** Suffix shown on the final tick, e.g. "+" for open ended scales. */
  openEnded?: boolean;
}

export const NUTRIENT_SCALES = {
  energy: { breakpoints: [0, 160, 360, 560, 800], direction: "lowerBetter", openEnded: true },
  sugars: { breakpoints: [0, 9, 18, 31, 45], direction: "lowerBetter" },
  saturatedFat: { breakpoints: [0, 2, 5, 8, 10], direction: "lowerBetter" },
  salt: { breakpoints: [0, 0.46, 0.92, 1.62, 2.3], direction: "lowerBetter" },
  fibre: { breakpoints: [0, 1.5, 3.5, 5, 6], direction: "higherBetter", openEnded: true },
  protein: { breakpoints: [0, 3, 6, 8, 10], direction: "higherBetter", openEnded: true },
} as const satisfies Record<string, NutrientScale>;

/** Refined and industrial syrups: sugar by another name, never a whole food. */
export const REFINED_SYRUP_PATTERN =
  /golden syrup|refiners'? syrup|inverted|glucose syrup|glucose-fructose|corn syrup|pancake syrup|table syrup|treacle|caster sugar|granulated sugar|icing sugar|white sugar|brown sugar/i;
/** A refined syrup or sugar finishes no higher than this. */
export const REFINED_SYRUP_MAX = 34;
