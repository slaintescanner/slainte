import { isPlainWater } from "./plainWater";
import { dynamicOneLiner, usesDynamicCopy } from "./dynamicCopy";
/**
 * One-line verdicts. Every line is picked by an ordered rule list that reads
 * only values the scoring engine already produced for that exact product plus
 * the words printed on the product's own name and category. Nothing here is
 * estimated, invented or generated: the same product always gets the same line,
 * and when no rule fits with confidence the existing band verdict is used.
 */

import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import {
  ALCOHOL_FREE_PATTERN,
  ALCOHOL_PATTERN,
  withoutSoftDrinkNames,
  NUTRIENT_CUTOFFS,
  CRITICAL_VERDICT,
  bandFor,
  isJunkProteinBar,
} from "./thresholds";
import type { SláinteScoreResult } from "./types";
import { isSweetBakery, pasteIsPadded } from "./foodScore";
import { isElectrolyteProduct } from "./electrolytes";
import { energyHook } from "./energyHook";

/**
 * Hand-set hooks for specific packs, keyed by barcode. Used sparingly, when
 * the rule list cannot say what makes that exact product worth saying.
 */
const PRODUCT_LINE_OVERRIDES: Record<string, string> = {
  "8722700479475": "A grand dollop for the leftover turkey sandwich. Easy on the squeeze, though.",
  // Christmas tubs: Mars Celebrations and Cadbury Roses.
  "5000159570701":
    "Sure it wouldn't be Christmas without the tub going around. The Bounties will still be there on Stephen's Day.",
  "7622201734862":
    "The tin that does the rounds after the Christmas dinner. Ah go on, but sugar and palm fat are doing a lot of the work.",
  // Nestle Quality Street.
  "8445291609181":
    "Someone in the house always gets to the purple ones first. Sure you'll be left with the toffees by Christmas night.",
  // Glenisk range, written from the Tesco pack labels.
  "5099749001817": "Fresh goats milk and nothing else in the carton.",
  "5099649004505": "Milk, cream, a pinch of salt and live cultures, with 12.6 g of protein per 100 g.",
  "label-glenisk-high-protein-vanilla-latte-220g":
    "About 20 g of protein a pot, with real coffee, added caffeine and some sugar in the latte layer.",
  "label-glenisk-organic-creme-fraiche-225g": "Organic milk, cream and cultures. Rich stuff, so a spoonful does the job.",
  "label-glenisk-organic-peach-kefir-400g": "Fat free organic kefir with real peach, sweetened with cane sugar.",
  // Glenisk High Protein Strawberry, label from glenisk.com.
  "5099649004468":
    "Strained Irish yogurt with 20 g of protein a pot, and a little sugar in the fruit layer.",
  "5391530050890":
    "Made in Navan, Co. Meath, from whey concentrate and isolate with lecithin to help it mix and no added sugar.",
  // Cully & Sully Vegetable Soup 400 g.
  "5391511420346": "Carrots, spuds, leeks and real butter. A grand bowl of soup on a cold day.",
  "0299001000126": "Irish sheep milk and jojoba for hands that have been through it.",
  "0299001000133": "Tipperary sheep milk, lavender and geranium for the sink or the shower.",
  // Recent photographed packs: casual hooks grounded in their own labels.
  "85035935": "A grand box to bring visiting, if you can leave the lid on until you get there.",
  "4069366158585": "Made in Carlow, packed with sultanas. A Christmas slice with the kettle on.",
  "4069366123866":
    "Dark chocolate, white chocolate and peppermint. Easy to keep picking at after dinner.",
  "4088600040219": "Real butter, fruit and a splash of brandy. Put the kettle on for one of these.",
  "4061461330392":
    "Oats with white chocolate and biscuit flavour. Fairly fancy company for your morning milk.",
  "4069366180913":
    "Ginger with a dark chocolate coat. It's candied underneath, so there's sugar in both layers.",
  "4069366371854": "Organic honey from Mexico. A spoon in the porridge does the job nicely.",
  // Feighery's Farm Irish Homegrown Beetroot Juice with Irish Apples, both sizes.
  "5391507731500": "Proper homegrown beetroot and apple juice.",
  "5391507731470": "Proper homegrown beetroot and apple juice.",
  // Monster Ultra Strawberry Dreams.
  "5056784901359": "Zero sugar, but sure look at the rest of the can.",
  // Tayto Mighty Munch, both records.
  // Doritos Tangy Cheese.
  "5000328028651":
    "Grand with a bit of dip for the match. Sure it's fried corn under a long cheesy dusting.",
  "5011096010717": "A grand bag of nostalgia, not much of a dinner.",
  "5011096004877": "A grand bag of nostalgia, not much of a dinner.",
  // Kellogg's Rice Krispies Squares Caramel & Chocolate, all records.
  "5059321009167": "A lunchbox treat dressed up as cereal.",
  "5000127730168": "A lunchbox treat dressed up as cereal.",
  "5000127730175": "A lunchbox treat dressed up as cereal.",
  // NOMO advent calendar: palm oil free and vegan on its own pack, still a chocolate calendar.
  "5010775205024": "Palm oil free and vegan. The better of a bad bunch.",
  // The Happy Pear Peanut & Cranberry Energy Balls: mostly dates, so sweet but whole food.
  "5099839750618": "Mostly dates and peanuts. Sweet, but honest about it.",
  "0646680793025": "A real Irish electrolyte company.",
  "0646680793049": "Built by an Irish heavyweight boxer.",
  "0646680793063": "Irish hydration, heavyweight approved.",
  "5060751994619": "Mostly whey protein, with two sweeteners for flavour.",
  "5056569903158": "Whey and collagen, with sucralose for sweetness.",
  // Guinness Draught can, owner-chosen hook.
  // Melody's Food Co Wholefood Energy Bar, made in Killadoon, Mayo.
  // Emerald Irish Ice Cream, owner-added range.
  "0299001000065": "Irish milk and cream, vanilla and not much else. Proper ice cream.",
  "0299001000072": "Real cream with a pinch of Atlantic salt. Still a treat, a good one.",
  "0299001000089": "Burnt butter and toffee, made with real Irish dairy, not veg fat.",
  "0299001000096": "Honey and honeycomb on real cream. Sweet as you'd expect.",
  "0299001000102": "Real cream base, but the caramel and chocolate pile on the sugar.",
  "0299001000119": "Cream comes first on the list, which tells you plenty.",
  "0299001000041": "Made in Mayo for people hitting the hills and the surf.",
  "5000213027738": "Goes well with a packet of crisps, according to Paddy Losty.",
  "5060360507750": "More chemistry than a Leaving Cert exam.",
  // Owner-chosen hook.
  "0299001000010":
    "Handmade in Clonakilty with real Irish butter instead of cheap industrial vegetable fats.",
  "0299001000027": "Grown in Joe's own East Cork fields, sliced, and cooked right on the farm.",
  // Nibbed Hot Cacao Starter Kit (Irish aunt-and-niece brand).
  "0299001000058": "Offaly milk and 17 live cultures doing the work, with no sweetener in sight.",
  "5099801003018": "Oats and nothing else, rolled in Kilmacthomas since 1785.",
  // Jo's Absolute Nutrition Power Slice (owner-requested line).
  "0299001000140":
    "Cocoa, raisins and honey do the heavy lifting, with only a pinch of sucralose hiding in the whey.",
  // O'Donnells Salt & Vinegar Crisps (owner-requested line, SuperValu pack label).
  "5011013100156":
    "Irish whiskey and Irish cream, lovely at Christmas, but it's a liqueur, not a dessert.",
  "5011096005898": "Hand cooked in Tipperary with cider vinegar from the farm next door.",
  // All Real Cashew Cookie Dough (owner-requested line).
  "5391528850143":
    "Milk protein, cashews and dates, and not a sweetener or drop of palm oil in the wrapper.",
  "5391552510082":
    "Proper single-origin cacao from an aunt-and-niece team who actually know the farmers.",
  // Irish chocolate brands added to the owner's history.
  "5099466176195":
    "Dublin dark chocolate with a drop of Irish whiskey, and only a quarter of a percent of it is alcohol.",
  "5390394017988":
    "Kildare's Lily O'Brien's piles caramel on two chocolates, so it's well over half sugar.",
  "5391007016916":
    "Cocoa mass leads the way in this Kerry bar from out by the Skelligs, 70% cocoa and a short list.",
  "5391530111256":
    "Wexford farm chocolate with ground coffee and cardamom, and nothing you'd need to look up.",
  "5392000248106": "Pure grated cacao beans and that's the whole list. Bitter, but honest.",
  "5391527260103": "Cocoa butter, coconut sugar and cashew butter: dairy free and no cheap fats.",
  "0634158740350":
    "Cacao beans lead this Burren spread, well ahead of the sugar, with no palm oil.",
  "5099872016955": "Real almonds and hazelnuts, but sugar still tops the list in these truffles.",
  "5392000094352": "Five ingredients, no fillers, though sugar is still the biggest one.",
  "5099877402661": "Cleeve's coconut macaroon in milk chocolate, a sweet old Irish classic.",
  // Supernature, owner-chosen hooks.
  "5391534340027":
    "Four kitchen ingredients in a peanut butter cup, with zero palm oil or lab nonsense.",
  "5391534340263": "Still a heavy treat, but about as clean as chocolate gets.",
  "5391534340003": "Just 4 real ingredients and zero junk. A proper treat done right.",
  "5391534340256": "Dublin-born chocolate made with just four real ingredients.",
  "5391534340010": "An Irish brand showing you only need four ingredients to make chocolate.",
  "5391534340270": "4 kitchen ingredients from a Dublin brand.",
  // Recent snack batch, owner-approved lines grounded in each label.
  "5391525160030":
    "Crisp puffed corn in a 60% dark chocolate coat. Made in Kildare with no palm oil, but still a sweet treat.",
  "5022374043778":
    "100% sliced mango with no added sugar or oils. Pure fruit, with all the natural sweetness that comes with it.",
  "5713388063073":
    "92% dates with a sharp sour apple kick. Rich in fibre and naturally sweet, with no refined sugar.",
  "5392000227477":
    "Upcycled Offaly grains and oats packed with fibre. Real food with zero artificial junk.",
  "5391546220119":
    "Upcycled Offaly grains and oats packed with fibre. Real food with zero artificial junk.",
  "5026489483955":
    "Crunchy chickpea crisps with no artificial additives, though keep an eye on the salt.",
  "5026489483962":
    "Crunchy chickpea crisps with no artificial additives, though keep an eye on the salt.",
  "5060878780423":
    "Crunchy chickpea crisps with no artificial additives, though keep an eye on the salt.",
  "5060088709689":
    "Plenty of plant protein, but held together with syrups, raw cane sugar and palm oil.",
  // The Merry Mill, Laois. Internal codes until real pack barcodes are scanned.
  "2000000000060":
    "Proper organic oats grown and milled in Laois. Bags of fibre and not an additive in sight.",
  "2000000000077":
    "Proper organic oats grown and milled in Laois. Bags of fibre and not an additive in sight.",
  "2000000000084": "Oats tumbled with chia, sunflower and flax seeds, and that is your lot.",
  "2000000000091":
    "Just oats and seeds ready for the loaf tin, straight from an Irish family mill.",
  // Aldi Lacura skincare: hooks from each pack's own ingredient list.
  "2000000000107":
    "Three proper ceramides and niacinamide in a gentle wash, with no perfume at all.",
  "2000000000114":
    "Eight ingredients, loads of glycerin and not a drop of perfume. Grand for dry hands.",
  "2000000000121": "A gentle form of vitamin C, but the perfume has no business in a face serum.",
  "2000000000138": "Plain hyaluronic acid for a drink of water on dry skin, and no perfume.",
  "2000000000145": "Gold, glitter and a load of perfume. More show than skincare.",
  "2000000000152": "Shea, peptides and vitamin A do the work, but the perfume holds it back.",
  "2000000000169":
    "Cooling aloe and seaweed gel with gentle preservatives, and a touch of shimmer.",
  "0729016979987":
    "A cooling gel with collagen and vitamin E, let down by perfume, a paraben and blue dye.",
  "4088600517889":
    "Bamboo powder scrubs instead of plastic beads, but SLES and perfume come along too.",
  // The Irish Craft Soda Company cans (330 ml), written from each label.
  "5391546010048": "Real lemon juice and only four things in the can. It still carries about 6 teaspoons of sugar.",
  "5391546010079": "Proper ginger juice and a squeeze of lemon where most use flavourings. About 6 teaspoons of sugar a can.",
  "330540010079": "Proper ginger juice and a squeeze of lemon where most use flavourings. About 6 teaspoons of sugar a can.",
  "5391546010093": "Real orange juice and no colouring, which is rare enough in an orange fizzy drink. Six and a half teaspoons of sugar a can, mind.",
  "5391546010055": "Orange and lemon with nothing fake added, and the lightest on sugar of the five at about 5 and a half teaspoons a can.",
  "5391546010109": "An Irish cola with a short list, but at over 8 teaspoons of sugar a can it's every bit as sweet as the big names.",
};

/** Everything the pack calls itself, lowercased, for the claim rules. */
function claimText(product: Product): string {
  return [
    product.name,
    product.brand ?? "",
    product.category ?? "",
    ...(product.nutriments.categoryTags ?? []),
    ...(product.nutriments.labels ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function ingredientCount(product: Product): number {
  if (!product.ingredientsText) return 0;
  return product.ingredientsText.split(/[,;]/).filter((part) => part.trim().length > 1).length;
}

interface Facts {
  text: string;
  /** Lowercased ingredient list. */
  label: string;
  /** Chocolate or cocoa genuinely declared on the pack or in the ingredients. */
  chocolate: boolean;
  junkProteinBar: boolean;
  sugars: number | undefined;
  satFat: number | undefined;
  salt: number | undefined;
  fibre: number | undefined;
  protein: number | undefined;
  additives: number;
  sweeteners: number;
  nova: number | undefined;
  ingredients: number;
  score: number;
  critical: boolean;
  /** Capped by the engine as a soft drink with added sugar. */
  sugaryDrink: boolean;
  /** Kombucha or water kefir judged as a live ferment. */
  liveFerment: boolean;
  /** A cake, pie, pudding or chocolate confection, where liquor is a flavouring. */
  bakedGood: boolean;
}

function factsFor(product: Product, score: SláinteScoreResult): Facts {
  const n = product.nutriments;
  const text = claimText(product);
  return {
    text,
    label: (product.ingredientsText ?? "").toLowerCase(),
    chocolate: /chocolate|cocoa|cacao/i.test(`${text} ${product.ingredientsText ?? ""}`),
    junkProteinBar: isJunkProteinBar(text, product.ingredientsText ?? ""),
    sugars: n.sugars100g,
    satFat: n.saturatedFat100g,
    salt: n.salt100g,
    fibre: n.fibre100g,
    protein: n.protein100g,
    additives: score.additives.length,
    sweeteners: score.sweetenerCount,
    nova: product.novaGroup,
    ingredients: ingredientCount(product),
    score: score.score,
    critical: score.criticalFlag,
    sugaryDrink: score.reasons.some((reason) => reason.startsWith("Sugary soft drink")),
    liveFerment: score.reasons.some((reason) => reason.startsWith("Live fermented drink")),
    bakedGood: isSweetBakery(product),
  };
}

const at = (value: number | undefined, min: number): boolean =>
  typeof value === "number" && value >= min;
const under = (value: number | undefined, max: number): boolean =>
  typeof value === "number" && value < max;

/**
 * Festive packs need their own voice: their sugar driver is otherwise identical
 * across the whole shelf. The barcode only chooses between suitable lines, so
 * the wording stays stable and never makes a claim the label cannot support.
 */
function festiveOneLiner(product: Product, f: Facts): string | null {
  if (f.score >= 75) return null;

  // This Swizzels pack is the advent calendar photographed by the owner; its
  // sourced product name still uses the wider Sweet Shop Favourites range name.
  const advent = /\badvent\b/i.test(f.text) || product.barcode === "5010478645172";
  const selectionBox = /\bselection (?:box|boxes|pack)\b/i.test(f.text);
  if (!advent && !selectionBox) return null;

  const lines: string[] = [];
  if (advent) {
    lines.push(
      "The tiny portion size is the only healthy thing about this.",
      "Cardboard doors doing all the heavy lifting for your willpower.",
    );
    if (at(f.sugars, 40)) {
      lines.push("Pure sugar, but at least the calendar rations it for you.");
    }
    if (at(f.sugars, 45)) {
      lines.push("At 50% sugar, thank God the cardboard only lets you at one a day.");
    }
    if (f.chocolate && at(f.sugars, 40)) {
      lines.push("More sugar than cocoa, but the portion size saves it.");
    }
    lines.push(
      f.chocolate && !/drops|cookies|biscuits|\bnomo\b|\bstitch\b/i.test(f.text)
        ? "One tiny square won't wreck your diet, opening three at a time will."
        : "One tiny piece won't wreck your diet, opening three at a time will.",
    );
  } else {
    lines.push(
      "A week's worth of sugar in one cardboard tray, and you're still not sharing it.",
      "Grand until you look down and realise you've put away three bars in a row.",
      "Your blood sugar won't thank you, but sure look, it's Christmas.",
      "Five full-size bars left in front of the couch is asking for trouble.",
    );
    if (at(f.sugars, 50)) {
      lines.push("Over half pure sugar, and someone's already robbed the best bar.");
    }
    if (at(f.satFat, 10) && /palm oil/i.test(product.ingredientsText ?? "")) {
      lines.push("Full of saturated fat and palm oil, but you're still eating the Caramel first.");
    }
    if (f.fibre === 0 && at(f.sugars, sugarsHigh)) {
      lines.push("Zero fibre, pure sugar, and good luck stopping at just the one bar.");
    }
  }

  const hash = [...product.barcode].reduce(
    (total, char) => (total * 31 + char.charCodeAt(0)) >>> 0,
    0,
  );
  return lines[hash % lines.length] ?? null;
}

const { sugarsHigh, sugarsLow, saltHigh, fibreGood } = NUTRIENT_CUTOFFS;
/** Drinks carry their sugar in a larger serving, so the bar sits lower. */
const DRINK_SUGARS_HIGH = 9;

interface Rule {
  when: (f: Facts) => boolean;
  line: (f: Facts) => string;
}

/**
 * Claim versus reality. Each rule needs the claim word on the pack itself and
 * the contradicting figure over a cutoff the scoring engine already uses.
 */
const CLAIM_RULES: Rule[] = [
  {
    // Dried fruit with nothing added: its sugar is the fruit's own, so say so.
    when: (f) =>
      /\b(dried|mango|dates?|raisins?|sultanas?|apricots?|figs?|prunes?)\b/.test(f.text) &&
      f.ingredients > 0 &&
      f.ingredients <= 3 &&
      f.additives === 0 &&
      !f.chocolate &&
      !/sugar|syrup|honey/.test(f.label),
    line: () => "Just dried fruit, no added sugar. Sweet because the fruit is.",
  },
  {
    when: (f) => !f.bakedGood && !ALCOHOL_FREE_PATTERN.test(f.text) && ALCOHOL_PATTERN.test(withoutSoftDrinkNames(f.text)),
    line: () => "Alcohol is the whole health story here.",
  },
  {
    when: (f) => f.liveFerment,
    line: (f) => {
      const spoons = Math.round(((f.sugars ?? 0) * 3.3) / 4);
      return spoons <= 3
        ? `Brewed with live cultures your gut tends to like, and only about ${Math.max(spoons, 1)} teaspoon${spoons > 1 ? "s" : ""} of sugar in the can.`
        : `Brewed with live cultures your gut tends to like, but there's about ${spoons} teaspoons of sugar in the can.`;
    },
  },
  {
    when: (f) => f.sugaryDrink,
    line: (f) => {
      const spoons = Math.round(((f.sugars ?? 0) * 3.3) / 4);
      return spoons >= 5
        ? `About ${spoons} teaspoons of sugar in a can, and nothing else in there to show for it.`
        : "Sugar water with a nice label on it.";
    },
  },
  {
    when: (f) =>
      f.score < 75 &&
      /flapjack|oat bar|oat slice|oaty bar|\bflahavan.*bar/.test(f.text) &&
      (at(f.sugars, sugarsHigh) || at(f.satFat, 5)),
    line: (f) =>
      /irish|flahavan|odlums|kelkin/.test(f.text)
        ? "Proper Irish oats, but loaded with more sugar and fat than a standard biscuit."
        : "Proper oats, but loaded with more sugar and fat than a standard biscuit.",
  },
  {
    when: (f) =>
      f.score < 75 &&
      /\bpuff|skips|mighty munch|rancheros|wotsits|monster munch|hula hoops|quavers|frazzles|corn snack|maize snack|extruded|cheese curls/.test(
        f.text,
      ),
    line: () => "Fun to eat, but there's not much real food left after all that processing.",
  },
  {
    // Corn chips are filed with crisps, but there is no potato in the bag.
    when: (f) =>
      f.score < 75 &&
      /doritos|tortilla|corn chips|nachos/.test(f.text) &&
      !/\bwraps?\b/.test(f.text),
    line: () =>
      "Grand with a bit of dip for the match, but it's fried corn under a long list of flavour dust.",
  },
  {
    when: (f) =>
      f.score < 75 &&
      /crisps|\btayto\b|potato chips|keogh|o'donnell|king crisps|walkers/.test(f.text) &&
      !/popcorn|\bwraps?\b/.test(f.text),
    line: () =>
      "Tastes great and hits the spot, but it's a salty processed spud at the end of the day.",
  },
  {
    when: (f) =>
      (/protein/.test(f.text) &&
        at(f.sugars, sugarsHigh) &&
        /\bbar\b/.test(f.text) &&
        f.chocolate) ||
      (f.junkProteinBar && f.score < 50),
    line: () => "A chocolate bar in protein clothing.",
  },
  {
    when: (f) => /protein/.test(f.text) && f.score < 60 && f.sweeteners >= 2,
    line: () => "Protein on the label, sweeteners doing the heavy lifting.",
  },
  {
    when: (f) => /protein/.test(f.text) && f.score < 60 && f.additives >= 5,
    line: (f) =>
      `Plenty of protein, but ${f.additives} additives say it was built in a lab, not a kitchen.`,
  },
  {
    when: (f) => /protein/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Protein on the front, dessert-level sugar on the back.",
  },
  {
    when: (f) =>
      /sugar ?free|no added sugar|zero sugar|sugarfree|\bzero\b|\bdiet\b/.test(f.text) &&
      f.sweeteners > 0,
    line: () => "The sugar left, the sweeteners moved in.",
  },
  {
    when: (f) =>
      /\blight\b|low fat|reduced fat|fat free|\bslim/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Fat came out, sugar went in.",
  },
  {
    when: (f) =>
      /natural|no nasties|nothing artificial|\bpure\b|\bhonest\b|clean label/.test(f.text) &&
      f.additives >= 3,
    line: () => "Natural on the front, a lab list on the back.",
  },
  {
    when: (f) => /\bkids?\b|junior|children|toddler/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Sold for children, sweetened like a dessert.",
  },
  {
    when: (f) =>
      /juice|smoothie|fruit drink|nectar|cordial|squash/.test(f.text) &&
      at(f.sugars, DRINK_SUGARS_HIGH) &&
      under(f.fibre, 2),
    line: () => "Fruit without the fruit's brakes.",
  },
  {
    when: (f) =>
      /wholegrain|wholemeal|granola|muesli|\boats?\b|cereal|porridge|breakfast/.test(f.text) &&
      at(f.sugars, sugarsHigh),
    line: () => "Breakfast with a dessert's sugar load.",
  },
  {
    when: (f) => /yog(?:h)?urt|\bskyr\b|fromage frais/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Yogurt with the sugar of a pudding.",
  },
  {
    when: (f) =>
      /baked beans|\bsoup\b|tinned vegetable|canned vegetable|pickle|\bolives\b|sauerkraut/.test(
        f.text,
      ) &&
      !/spread|margarine|\boil\b|dressing|cheese|butter|bouillon|stock|gravy/.test(f.text) &&
      at(f.salt, saltHigh),
    line: () => "Vegetables carrying a salt load.",
  },
  {
    when: (f) =>
      /health|wellness|wellbeing|balance|goodness|nutri|vital|super ?food/.test(f.text) &&
      f.score < 50,
    line: () => "Wellness wording, weak numbers.",
  },
  {
    when: (f) =>
      /energy|boost|sport|isotonic|recovery/.test(f.text) && at(f.sugars, DRINK_SUGARS_HIGH),
    line: (f) => `Contains ${Number((f.sugars ?? 0).toFixed(1))}g of sugar per 100g.`,
  },
];

/** One number, or one ingredient, decides the score. */
const DRIVER_RULES: Rule[] = [
  {
    when: (f) => f.critical,
    line: () => "The numbers look fine, but one ingredient here is worth avoiding.",
  },
  {
    when: (f) => f.sweeteners >= 2,
    line: () => "Built on sweeteners rather than food.",
  },
  {
    when: (f) => at(f.salt, saltHigh * 2),
    line: () => "Salt is the whole story here.",
  },
  {
    when: (f) => at(f.sugars, sugarsHigh * 2),
    line: () => "Sugar is doing all the damage.",
  },
  {
    when: (f) => at(f.satFat, 10),
    line: () => "Saturated fat is what pulls this down.",
  },
  {
    when: (f) => f.additives >= 5 && f.score < 50,
    line: (f) => `${f.additives} additives on one short label.`,
  },
  {
    when: (f) => f.nova === 4 && f.score < 50,
    line: () => "Heavily processed, however the front of the pack reads.",
  },
  {
    when: (f) => at(f.salt, saltHigh),
    line: () => "Salt is the main thing holding this back.",
  },
  {
    when: (f) => at(f.sugars, sugarsHigh),
    line: () => "Sugar is the main thing holding this back.",
  },
  {
    when: (f) => at(f.satFat, 5),
    line: () => "Saturated fat is the main thing holding this back.",
  },
];

/** Nothing to warn about, so the line says what is actually good. */
const GOOD_RULES: Rule[] = [
  {
    when: (f) => f.ingredients > 0 && f.ingredients <= 5 && f.additives === 0,
    line: () => "Short list, real food, nothing hiding.",
  },
  {
    when: (f) => at(f.fibre, fibreGood) && under(f.sugars, sugarsLow),
    line: () => "High in fibre and low in everything that counts against it.",
  },
  {
    when: (f) => at(f.protein, 10) && under(f.sugars, sugarsLow) && under(f.satFat, 1.5),
    line: () => "Real protein, without the sugar.",
  },
  {
    when: (f) => f.additives === 0,
    line: () => "Nothing on this label needs a second look.",
  },
];

/** Neither a warning nor a standout, so the line states the plain profile. */
const MILD_RULES: Rule[] = [
  {
    when: (f) => under(f.sugars, sugarsLow) && under(f.salt, 0.3) && under(f.satFat, 1.5),
    line: () => "Low in sugar, salt and saturated fat.",
  },
  {
    when: (f) => at(f.fibre, 3) && under(f.sugars, sugarsHigh),
    line: () => "A bit of fibre in this one. Worth a look at the rest of the label too.",
  },
  {
    when: (f) => f.additives <= 1 && f.ingredients > 0 && f.ingredients <= 8,
    line: () => "A short ingredient list. The breakdown below shows what's in it.",
  },
  {
    when: (f) => f.additives >= 2 && f.additives <= 4,
    line: (f) => `${f.additives} additives on the label. Each has its own explanation below.`,
  },
  {
    when: (f) => at(f.protein, 10),
    line: () => "Good protein, with the rest sitting mid-table.",
  },
];

/** The headline sentence for a food or drink product. */
export function productOneLiner(product: Product, score: SláinteScoreResult): string {
  if (isPlainWater(product)) return "Plain water, nothing added.";
  const override = PRODUCT_LINE_OVERRIDES[product.barcode];
  if (override) return override;
  // Maker/recipe context comes before generic marketing-word rules, never scoring.
  const recipe = !score.criticalFlag ? energyHook(product) : null;
  if (recipe) return recipe;
  // Products new to the catalogue get a line written from their own label.
  if (usesDynamicCopy(product)) {
    const line = dynamicOneLiner(product, score);
    if (line) return line;
  }
  const facts = factsFor(product, score);
  const tier = bandFor(score.score);
  const festive = festiveOneLiner(product, facts);
  if (festive) return festive;

  for (const rule of CLAIM_RULES) {
    if (rule.when(facts)) return rule.line(facts);
  }

  if (score.score < 75) {
    for (const rule of DRIVER_RULES) {
      if (rule.when(facts)) return rule.line(facts);
    }
  } else {
    for (const rule of GOOD_RULES) {
      if (rule.when(facts)) return rule.line(facts);
    }
  }

  for (const rule of MILD_RULES) {
    if (rule.when(facts)) return rule.line(facts);
  }

  return score.criticalFlag ? CRITICAL_VERDICT : tier.verdict;
}

/** The reference name of a finding, only when it is clean enough to print. */
function findingName(entry: { known: boolean; group?: string | undefined } | undefined) {
  if (!entry?.known) return null;
  const group = entry.group?.trim();
  if (!group || group.length > 30 || group.split(/\s+/).length > 4) return null;
  return group;
}

/** The headline sentence for a personal-care or cleaning product. */
export function cosmeticOneLiner(
  result: CosmeticScoreResult,
  household: boolean,
  fallback: string,
): string {
  const { counts, unratedCount, ingredients } = result;
  const worst = ingredients.find((entry) => entry.known && entry.concern === "high");
  const worstName = findingName(worst);
  const total = ingredients.length;

  if (counts.high >= 2) {
    return household
      ? `${counts.high} harsh ingredients on one label.`
      : `${counts.high} ingredients here carry a high-risk flag.`;
  }

  if (worst) {
    return worstName
      ? `${worstName} is what caps this score.`
      : "One high-risk ingredient caps this score.";
  }

  if (counts.moderate >= 3) {
    return household
      ? "No single harsh ingredient, but plenty worth handling with care."
      : "A few ingredients are worth a closer look, even without a high attention flag.";
  }

  if (counts.moderate > 0) {
    const note = ingredients.find((entry) => entry.known && entry.concern === "moderate");
    const noteName = findingName(note);
    return noteName
      ? `${noteName} is the main thing to note.`
      : "One ingredient here is worth watching.";
  }

  if (total > 0 && total <= 8 && unratedCount === 0) {
    return "A short ingredient list. Handy to read before it goes in the basket.";
  }

  if (counts.high === 0 && counts.moderate === 0 && total > 0) {
    return "No high or moderate flags in the rated ingredients. Your own skin still gets a say.";
  }

  return fallback;
}

/** Pure wheat, barley, rye or spelt on the label, and no gluten-free claim. */
function glutenGrain(product: Product): string | null {
  const text =
    `${product.name} ${product.ingredientsText ?? ""} ${(product.nutriments.labels ?? []).join(" ")}`.toLowerCase();
  if (/gluten[- ]?free|sans gluten/.test(text)) return null;
  const match = (product.ingredientsText ?? "").toLowerCase().match(/\b(wheat|barley|rye|spelt)\b/);
  return match?.[1] ?? null;
}

/**
 * Food headline with an allergy note on top: a well-scoring product built on
 * a gluten grain says so in the same breath, because the score stays universal.
 */
export function foodHeadline(product: Product, score: SláinteScoreResult): string {
  if (isPlainWater(product)) return "Plain water, nothing added.";
  const grain = glutenGrain(product);
  const simpleStaple = score.additives.length < 3 && !/protein|\bbar\b/i.test(product.name);
  if (grain && simpleStaple && score.score >= 70) {
    return `Grand for most of us, but it's ${grain} through and through, so steer clear if you're coeliac.`;
  }
  if (score.culinaryPaste) {
    if (/miso/i.test(product.name))
      return "Fermented beans and salt, the way it's been made for centuries. A spoon does the pot.";
    if (pasteIsPadded(product))
      return "Real chilli and lemongrass in there, padded out with oil and a bit of starch. A spoon still does the job.";
    return "Proper aromatics, nothing to hide. Salty, sure, but half a jar does a curry for four.";
  }
  return productOneLiner(product, score);
}

type Entry = CosmeticScoreResult["ingredients"][number];
const hasGroup = (items: Entry[], pattern: RegExp, concern?: Entry["concern"]) =>
  items.some((e) => e.known && pattern.test(e.group ?? "") && (!concern || e.concern === concern));
const countGroup = (items: Entry[], pattern: RegExp) =>
  items.filter((e) => e.known && pattern.test(e.group ?? "")).length;

/** The headline sentence for a supplement, in plain words. */
export function supplementOneLiner(result: CosmeticScoreResult, product?: Product): string {
  const override = product ? PRODUCT_LINE_OVERRIDES[product.barcode] : undefined;
  if (override) return override;
  const { counts, ingredients } = result;
  const worst = ingredients.find((entry) => entry.known && entry.concern === "high");
  if (worst)
    return `${worst.displayName} is on this label. Worth checking its explanation before making this a daily habit.`;
  const name = `${product?.name ?? ""} ${product?.category ?? ""}`.toLowerCase();
  const sugars = countGroup(ingredients, /added sugar/i);
  const sweetener = hasGroup(ingredients, /artificial sweetener/i);
  if (product && isElectrolyteProduct(product)) {
    if (hasGroup(ingredients, /Electrolyte filler/))
      return "Minerals for the water bottle, with maltodextrin in the mix too.";
    if (sweetener)
      return "A mineral mix for the water bottle, with a sweetener doing the flavour work.";
    return "A mineral mix for the water bottle. Whether you need it depends on the day you're having.";
  }
  if (/gumm|chew|jelly/.test(name) && sugars > 0)
    return "A chewy way to take a supplement, with added sugar coming along too.";
  if (sweetener)
    return "A sweetener helps this one go down. The dose and the rest of the label still matter.";
  if (hasGroup(ingredients, /low-absorption mineral/i))
    return "The mineral form matters here. Worth a look beyond the name on the front.";
  if (counts.moderate > 0) {
    const note = ingredients.find((entry) => entry.known && entry.concern === "moderate");
    return note
      ? `${note.displayName} is worth a look on this label. Its job is explained below.`
      : "A few details on this label are worth a closer look.";
  }
  const lead = ingredients.find((entry) => entry.known && entry.concern === "none");
  if (lead)
    return `${lead.displayName} in this one. Check the dose as well as the ingredient list.`;
  return "The formulation is one part of the picture. Worth checking what you actually need before buying.";
}

/**
 * Product-type lines for personal care: the same findings, said the way you'd
 * say them about that kind of product. Null when no type rule fits.
 */
export function cosmeticTypeLine(result: CosmeticScoreResult, product: Product): string | null {
  const override = PRODUCT_LINE_OVERRIDES[product.barcode];
  if (override) return override;
  // A product-use hook never overrides a high ingredient attention flag.
  if (result.counts.high > 0) return null;
  const text = `${product.name} ${product.category ?? ""}`.toLowerCase();
  const items = result.ingredients;
  const fragrance = hasGroup(items, /fragrance/i);
  const allergens = countGroup(items, /fragrance allergen/i);
  const glycerin = items.some((item) => item.known && /glycerin|glycerol/i.test(item.displayName));
  if (/shampoo|conditioner/.test(text))
    return fragrance || allergens > 0
      ? "A scented one for wash day. Worth checking the fragrance list if your scalp is fussy."
      : "One for wash day. The ingredient list tells you more than the front of the bottle.";
  if (/deodorant|antiperspirant|anti-perspirant/.test(text))
    return fragrance || allergens > 0
      ? "Scent in the daily routine. Worth a look if your underarms get easily irritated."
      : "A daily underarm product. Your own skin still gets the final say.";
  if (/sun|spf/.test(text))
    return "Worth reading the filters as well as the SPF. Follow the pack's application instructions too.";
  if (/serum/.test(text) && glycerin)
    return "Glycerin in the mix for moisture. A serum doesn't need a fancy story to explain its ingredients.";
  if (/wash|soap|cleanser/.test(text))
    return fragrance || allergens > 0
      ? "A scented wash for the sink or shower. Handy to know if perfume bothers your skin."
      : "One for the sink or shower. The ingredient breakdown is there if your skin is choosy.";
  if (/lotion|moisturi|cream|body milk|balm/.test(text))
    return fragrance || allergens > 0
      ? "A scented one for the skin. Worth checking before slathering it on if perfume bothers you."
      : glycerin
        ? "Glycerin helps hold moisture. Your skin will tell you how it gets on with the rest."
        : "One for the skin-care shelf. The label is worth more than the sales pitch.";
  return null;
}
