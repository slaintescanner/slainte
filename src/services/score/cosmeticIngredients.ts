import { COSMETIC_LABEL_NOISE, EXTRA_COSMETIC_GROUPS } from "./cosmeticExtraRatings";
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
  /** Canonical reference name of the finding, used to group repeats of one issue. */
  group?: string | undefined;
  /** What it does in the product. */
  role?: string | undefined;
  /** One plain line on what the concern means for a person. Flagged ingredients only. */
  effect?: string | undefined;
  /** Why Sláinte rates it this way, in plain language. */
  explanation: string;
}

/** EU-declared scent compounds: contact sensitizers, not systemic hazards by default. */
export function isDeclaredFragranceAllergen(
  entry: Pick<CosmeticIngredientEntry, "group" | "name">,
): boolean {
  return (entry.group ?? entry.name).trim().toLowerCase() === "declared fragrance allergen";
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
    match: /^anthocyanins?$/i,
    name: "Anthocyanins",
    concern: "none",
    role: "Plant-derived colour",
    explanation:
      "Plant pigments that give berries and other plants their red, purple or blue colour. Used to colour this formula, with no established concern at cosmetic-use levels.",
  },
  // ---- Absorbent hygiene materials: pads, liners, tampons, nappies ----
  {
    match: /odour[- ]neutralis|odor[- ]neutraliz|odour control|fragrance layer/i,
    name: "Undisclosed odour neutraliser",
    concern: "moderate",
    role: "Masks or absorbs odour",
    effect:
      "The maker does not say what is in it, so anyone prone to irritation or allergy cannot check it against what they react to.",
    explanation:
      "An odour treatment whose formulation is not declared. On a product worn against thin, absorbent skin all day, an undisclosed mixture is worth knowing about, and unscented versions are widely sold.",
  },
  {
    match: /polyoxyalkylene[- ]substituted chromophore|\bpigment (?:red|blue|violet|green|yellow) ?\d+|\bpigment blue\b|\bpigment red\b/i,
    name: "Synthetic pigment",
    concern: "low",
    role: "Colours the pad or its wrapper",
    effect:
      "A decorative dye on a product held against the skin, an occasional cause of contact irritation in sensitive users.",
    explanation:
      "A synthetic colourant used purely for appearance. It does nothing for absorbency or comfort, so it is extra needless contact for anyone with sensitive skin.",
  },
  {
    match:
      /peg-\d+ glyceryl cocoate|peg-\d+ cocoate|peg[- ]?\d* ?hydrogenated castor oil (?:trilaurate|\w+)|peg sorbitol \w+|peg-\d+ sorbitol/i,
    name: "Ethoxylated surfactant (PEG)",
    concern: "low",
    role: "Helps liquid pass through the top layer instead of sitting on it",
    effect:
      "Ethoxylated ingredients can carry trace processing by-products, so purity depends on the manufacturer.",
    explanation:
      "A PEG surfactant that makes the surface wick fluid away. Low concern in itself, but this family is made by ethoxylation, which can leave traces of 1,4-dioxane unless the maker purifies it.",
  },
  {
    match: /sodium polyacrylate|\bpolyacrylate\b(?! crosspolymer)|superabsorbent polymer|\bsap\b gel/i,
    name: "Superabsorbent polymer",
    concern: "low",
    role: "Locks absorbed fluid into a gel so it cannot leak back",
    effect:
      "Well tolerated in modern pads; loose gel beads can dry the skin if the top layer tears.",
    explanation:
      "The gelling polymer that does the actual absorbing. It is not absorbed by the body and has a long safety record in hygiene products, so it sits at low concern rather than none.",
  },
  {
    match:
      /ethylene[- ]vinyl acetate|\beva copolymer\b|hot[- ]melt adhesive|\bhot melt\b|pressure[- ]sensitive adhesive/i,
    name: "Construction adhesive or flexible polymer",
    concern: "low",
    role: "Bonds the layers together and holds the pad in place",
    effect: "Sits inside the pad rather than on the skin; rare cases of adhesive irritation are reported.",
    explanation:
      "The glue and flexible polymer that hold the layers together. Sealed inside the product with very little skin contact, so concern is low.",
  },
  {
    match:
      /\bpolypropylene\b|\bpolyester\b|\bpolyethylene terephthalate\b|\bpet film\b|\bviscose\b|\brayon\b|fluff pulp|absorbent core/i,
    name: "Fibre or film layer",
    concern: "none",
    role: "Top sheet, backing film or absorbent fibres",
    explanation:
      "An inert plastic or cellulose fibre layer. No health concern on skin, though these are fossil-based and do not break down, which is the real trade-off with disposable products.",
  },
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
      "1 of the better-tolerated parabens, still under scrutiny for weak hormonal activity. Considered acceptable at the levels the EU allows.",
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
    match: /pol[oa](?:x|cr)amer|\bpanthenol\b|tocopherol|aloe barbadensis|\bglycine\b|\bbetaine\b/i,
    name: "Skin-friendly ingredient",
    concern: "none",
    role: "Conditioning or protective",
    explanation: "A mild, well-tolerated ingredient with no attention flags.",
  },
  {
    match: /pent?a?[ée]?ryth?rityl tetra|tetra-?di-?t?-?butyl hydroxy/i,
    name: "Synthetic antioxidant",
    concern: "low",
    role: "Stops oils in the formula going off",
    explanation: "A large antioxidant molecule that barely gets into skin. Safe at the tiny amounts used.",
  },
  {
    match: /\baziridine\b/i,
    name: "Reactive monomer",
    concern: "high",
    role: "Cross-linker in nail or hair products",
    explanation: "A reactive chemical that can damage DNA. It should not be in a product that touches skin.",
  },
  {
    match: /\bpermethrin\b/i,
    name: "Insecticide active",
    concern: "moderate",
    role: "Kills head lice or mites",
    explanation: "An insecticide that works well on lice. Fine used as directed, but not something for daily use.",
  },
  {
    match: /walnut (?:beads|shell)|apricot (?:scrub|kernel powder|seed powder)/i,
    name: "Plant abrasive",
    concern: "low",
    role: "Scrubs the skin",
    explanation: "Ground shells or seeds. Biodegradable, but the sharp edges can scratch sensitive skin.",
  },
  {
    match: /\balcloxa\b/i,
    name: "Astringent active",
    concern: "low",
    role: "Tightens and soothes the skin",
    explanation: "An aluminium-allantoin compound used in small amounts to calm the skin.",
  },
  {
    match: /^bleaching agents?$/i,
    name: "Bleaching agent",
    concern: "moderate",
    role: "Removes stains",
    explanation: "Oxygen or chlorine bleach. Works well on stains, but irritating to skin and eyes.",
  },
  {
    match: /^opacifier$|^anti-?fog(?:ging)? agent$|^mn catalyst$/i,
    name: "Formula helper",
    concern: "low",
    role: "Changes the look or performance of the product",
    explanation: "A named job rather than a named ingredient. Usually mild at the amounts used.",
  },
  {
    match: /^gold$|^paracetamol$/i,
    name: "Formula helper",
    concern: "low",
    role: "Adds shimmer, or a medicine active in a medicated product",
    explanation: "Used in small amounts for a specific job. Not a concern at these levels.",
  },
  {
    match: /hexahydro-4,7-methano-1h-indenyl acetate|hydruryhydroimamate/i,
    name: "Scent molecule or specialist ingredient",
    concern: "low",
    role: "Scent or stabiliser",
    explanation: "A specialist ingredient used in tiny amounts. Mild at these levels.",
  },
  {
    match: /methyli?chloro-?isothiazolinone|methyli?-?isothiazolinone/i,
    name: "Isothiazolinone preservative",
    concern: "high",
    role: "Preservative",
    explanation:
      "A strong preservative and a common cause of skin allergy. The EU bans it from leave-on products and limits it in rinse-off ones.",
  },
  {
    match: /^c[i1l]\s?\d{5}$/i,
    name: "Synthetic colourant",
    concern: "moderate",
    role: "Colour",
    explanation: "A colour added for looks. Some synthetic dyes can irritate sensitive skin.",
  },
  {
    match: /^[ax]ylenesulfonate$|^sodium [ax]ylenesulfonate$/i,
    name: "Cleansing surfactant or soap base",
    concern: "low",
    role: "Thins and cleans the formula",
    explanation: "A helper that keeps a shampoo pourable. Mild at rinse-off levels.",
  },
  {
    match: /^propylene$/i,
    name: "Glycol humectant",
    concern: "low",
    role: "Holds moisture",
    explanation: "A glycol that keeps the formula from drying out. Mild for most skin.",
  },
  {
    match: /^i?sopropyl palmitate$|triethylhexanoin|^dodecene$/i,
    name: "Light oil or wax base",
    concern: "low",
    role: "Softens the skin and spreads the product",
    explanation: "A light synthetic oil. Can clog pores on acne-prone skin, otherwise mild.",
  },
  {
    match: /^lauryl peg|^ppg ?- ?\d+$/i,
    name: "PEG compound",
    concern: "low",
    role: "Blends oil and water",
    explanation: "A synthetic emulsifier. Fine on intact skin, best kept off broken skin.",
  },
  {
    match: /ethyl lauroyl arginate/i,
    name: "Mild preservative",
    concern: "low",
    role: "Preservative",
    explanation: "A gentle preservative made from an amino acid and coconut fatty acid. Also approved in food.",
  },
  {
    match: /dimethyl stearamine/i,
    name: "Conditioning agent",
    concern: "low",
    role: "Smooths the hair",
    explanation: "A conditioning ingredient that cuts static and frizz. Mild at rinse-off levels.",
  },
  {
    match: /^rosin$|colophon/i,
    name: "Rosin (colophony)",
    concern: "moderate",
    role: "Gives a lip product grip and shine",
    explanation: "Pine resin. A well-known contact allergen, so it's worth avoiding if your lips get irritated easily.",
  },
  {
    match: /^calamine$|^polysaccharides$|foeniculum vulgare/i,
    name: "Skin-friendly ingredient",
    concern: "none",
    role: "Soothing or conditioning",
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
    match: /(?:hibiscus|aphanizomenon|camellia|chamomilla|calendula|rosa|citrus)[a-z ]*extract|^gossypium herbaceum$|\bfruit extract\b|\bflower extract\b|\bleaf extract\b/i,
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

  // ---- Declared fragrance allergens (EU Annex III, must be listed by name) ----
  {
    match:
      /\blimonene\b|\blinalool\b|linalyl acetate|\bcitronellol\b|\bgeraniol\b|hexyl cinnamal|benzyl salicylate|benzyl benzoate|benzyl cinnamate|alpha-isomethyl ionone|\bcitral\b|\beugenol\b|isoeugenol|\bcoumarin\b|hydroxycitronellal|cinnamal\b|cinnamyl alcohol|amyl cinnamal|butylphenyl methylpropional|farnesol|\bterpineol\b|\bpinene\b|\banethole\b|methyl salicylate/i,
    name: "Declared fragrance allergen",
    concern: "moderate",
    role: "Scent component",
    effect:
      "1 of the fragrance substances the EU makes brands name on the label because it can set off itchy, red contact allergy in people who react to it.",
    explanation:
      "The EU requires this scent substance to be named on the pack because it is a recognised contact allergen. It adds smell, not skin benefit, so Sláinte counts it against the score.",
  },
  {
    match:
      /tetramethyl acetyloctahydronaphthalenes|hexamethylindanopyran|\bgalaxolide\b|\btonalide\b|ethylene brassylate|hexyl salicylate|\bcashmeran\b|methyl ionone/i,
    name: "Synthetic musk or fragrance chemical",
    concern: "moderate",
    role: "Scent component",
    effect:
      "Purely for smell, and several of this family build up in rivers and in the body over time.",
    explanation:
      "A synthetic fragrance chemical with no skin benefit. Some of this family persist in the environment, so it counts against the score.",
  },

  // ---- Sun filters ----
  {
    match: /\bhomosalate\b|octocrylene|ethylhexyl methoxycinnamate|octinoxate|benzophenone-3|oxybenzone|4-methylbenzylidene camphor/i,
    name: "Sun filter under review",
    concern: "high",
    role: "UV filter",
    effect:
      "These filters absorb through skin and are flagged as suspected hormone disruptors; the EU has cut the levels allowed.",
    explanation:
      "A chemical UV filter that the EU has restricted over hormone-disruption concerns. Mineral filters do the same job without that question mark.",
  },
  {
    match:
      /ethylhexyl triazone|bis-ethylhexyloxyphenol methoxyphenyl triazine|butyl methoxydibenzoylmethane|diethylamino hydroxybenzoyl hexyl benzoate|ethylhexyl salicylate|\bavobenzone\b|tris-biphenyl triazine|phenylbenzimidazole sulfonic acid/i,
    name: "UV filter",
    concern: "low",
    role: "Protects skin from UV",
    explanation:
      "A UV filter approved for use in the EU with no current restriction flags. It is doing the protective work of the product.",
  },
  {
    match: /titanium dioxide|\bzinc oxide\b/i,
    name: "Mineral UV filter",
    concern: "low",
    role: "Reflects UV light, or whitens the formula",
    explanation:
      "A mineral filter or whitener considered safe on intact skin. Loose powder versions carry an inhalation caution, not a skin one.",
  },

  // ---- Surfactants and cleaning agents ----
  {
    match:
      /coco-glucoside|lauryl glucoside|decyl glucoside|caprylyl\/capryl glucoside|\bcoco glucoside\b|sodium (?:lauroyl|cocoyl) (?:glutamate|isethionate|sarcosinate|glycinate)|disodium cocoyl glutamate|sodium methyl cocoyl taurate/i,
    name: "Mild sugar-based surfactant",
    concern: "none",
    role: "Cleansing agent",
    explanation: "A gentle plant-sugar cleanser, widely used as the kinder alternative to harsh sulfates.",
  },
  {
    match:
      /sodium dodecylbenzenesulfonate|mea dodecylbenzenesulfonate|linear alkylbenzene sulfonate|sodium (?:c\d+-\d+ )?alkyl sulfate|anionic surfactants?|agents de surface anioniques/i,
    name: "Anionic surfactant",
    concern: "moderate",
    role: "Main cleaning agent in detergents",
    effect: "Strips grease well but irritates skin and eyes on direct contact, which is why gloves are advised.",
    explanation:
      "The workhorse detergent in washing-up liquids and laundry products. Effective, but irritating to skin and eyes, so it counts slightly against the score.",
  },
  {
    match:
      /non-?ionic surfactants?|agents de surface non ioniques|amphoteric surfactants?|agents de surface amphotères|cationic surfactants?|agents de surface cationiques|alcohol ethoxylate|\bc\d+-\d+ pareth\b/i,
    name: "Surfactant blend",
    concern: "low",
    role: "Cleaning agent",
    explanation:
      "A general surfactant group listed without naming the exact substance, so Sláinte rates it broadly. Low concern in a rinse-off cleaner.",
  },
  {
    match: /\bsavon\b|sodium palmate|sodium palm kernelate|sodium tallowate|sodium cocoate|potassium cocoate|\bsoap\b/i,
    name: "Soap base",
    concern: "none",
    role: "Cleansing base made from oils and alkali",
    explanation: "Traditional soap made by saponifying oils. No attention flags.",
  },
  {
    match: /benzisothiazolinone|octylisothiazolinone|butylbenzisothiazolinone/i,
    name: "Isothiazolinone preservative",
    concern: "high",
    role: "Preservative in cleaning products",
    effect: "A strong skin sensitiser; once you react to it, hand contact keeps triggering flare-ups.",
    explanation:
      "Part of the isothiazolinone family, a leading cause of contact allergy from household cleaners. Wearing gloves matters with this one.",
  },
  {
    match: /sodium hypochlorite|hypochlorite de sodium|\bchlore actif\b|active chlorine|\bbleach\b/i,
    name: "Sodium hypochlorite",
    concern: "high",
    role: "Bleach and disinfectant",
    effect:
      "Burns skin and eyes at use strength and gives off harmful gas if it is ever mixed with acid or ammonia cleaners.",
    explanation:
      "Household bleach. It disinfects effectively but is corrosive and must never be mixed with other cleaners, so it weighs heavily against the score.",
  },
  {
    match: /\bphosphonates?\b|\bpolycarboxylates?\b|\bedta\b|tetrasodium glutamate diacetate|sodium diethylenetriamine pentamethylene phosphonate|trisodium (?:nta|nitrilotriacetate)/i,
    name: "Water softener or chelator",
    concern: "low",
    role: "Stops hard-water minerals blocking the cleaner",
    explanation:
      "Binds minerals in hard water so the detergent works. Poorly biodegradable, which is an environmental rather than a skin concern.",
  },
  {
    match: /azurants optiques|optical brighteners?|\bstilbene\b disulfonate|fluorescent whitening/i,
    name: "Optical brightener",
    concern: "low",
    role: "Makes fabric look whiter",
    explanation:
      "A dye that makes whites appear brighter under light without cleaning anything. Cosmetic to the wash, and slow to break down in water.",
  },
  {
    match: /\benzymes?\b|\bprotease\b|\bamylase\b|\bmannanase\b|\blipase\b|\bcellulase\b|subtilisin/i,
    name: "Detergent enzyme",
    concern: "low",
    role: "Breaks down protein, starch or grease stains",
    explanation:
      "Enzymes let a wash work at lower temperatures. They can irritate airways in powder form, so liquids and capsules are the safer format.",
  },
  {
    match: /sodium (?:carbonate|percarbonate|bicarbonate|metasilicate|silicate|sesquicarbonate)|\bsoda ash\b/i,
    name: "Alkaline cleaning salt",
    concern: "low",
    role: "Raises pH so grease lifts",
    explanation:
      "A simple mineral alkali that boosts cleaning. Safe in the product, though the concentrate is drying on bare hands.",
  },
  {
    match: /\bammonia\b|ammonium hydroxide|\bacide chlorhydrique\b|hydrochloric acid|sulfamic acid|formic acid/i,
    name: "Strong acid or alkali",
    concern: "high",
    role: "Dissolves limescale or heavy soiling",
    effect: "Corrosive at use strength: it burns skin, eyes and airways, and the fumes are harmful in a closed room.",
    explanation:
      "A corrosive cleaning agent. It works, but it needs gloves, ventilation and separation from bleach, so Sláinte marks it down.",
  },
  {
    match: /\bbutane\b|\bpropane\b|\bisobutane\b|\bisopentane\b/i,
    name: "Aerosol propellant",
    concern: "low",
    role: "Pushes the product out of the can",
    explanation:
      "A pressurised gas used only to spray the product. Flammable, and it needs a ventilated room, but it does not stay on the surface.",
  },
  {
    match: /triethanolamine|\bdiethanolamine\b|\bmea\b\b|monoethanolamine/i,
    name: "Ethanolamine pH adjuster",
    concern: "moderate",
    role: "Balances the pH of the formula",
    effect: "Irritating to skin and eyes, and it can form nitrosamine by-products if the formula also contains certain preservatives.",
    explanation:
      "Used to set the pH. It is an irritant, and the nitrosamine question in mixed formulas is why Sláinte gives it some attention.",
  },
  {
    match: /guar hydroxypropyltrimonium chloride|cetrimonium chloride|behentrimonium|\bpolyquaternium/i,
    name: "Conditioning agent",
    concern: "low",
    role: "Coats hair so it detangles",
    explanation:
      "A positively charged conditioner that clings to hair. Low concern in a rinse-off product.",
  },

  // ---- Fatty alcohols, emollients, emulsifiers ----
  {
    match:
      /cetearyl alcohol|\bcetyl alcohol\b|stearyl alcohol|behenyl alcohol|myristyl alcohol|cetyl esters|cetearyl (?:glucoside|olivate)|glyceryl (?:oleate|distearate|caprylate)|glycol (?:stearate|distearate)|\bsteareth-\d+|\bceteareth-\d+/i,
    name: "Fatty alcohol or emulsifier",
    concern: "none",
    role: "Thickens the formula and keeps oil and water mixed",
    explanation:
      "A waxy plant-derived alcohol, nothing like drying denatured alcohol. It gives the product its creamy texture.",
  },
  {
    match:
      /caprylic\/capric triglyceride|c1[0-9]-1[0-9] alkyl benzoate|isopropyl (?:myristate|palmitate)|octyldodecanol|isononyl isononanoate|ethylhexyl (?:palmitate|stearate)|dicaprylyl (?:ether|carbonate)|coco-caprylate|bis-diglyceryl polyacyladipate-2/i,
    name: "Emollient",
    concern: "none",
    role: "Softens skin and spreads the formula",
    explanation: "A light emollient oil used for feel and spread. No attention flags.",
  },
  {
    match:
      /butyrospermum parkii|shea butter|helianthus annuus|cocos nucifera|\bolea europaea\b|prunus amygdalus|simmondsia chinensis|jojoba|argania spinosa|persea gratissima|ricinus communis|hydrogenated castor oil|theobroma cacao|macadamia|\btriticum vulgare\b|citrus [a-z]+ (?:peel )?oil|\bmentha\b|melaleuca alternifolia|lavandula|rosmarinus/i,
    name: "Plant oil or butter",
    concern: "none",
    role: "Nourishing plant fat or essential oil",
    explanation:
      "A plant-derived oil or butter. Well tolerated by most people, though strongly scented essential oils can irritate sensitive skin.",
  },
  {
    match: /tocopheryl acetate|tocopheryl linoleate|ascorbyl (?:palmitate|glucoside)|pentaerythrityl tetra-di-t-butyl hydroxyhydrocinnamate|ascorbic acid/i,
    name: "Vitamin antioxidant",
    concern: "none",
    role: "Protects the formula and the skin barrier",
    explanation: "A vitamin-based antioxidant, the gentler alternative to synthetic BHT or BHA.",
  },
  {
    match: /\bsorbitol\b|\bxylitol\b|\bmaltitol\b|\bglycerol\b|sodium (?:pca|lactate)|\barginine\b|\bpanthenol\b|\bmagnesium chloride\b|magnesium nitrate|\bdihydrate\b/i,
    name: "Humectant or mineral",
    concern: "none",
    role: "Holds moisture or stabilises the formula",
    explanation: "A simple moisture-holding or mineral ingredient with no attention flags.",
  },
  {
    match:
      /cellulose gum|hydroxyethylcellulose|hydroxypropyl methylcellulose|sodium polyacrylate|acrylates\/c10-30 alkyl acrylate crosspolymer|\bcarrageenan\b|sclerotium gum|\bhectorite\b|disteardimonium hectorite|\bbentonite\b|synthetic wax|copernicia cerifera|triethoxycaprylylsilane|\bpolysorbate ?\d+|\bsucrose\b stearate/i,
    name: "Thickener or stabiliser",
    concern: "none",
    role: "Gives the product its texture and keeps it from separating",
    explanation: "A texture ingredient with no known health flags. It is there for feel and stability.",
  },
  {
    match: /\bmica\b|\btin oxide\b|synthetic fluorphlogopite|\biron oxides?\b|aluminum hydroxide|aluminium hydroxide|calcium carbonate|\btalc\b/i,
    name: "Mineral filler or shimmer",
    concern: "low",
    role: "Colour, shimmer or bulking",
    explanation:
      "A ground mineral used for colour or texture. Low concern on skin; the caution with these powders is about breathing them in.",
  },
  {
    match: /sodium (?:fluoride|monofluorophosphate)|stannous fluoride|\bamine fluoride\b/i,
    name: "Fluoride",
    concern: "none",
    role: "Strengthens tooth enamel",
    explanation:
      "The active decay-prevention ingredient in toothpaste, recommended by dentists at the levels used in the EU.",
  },
  {
    match: /sodium saccharin|\bsaccharin\b|sodium cyclamate|\bsucralose\b|\bstevia\b|steviol/i,
    name: "Sweetener",
    concern: "none",
    role: "Makes toothpaste or mouthwash palatable",
    explanation: "A sweetener used for taste only. It is not swallowed in any meaningful amount from a toothpaste.",
  },
  {
    match: /\bmenthol\b|\bmenthyl lactate\b|\beucalyptol\b|\bcarvone\b|\bthymol\b/i,
    name: "Cooling flavour agent",
    concern: "low",
    role: "Gives the fresh, cooling sensation",
    explanation:
      "Provides the cold, minty feel. Well tolerated, though it can sting sensitive mouths or skin.",
  },
  {
    match: /salicylic acid|\bglycolic acid\b|\blactic acid\b|acide l- - lactique|\bmandelic acid\b|\bazelaic acid\b/i,
    name: "Exfoliating acid",
    concern: "low",
    role: "Loosens dead skin cells or descales surfaces",
    explanation:
      "An active acid. Effective, but it can irritate if it is layered with other acids or used on broken skin.",
  },
  {
    match: /dehydroacetic acid|\bbenzyl alcohol\b|sodium levulinate|\bp-anisic acid\b|\blevulinic acid\b/i,
    name: "Mild preservative system",
    concern: "low",
    role: "Preservative",
    explanation:
      "A milder preservative pair used instead of parabens or isothiazolinones. Benzyl alcohol is also a declared fragrance allergen at higher levels.",
  },
  {
    match: /\bparfums?\b|\bperfumes?\b|\bfragrances?\b|\bconservateurs?\b|\bconservateur\b/i,
    name: "Undisclosed fragrance or preservative",
    concern: "moderate",
    role: "Scent or shelf life",
    effect: "The exact substances are not named, so anyone with a fragrance allergy cannot check the label.",
    explanation:
      "A catch-all listing that hides the actual substances used. Sláinte cannot assess what it cannot see, so it counts against the score.",
  },
  {
    match: /^(?:moins de |mais moins de )?\d+ ?(?:%|,\d+ ?%)(?: ou plus)?$|^&lt|^\d+ ?% ?(?:ou plus|et plus)$/i,
    name: "Concentration note",
    concern: "none",
    role: "Label wording, not an ingredient",
    explanation: "This line states how much of a group is present rather than naming an ingredient.",
  },
  {
    match: /\bpropylene carbonate\b|\bpropylene glycol\b|\bbutylene glycol\b|\b2-hexanediol\b|\bhexylene glycol\b|\bdipropylene glycol\b|isopropyl alcohol|triethyl citrate|\bdimethiconol\b|\balcohol\b/i,
    name: "Solvent",
    concern: "low",
    role: "Dissolves and carries the other ingredients",
    explanation:
      "A common cosmetic solvent. Low concern, though it can be drying or mildly irritating high in the list.",
  },

  {
    match: /aluminum chlorohydrate|aluminium chlorohydrate|aluminum zirconium|aluminum sesquichlorohydrate/i,
    name: "Aluminium antiperspirant salt",
    concern: "moderate",
    role: "Blocks sweat ducts",
    effect:
      "EU safety reviews accept it at the levels used, but they advise against applying it to broken or just-shaved skin.",
    explanation:
      "The active in antiperspirants. Assessed as safe on intact skin at the levels allowed, though a deodorant without it avoids the question entirely.",
  },
  {
    match: /piroctone olamine|zinc pyrithione|climbazole|\bketoconazole\b|selenium disulfide/i,
    name: "Anti-dandruff active",
    concern: "low",
    role: "Controls the yeast behind flaking",
    explanation: "The working active in an anti-dandruff wash, used at controlled levels in the EU.",
  },
  {
    match:
      /\bceramide [a-z]{2}\b|\bbisabolol\b|\bmadecassoside\b|\bcentella\b|sodium ascorbyl phosphate|\badenosine\b|\bcarnitine\b|\bcaffeine\b|\btaurine\b|hydrolyzed (?:wheat|soy|rice|keratin|collagen)/i,
    name: "Skin or hair active",
    concern: "none",
    role: "Supports the skin barrier or hair fibre",
    explanation: "A well-tolerated active with no attention flags.",
  },
  {
    match:
      /\bisododecane\b|\bisohexadecane\b|hydrogenated polyisobutene|\bparaffin\b|\bcera microcristallina\b|\bsqualene\b|dibutyl adipate|diisostearyl malate|cetyl palmitate|\bpolybutene\b|phenyl trimethicone|\bhydrogenated polydecene\b/i,
    name: "Light oil or wax base",
    concern: "low",
    role: "Spreads the product and locks in moisture",
    explanation:
      "A refined oil or wax used for feel and staying power. No health flags on skin; most of this family are petroleum-derived.",
  },
  {
    match:
      /potassium cetyl phosphate|sodium (?:stearoyl glutamate|cetearyl sulfate|gluconate|phytate|carboxymethyl)|sorbitan (?:isostearate|olivate|stearate|oleate)|\bpolyglyceryl-\d+/i,
    name: "Emulsifier",
    concern: "none",
    role: "Keeps oil and water blended",
    explanation: "A standard emulsifier that holds the formula together. No attention flags.",
  },
  {
    match:
      /trisodium ethylenediamine disuccinate|\bmaltodextrin\b|microcrystalline cellulose|disodium phosphate|potassium phosphate|trisodium citrate|\btriethylene glycol\b|\balumina\b|\bvanillin\b|sodium starch octenylsuccinate/i,
    name: "Neutral formulation aid",
    concern: "none",
    role: "Carrier, buffer or bulking agent",
    explanation: "A neutral helper ingredient with no attention flags.",
  },

  // --- Added coverage: the ingredients that were previously shown as unrated ---
  {
    match: /^(?:eau|acqua|wasser|agua|aqua|water|maris sal|sea salt|sodium chloride)$/i,
    name: "Water or salt",
    concern: "none",
    role: "Base liquid or thickener",
    explanation: "Water, or plain salt used to thicken a wash. No attention flags.",
  },
  {
    match: /\bprofumo\b|\bfragranza\b|\bduft\b|\baroma\b|\bflavou?r\b|\bperfum\b/i,
    name: "Undisclosed fragrance or preservative",
    concern: "moderate",
    role: "Scent or taste",
    effect: "The exact substances are not named, so anyone with a fragrance allergy cannot check the label.",
    explanation:
      "The same catch-all fragrance listing in another language. It hides the substances used, so Sláinte counts it against the score.",
  },
  {
    match:
      /caprylhydroxamic acid|\bchlorphenesin\b|sodium dehydroacetate|sodium (?:anisate|levulinate|benzoate)|benzoato di sodio|potassium sorbate|sorbato de potasio|\bsodium metabisulfite\b|\bgluconolactone\b|\bpentylene glycol\b/i,
    name: "Milder preservative",
    concern: "low",
    role: "Preservative",
    explanation:
      "A gentler preservative used in place of parabens or isothiazolinones. Low concern, though sulphites can irritate sensitive skin.",
  },
  {
    match: /iodopropynyl butylcarbamate|\bIPBC\b|methylpropanediol\b/i,
    name: "Restricted preservative",
    concern: "moderate",
    role: "Preservative",
    effect: "A recognised skin sensitiser, which is why the EU caps how much can be used and where.",
    explanation:
      "Effective but restricted in the EU because it can sensitise skin. Fine in a rinse-off, less ideal in something left on all day.",
  },
  {
    match: /cetylpyridinium chloride|\bchlorhexidine\b|\bbenzalkonium chloride\b/i,
    name: "Antiseptic agent",
    concern: "low",
    role: "Kills bacteria in the mouth or on skin",
    explanation:
      "An antiseptic used in mouthwash and cleansers. Works well, though long spells of use can stain teeth or alter taste.",
  },
  {
    match: /benzophenone-\d|\bbenzotriazolyl dodecyl p-cresol\b|butyloctyl salicylate|\bamyl salicylate\b/i,
    name: "UV filter or light stabiliser",
    concern: "moderate",
    role: "Protects the formula or skin from light",
    effect:
      "Some benzophenones have shown hormone activity in laboratory tests, and the EU has tightened the levels allowed.",
    explanation:
      "A light-absorbing filter under ongoing EU review for hormone activity. Modern filters do the same job with fewer questions.",
  },
  {
    match: /diethylhexyl butamido triazone|diethylhexyl syringylidenemalonate|\bbemotrizinol\b|\bbisoctrizole\b/i,
    name: "Modern UV filter",
    concern: "none",
    role: "Sun protection",
    explanation:
      "A large, stable UV filter that stays on the surface of skin. Assessed as safe at the levels the EU allows.",
  },
  {
    match: /retinyl palmitate|\bretinol\b|\bretinal\b|\bretinyl\b/i,
    name: "Retinoid",
    concern: "low",
    role: "Anti-ageing active",
    effect: "It can redden and flake skin while it adjusts, and the EU now caps how much may be used.",
    explanation:
      "An effective vitamin A active, newly capped in the EU because of total vitamin A intake. Introduce it slowly and use sunscreen.",
  },
  {
    match:
      /sodium c\d+-\d+ olefin sulfonate|sodium coco-sulfate|sodium xylenesulfonate|tea-dodecylbenzenesulfonate|\bsodium isethionate\b|sodium cocoamphoacetate|sodium lauroyl lactylate|\bsodium laurate\b|\bsodium stearate\b|\bsodium palmate\b|\bpotassium hydroxide\b|\bsodium hydroxide\b/i,
    name: "Cleansing surfactant or soap base",
    concern: "low",
    role: "Lifts dirt and oil, or forms the soap base",
    explanation:
      "A washing agent or soap base. It works, but stronger ones can leave skin tight and dry with daily use.",
  },
  {
    match: /stearamidopropyl dimethylamine|\bbehentrimonium\b|\bcetrimonium\b|\bquaternium-\d+\b(?! ?-15)|\bpolyquaternium-\d+\b/i,
    name: "Hair conditioning agent",
    concern: "low",
    role: "Smooths and detangles hair",
    explanation:
      "A positively charged conditioner that clings to hair. Low concern, though it can build up on fine hair.",
  },
  {
    match:
      /\boleic acid\b|\barachidic acid\b|\bstearic acid\b|\bpalmitic acid\b|\blauric acid\b|\bmyristyl myristate\b|\bmagnesium stearate\b|\btribehenin\b|hydrogenated (?:coco-glycerides|vegetable oil|rapeseed oil|palm glycerides citrate)|cetearyl isononanoate|\bhexyl laurate\b|isoamyl laurate|diisopropyl adipate|pentaerythrityl tetraisostearate|tridecyl trimellitate|acetyl tributyl citrate|\blanolin\b|\bcholesterol\b/i,
    name: "Fatty emollient or wax",
    concern: "none",
    role: "Softens skin and gives the product its feel",
    explanation:
      "A fatty acid, ester or wax used for texture and moisture. No health flags; heavy ones can block pores on acne-prone skin.",
  },
  {
    match:
      /\bpvp\b|vp\/(?:eicosene|hexadecene) copolymer|hydroxyethyl acrylate\/sodium acryloyldimethyl taurate copolymer|ammonium polyacryloyldimethyl taurate|polyacrylate crosspolymer-\d+|methyl methacrylate crosspolymer|hydrogenated styrene\/methylstyrene\/indene copolymer|\bpolyethylene\b|\bpolymethylsilsesquioxane\b|trimethylsiloxysilicate|\bpullulan\b|hydroxypropyl starch phosphate|aluminum starch octenylsuccinate|\bnylon-\d+\b/i,
    name: "Synthetic film former or texturiser",
    concern: "low",
    role: "Holds the formula together and helps it stay put",
    explanation:
      "A synthetic polymer used for hold and texture. No health flags on skin; these are plastics, so the concern is environmental.",
  },
  {
    match:
      /calcium (?:aluminum|sodium) borosilicate|calcium sodium borosilicate|\bboron nitride\b|\bsilica\b|\bmica\b|\bkaolin\b|\bbentonite\b|\bzeolite\b|\bcalcium chloride\b|\bzinc chloride\b|\bcalcium gluconate\b|\bsodium phosphate\b|\btrisodium phosphate\b|hydroxyethylpiperazine ethane sulfonic acid|aminomethyl propanol|\bcitric acid\b|\bacido citrico\b|\bglicerina\b|\bglycerin\b/i,
    name: "Mineral, buffer or humectant",
    concern: "none",
    role: "Texture, pH balance or moisture",
    explanation:
      "A mineral, pH buffer or moisture-binder doing background work in the formula. No attention flags.",
  },
  {
    match:
      /\bhistidine\b|\balanine\b|\bproline\b|\bserine\b|\bthreonine\b|\bphenylalanine\b|\bglycine\b|\barginine\b|\bglutamic acid\b|\bbiotin\b|\bubiquinone\b|\bpanthenol\b|\bpantolactone\b|\bzinc pca\b|\bzinc citrate\b|\bpca\b|phytosphingosine|ceramide [a-z]{2,3}\b|sodium acetylated hyaluronate|\btrehalose\b|\bmannitol\b|\bglucose\b|\bfructose\b|fructooligosaccharides|leuconostoc\/radish root ferment filtrate/i,
    name: "Skin-identical or nutrient ingredient",
    concern: "none",
    role: "Supports the skin, hair or oral surface",
    explanation:
      "An amino acid, sugar, vitamin or skin-identical lipid. Well tolerated with no attention flags.",
  },
  {
    match:
      /acacia senegal gum|\bgellan gum\b|\bcellulose\b|microcrystalline cellulose|tapioca starch|zea mays ?\s*starch|\bcorn starch\b|\bcaramel\b/i,
    name: "Plant thickener or colour",
    concern: "none",
    role: "Thickens or colours the product",
    explanation: "A plant gum, starch or caramel colour. No attention flags.",
  },
  {
    match:
      /\bcamphor\b|acetyl cedrene\b|geranyl acetate|dimethyl phenethyl acetate|beta-caryophyllene|pogostemon cablin oil|juniperus virginiana oil|eucalyptus globulus oil|\bethyl acetate\b|\bbutyl acetate\b|lauroyl lysine|bis-behenyl\/isostearyl\/phytosteryl dimer dilinoleyl dimer dilinoleate|trideceth-\d+|\bmethylpropanediol\b/i,
    name: "Scent molecule or specialist ingredient",
    concern: "low",
    role: "Adds scent or fine-tunes the formula",
    explanation:
      "A named scent molecule or specialist ingredient. Naming it is better than a blanket fragrance listing, though scent molecules can irritate sensitive skin.",
  },

  // --- Second pass: broad families that cover the long tail of INCI names ---
  {
    match:
      /\b(?:valine|isoleucine|leucine|lysine|methionine|cysteine|cystine|tyrosine|tryptophan|asparagine|glutamine|aspartic acid|\w*hydroxyproline)\b/i,
    name: "Skin-identical or nutrient ingredient",
    concern: "none",
    role: "Amino acid that supports the skin or hair protein",
    explanation: "An amino acid, the same building block skin and hair are made from. No attention flags.",
  },
  {
    match:
      /\b(?:sucrose|rhamnose|xylitol|sorbitol|glyceryl glucoside|saccharide isomerate|sodium hyaluronate|glucomannan|mannan|betaine)\b/i,
    name: "Sugar-based moisture binder",
    concern: "none",
    role: "Draws water into skin or hair",
    explanation: "A sugar or sugar-alcohol humectant that holds moisture. Well tolerated with no attention flags.",
  },
  {
    match:
      /\b(?:coconut alkanes|c\d+-\d+ alkane|undecane|tridecane|coconut oil|hydrogenated coconut oil|cetearyl ethylhexanoate|caprylyl methicone|decylene glycol|caprylyl glycol|ethylhexyl (?:palmitate|stearate)|coco-caprylate)\b/i,
    name: "Light oil or wax base",
    concern: "none",
    role: "Spreads the product and softens skin",
    explanation:
      "A light emollient that gives the product its slip. No health flags on skin; heavier ones can block pores on acne-prone skin.",
  },
  {
    match: /\b(?:arachidyl|myristyl|cetearyl|stearyl) glucoside\b|arachidyl alcohol|\bpolyglycerin-\d+\b/i,
    name: "Sugar-derived emulsifier",
    concern: "none",
    role: "Keeps oil and water blended",
    explanation: "A mild plant-sugar emulsifier. No attention flags.",
  },
  {
    match:
      /chromium (?:oxide greens|hydroxide green)|\bultramarines?\b|manganese violet|ferric ferrocyanide|magnesium aluminum silicate|\bbarium sulfate\b|\bbismuth oxychloride\b|tetrasodium pyrophosphate|tetrapotassium pyrophosphate|\bsodium silicate\b/i,
    name: "Mineral pigment or mineral salt",
    concern: "none",
    role: "Colour, texture or scale control",
    explanation:
      "A mineral pigment or salt. Low concern on skin; the usual caution with loose mineral powders is about breathing them in.",
  },
  {
    match:
      /\bnitrocellulose\b|adipic acid\/neopentyl glycol\/trimellitic anhydride copolymer|ammonium acryloyldimethyltaurate\/vp copolymer|acrylates? copolymer|acrylates\/\w+ copolymer|\bstyrene\/acrylates\b|\bpolyurethane-\d+\b|tosylamide\/formaldehyde resin/i,
    name: "Synthetic film former or texturiser",
    concern: "low",
    role: "Forms the film that makes the product last",
    explanation:
      "A synthetic resin or polymer used for hold and wear. No health flags on skin, though these are plastics, so the concern is environmental.",
  },
  {
    match: /\bdistearyldimonium chloride\b|\bdicetyldimonium chloride\b|\bstearamide amp\b|\bethanolamine\b|\btriethanolamine\b|\baminomethyl propanediol\b/i,
    name: "Conditioning or pH adjusting agent",
    concern: "low",
    role: "Conditions hair or sets the pH",
    explanation:
      "A conditioning agent or pH adjuster. Low concern at the levels used, though the amine types can irritate if the pH is off.",
  },
  {
    match: /disodium cocoamphodiacetate|\bsodium oleate\b|\bpotassium (?:oleate|cocoate|palmate)\b|\bsodium tallowate\b|\bammonium lauryl sulfate\b/i,
    name: "Cleansing surfactant or soap base",
    concern: "low",
    role: "Lifts dirt and oil, or forms the soap base",
    explanation: "A washing agent or soap base. It cleans well, though the stronger ones can leave skin dry.",
  },
  {
    match: /\bzinc gluconate\b|\bcopper gluconate\b|\bmanganese gluconate\b|\bmagnesium gluconate\b/i,
    name: "Trace mineral",
    concern: "none",
    role: "Trace mineral or deodorising agent",
    explanation: "A trace mineral salt, often used to control odour or support the skin barrier. No attention flags.",
  },
  {
    // Latin (INCI botanical) names: "Vitis vinifera seed oil", "Avena sativa kernel extract".
    match:
      /\b[a-z]{4,}(?:us|um|a|is|ii|ae|ica|ata|osa|ensis|ifera|inalis|ina|ans)\b[a-z\s]*\b(?:oil|extract|butter|water|juice|powder|wax|resin|gum|leaf|seed|root|flower|fruit|kernel|sap|milk|distillate|ferment)\b/i,
    name: "Plant oil or extract",
    concern: "none",
    role: "Plant-derived oil, butter or extract",
    explanation:
      "A plant oil, butter or extract, listed by its botanical name. No attention flags; plant extracts can carry natural scent allergens.",
  },

  // --- Third pass: peptides, natural colours, remaining esters and acids ---
  {
    match: /\b(?:palmitoyl|acetyl|myristoyl) (?:tri|tetra|hexa|penta|di|oligo)?peptide[- ]?\d*\b|\bcopper tripeptide\b|hydrolyzed (?:silk|elastin|pea protein|oat protein)|hydroxypropyltrimonium hyaluronate/i,
    name: "Peptide or protein active",
    concern: "none",
    role: "Supports skin firmness or hair repair",
    explanation: "A short protein fragment used as an active. Well tolerated with no attention flags.",
  },
  {
    match: /\bbeta-carotene\b|\bcarmine\b|\bmel\b|\bhoney\b|\bbeta-glucan\b|\binositol\b|\binulin\b|calcium pantothenate|\btocoferolo\b|\btocopherol\b|\bcharcoal powder\b|\bcharcoal\b|\bspirulina\b/i,
    name: "Natural colour, nutrient or plant extract",
    concern: "none",
    role: "Colour, antioxidant or nutrient",
    explanation:
      "A naturally sourced colour, antioxidant or nutrient. No attention flags; carmine and honey come from animals, if that matters to you.",
  },
  {
    match: /\btartaric acid\b|\bmalic acid\b|\bacetic acid\b|\b(?:phosphoric|prosphoric) acid\b|\bpotassium (?:citrate|nitrate|chloride|sorbate)\b|\bsodium citrate\b|\bammonium chloride\b/i,
    name: "Mineral, buffer or humectant",
    concern: "none",
    role: "pH balance or sensitivity relief",
    explanation:
      "A food-grade acid or salt used to balance pH; potassium nitrate is the standard active for sensitive teeth. No attention flags.",
  },
  {
    match: /polysilicone-\d+|\bvp\/va copolymer\b|\bpolyisobutene\b|\bpolyquaternium\b|\bpvm\/ma copolymer\b/i,
    name: "Synthetic film former or texturiser",
    concern: "low",
    role: "Holds the formula together and helps it stay put",
    explanation:
      "A synthetic polymer or silicone resin used for wear. No health flags on skin; the concern with this family is environmental.",
  },
  {
    match:
      /\bglyceryl behenate\b|\bdecyl oleate\b|hydrogenated palm oil|\bolive fruit oil\b|\bcocamide (?:mipa|dea|mea)\b|\bcetyl ricinoleate\b|\bisopropyl (?:myristate|palmitate)\b|\bcaprylic\/capric triglyceride\b/i,
    name: "Fatty emollient or wax",
    concern: "low",
    role: "Softens skin or thickens the wash",
    explanation:
      "A fatty ester, oil or foam booster. No health flags on skin, though cocamide types are made from palm or coconut oil and can be mildly irritating.",
  },
  {
    match: /\balpha-isomethyl l?onone\b|\bbenzaldehyde\b|\bmethyl ionone\b|\bhydroxyisohexyl 3-cyclohexene carboxaldehyde\b/i,
    name: "Declared fragrance allergen",
    concern: "low",
    role: "Scent",
    effect: "1 of the 26 scents the EU makes brands name because they set off contact allergy in some people.",
    explanation:
      "A named fragrance allergen. Most people never react, but naming it means anyone with a known allergy can avoid it.",
  },
  {
    match: /methylene bis-benzotriazolyl tetramethylbutylphenol|\btris-biphenyl triazine\b|\bdrometrizole trisiloxane\b/i,
    name: "Modern UV filter",
    concern: "none",
    role: "Sun protection",
    explanation: "A large, stable UV filter that stays on the skin's surface. Assessed as safe at EU levels.",
  },  {
    match: /methylsiothiazolinone|methylisothiazolin/i,
    name: "Isothiazolinone preservative",
    concern: "high",
    role: "Preservative",
    effect: "Can trigger skin allergy that lasts for life once developed.",
    explanation: "A strong preservative that is one of the most common causes of contact allergy in Europe, now restricted in leave-on products.",
  },
  {
    match: /^partum$|^fragance$|^parfume$/i,
    name: "Fragrance",
    concern: "moderate",
    role: "Scent",
    effect: "A common cause of skin irritation and allergy.",
    explanation: "A misspelt fragrance entry. Fragrance mixtures are not declared in full and are a leading cause of cosmetic skin reactions.",
  },
  {
    match: /^citro\s*-\s*nellol$/i,
    name: "Fragrance allergen",
    concern: "low",
    role: "Scent component",
    explanation: "A fragrance component that must be declared in the EU because some people react to it.",
  },
  {
    match: /bromo-?2-nitropropane|bronopol/i,
    name: "Bronopol",
    concern: "moderate",
    role: "Preservative",
    effect: "Can irritate skin and cause allergy in sensitive people.",
    explanation: "A preservative that can release small amounts of formaldehyde as it breaks down, restricted in EU cosmetics.",
  },
  {
    match: /^glyoxal$/i,
    name: "Glyoxal",
    concern: "moderate",
    role: "Formula stabiliser",
    explanation: "A reactive aldehyde with skin-sensitising potential. Its presence is worth checking if your skin reacts to cosmetics.",
  },
  {
    match: /^hydroxybenzomorpholine$/i,
    name: "Hydroxybenzomorpholine",
    concern: "low",
    role: "Hair dye coupler",
    explanation: "A hair dye coupler assessed for use at cosmetic concentrations. Hair colour products still need their pack's allergy-test precautions.",
  },
  {
    match: /\bresorcinol\b|aminophenol|phenylenediamine|toluene-2,?5-diamine/i,
    name: "Hair dye precursor",
    concern: "moderate",
    role: "Hair colour",
    effect: "Can cause strong allergic reactions, so a patch test is advised.",
    explanation: "An oxidative hair dye ingredient. Permitted at set limits, but a known cause of scalp and skin allergy.",
  },
  {
    match: /^styrene$/i,
    name: "Styrene",
    concern: "moderate",
    role: "Polymer building block",
    explanation: "Free styrene is a residual building block of plastics and classed as a possible carcinogen, so its presence is worth noting.",
  },
  {
    match: /octisalate|ethylhexyl salicylate/i,
    name: "Ethylhexyl salicylate",
    concern: "low",
    role: "UV filter",
    explanation: "A UV filter permitted in the EU at set limits, with a mild irritation profile.",
  },
  {
    match: /propyl gallate/i,
    name: "Propyl gallate",
    concern: "low",
    role: "Antioxidant",
    explanation: "An antioxidant that stops oils going rancid. An occasional cause of contact allergy.",
  },
  {
    match: /hydrogen peroxide|agents? de blanchiment|oxygen[- ]based bleach|percarbonate/i,
    name: "Oxygen bleach",
    concern: "low",
    role: "Bleaching agent",
    explanation: "Breaks down to water and oxygen. Can irritate skin and eyes at strength, so handle with care.",
  },
  {
    match: /sodium sulfite|sodium bisulfite|metabisulfite/i,
    name: "Sulfite",
    concern: "low",
    role: "Antioxidant or reducing agent",
    explanation: "Used to stabilise formulas and in hair colour. Can irritate sensitive skin.",
  },
  {
    match: /dilauryl thiodipropionate/i,
    name: "Dilauryl thiodipropionate",
    concern: "low",
    role: "Antioxidant",
    explanation: "An antioxidant used to protect oils in the formula. Low concern at cosmetic levels.",
  },
  {
    match: /etidronic|pentasodium pentetate|pentetate|iminodisuccinate|\bglda\b|sequestering|chelat/i,
    name: "Chelating agent",
    concern: "low",
    role: "Binds metals in water",
    explanation: "Stops minerals in water from spoiling the formula. Some older chelators break down slowly in the environment.",
  },
  {
    match: /triphosphate|pyrophosphate|hexametaphosphate|polyphosphate|glycerophosphate|dicalcium phosphate|\bphosphates?\b/i,
    name: "Phosphate salt",
    concern: "low",
    role: "Water softener, tartar control or buffer",
    explanation: "Softens water or controls tartar. Safe on skin, but phosphates can feed algae once rinsed away.",
  },
  {
    match: /zeolit/i,
    name: "Zeolite",
    concern: "none",
    role: "Water softener or abrasive",
    explanation: "A mineral that softens water. Considered low concern.",
  },
  {
    match: /agents? de surface|surfactants?|tensioactif|^sodium lauryl sulphate$|myreth sulfate|coco\s*-\s*sulfate|tea-sulfate|sulfosuccinate|isethionate|hydroxysultaine|sulfolaurate/i,
    name: "Surfactant",
    concern: "low",
    role: "Cleans and foams",
    explanation: "A cleaning agent. Can dry or irritate skin with frequent use, less so when rinsed off quickly.",
  },
  {
    match: /olaflur|stannous|fluoride/i,
    name: "Fluoride source",
    concern: "none",
    role: "Protects teeth",
    explanation: "Helps strengthen enamel and prevent decay. Used at regulated levels in toothpaste.",
  },
  {
    match: /hydroxyapatite/i,
    name: "Hydroxyapatite",
    concern: "none",
    role: "Remineralises enamel",
    explanation: "A mineral that matches the main building block of tooth enamel.",
  },
  {
    match: /denatonium/i,
    name: "Denatonium benzoate",
    concern: "none",
    role: "Bitter agent",
    explanation: "Added to make a product taste unpleasant so it is not swallowed by accident.",
  },
  {
    match: /octenidine|chlorhexidine|o-cymen-5-ol|zinc pyrithione|piroctone/i,
    name: "Antimicrobial",
    concern: "low",
    role: "Kills or limits germs",
    explanation: "An antimicrobial used at regulated levels. Can occasionally irritate sensitive skin.",
  },
  {
    match: /lodopropynyl|iodopropynyl/i,
    name: "Iodopropynyl butylcarbamate",
    concern: "moderate",
    role: "Preservative",
    effect: "Can cause skin allergy in some people.",
    explanation: "A preservative restricted in the EU and not allowed in products for young children.",
  },
  {
    match: /\bcl ?\d{5}\b|\bci ?\d{5}\b|^(?:fd&c |d&c )?(?:red|yellow|blue|green|orange|violet) \d+(?: lake)?$|colou?rants?|color pigments?/i,
    name: "Synthetic colour",
    concern: "low",
    role: "Colour",
    explanation: "A colour used for appearance only. An occasional cause of skin sensitivity.",
  },
  {
    match: /cyclomethicone|cyclopentasiloxane|cyclotetrasiloxane/i,
    name: "Cyclic silicone",
    concern: "moderate",
    role: "Gives a silky, fast-drying feel",
    explanation: "Some cyclic silicones are now restricted in the EU because they persist and build up in the environment.",
  },
  {
    match: /methicone|simethicone|siloxane|silicone/i,
    name: "Silicone",
    concern: "none",
    role: "Smooths and conditions",
    explanation: "A silicone that gives a smooth feel. Low concern for skin.",
  },
  {
    match: /copolymer|crosspolymer|polymer\b|polyacrylamide|polymethyl methacrylate|polyvinyl|polymethacrylate|polynaphthalene/i,
    name: "Synthetic polymer",
    concern: "low",
    role: "Film former or thickener",
    explanation: "A synthetic polymer that thickens or forms a film. Low concern for skin, though many are persistent plastics once washed away.",
  },
  {
    match: /ozokerite|ceresin|paraffin|petrolatum|isoparaffin|isoalkane|mineral oil/i,
    name: "Mineral wax or oil",
    concern: "low",
    role: "Softens and seals",
    explanation: "A refined petroleum-derived wax or oil. Cosmetic grades are purified and low concern.",
  },
  {
    match: /(?:^|\s)(?:sodium|potassium) (?:oliv|palm|palm kernel|coco|sunflowerseed|rapeseed|castor|tallow|shea|soy|linole|myrist|laur|stear|palmit)ate$|(?:olive|palm|palm kernel|coconut|soy|tallow|capryl|capr|stear|laur|myrist|linole|linolen|oleic|ricinole|behen)ic? acid$|^(?:palm|palm kernel|soy|tallow) acid$/i,
    name: "Soap or fatty acid",
    concern: "none",
    role: "Cleanses or conditions",
    explanation: "A fatty acid or the soap made from it. A traditional, low-concern ingredient.",
  },
  {
    match: /\b(?:seed|kernel|nut|fruit|fruit seed|bran|germ|leaf|flower)? ?oil\b|\bbutter\b|\bcera\b|\bwax\b/i,
    name: "Plant oil or wax",
    concern: "none",
    role: "Softens and nourishes skin",
    explanation: "A plant oil or wax. Low concern, though some people are sensitive to particular plant oils.",
  },
  {
    match: /extract|\bjuice\b|\bwater\b|\baqua\b|maris|spring water|ginseng|chondrus|algin|gum\b/i,
    name: "Plant or water-based ingredient",
    concern: "none",
    role: "Soothes, thickens or carries the formula",
    explanation: "A plant extract, gum or water-based ingredient. Low concern for most people.",
  },
  {
    match: /glyceride|glyceryl|glycereth|triglyceride|cocoglycerides|\bstearin\b|sorbitan|polysorbate|ceteth|isoceteth|laureth|steareth|oleth|\bpeg-|poloxam/i,
    name: "Emulsifier",
    concern: "low",
    role: "Blends oil and water",
    explanation: "An emulsifier that holds the formula together. Low concern, though ethoxylated types can carry trace impurities.",
  },
  {
    match: /(?:isopropyl|ethylhexyl|cetyl|isodecyl|neopentyl|propylheptyl|diisopropyl|phenoxyethyl|butyloctanol|c\d+-\d+ (?:alkyl|alcohols?|acid)|alkyl|isostearate|caprylate|sebacate|benzoate|lactate|dibehenate|distearate|neopentanoate|cocoate|ethylhexanoate|heptanoate|hydroxystearate)/i,
    name: "Emollient ester",
    concern: "none",
    role: "Softens skin",
    explanation: "An oily ester that makes the product spread and feel smooth. Low concern.",
  },
  {
    match: /vitamin|tocopher|pyridoxine|cyanocobalamin|cholecalciferol|folic acid|pantothen|panthenyl|niacinamide|thiamine|riboflavin|ascorb|retinyl/i,
    name: "Vitamin",
    concern: "none",
    role: "Nourishes or protects",
    explanation: "A vitamin or vitamin derivative. Low concern at cosmetic levels.",
  },
  {
    match: /amino acids?|protein|collagen|keratin|carnosine|lactoferrin|lactoperoxidase|lysozyme|papain|amyloglucosidase|glucose oxidase|enzyme|colostrum|peptide|ectoin|ceramide|hyaluron|sitosterol|oryzanol|phospholipid|lecithin/i,
    name: "Skin-conditioning actives",
    concern: "none",
    role: "Conditions skin, hair or mouth",
    explanation: "A protein, enzyme or skin-identical ingredient used for conditioning. Low concern.",
  },
  {
    match: /milk|lac\b|lactose|sugar|isomalt|xylitol|anhydroxylitol|xylitylglucoside|oligosaccharide|galactoarabinan|succinoglycan|biosaccharide|cyclodextrin|glucan|starch|cellulose|dextrin|honey|avena|oat/i,
    name: "Sugar, starch or milk-derived ingredient",
    concern: "none",
    role: "Conditions, thickens or sweetens",
    explanation: "A sugar, starch or milk-based ingredient. Low concern.",
  },
  {
    match: /zinc (?:sulfate|lactate|ricinoleate|stearate|neodecanoate|citrate|oxide)|magnesium (?:hydroxide|oxide|carbonate|aspartate|myristate)|calcium (?:lactate|silicate|carbonate)|potassium (?:alum|carbonate|thiocyanate|benzoate)|sodium (?:acetate|formate|glycolate|thiosulfate|citrate)|ammonium sulfate|aluminum stearates?|alum\b/i,
    name: "Mineral salt",
    concern: "none",
    role: "Adjusts, absorbs odour or thickens",
    explanation: "A simple mineral salt used in small amounts. Low concern.",
  },
  {
    match: /perlite|illite|montmorillonite|diatomaceous|pumice|kaolin|bentonite|clay|silica|silicon dioxide|abrasi|hydrolyzed pearl|mica/i,
    name: "Mineral abrasive or clay",
    concern: "none",
    role: "Polishes, absorbs or thickens",
    explanation: "A mineral powder or clay. Low concern in finished products.",
  },
  {
    match: /tromethamine|sodium hydroxyde|hydroxide|citric acid|lactic acid|fumaric acid|phytic acid|acidity regulator|^acid$/i,
    name: "pH adjuster",
    concern: "none",
    role: "Balances acidity",
    explanation: "Adjusts the pH of the product. Harmless at the levels used.",
  },
  {
    match: /terpinolene|terpinene|menthyl acetate|methyl benzoate|rose ketones|phenylpropanol|cyclohexylpentanol|methylisopentenol|natural flavou?rs?|flavou?r|peppermint|menthol/i,
    name: "Fragrance or flavour component",
    concern: "low",
    role: "Scent or flavour",
    explanation: "A scent or flavour component. An occasional cause of irritation in sensitive users.",
  },
  {
    match: /acesulfame|rebaudioside|steviol|saccharin|sucralose/i,
    name: "Sweetener",
    concern: "none",
    role: "Sweetens toothpaste or mouthwash",
    explanation: "A sweetener used so oral care tastes pleasant. Not swallowed in meaningful amounts.",
  },
  {
    match: /methyl diisopropyl propionamide|dimethyl isosorbide|dimethyl ether|nitrogen|butane|propane|isobutane/i,
    name: "Solvent, propellant or cooling agent",
    concern: "none",
    role: "Carries or dispenses the formula",
    explanation: "A carrier, propellant or cooling agent. Low concern in normal use.",
  },
  {
    match: /quaternium|trimonium|dimonium|polyquaternium|behentrimonium|cetrimonium|pg-dimonium/i,
    name: "Conditioning agent",
    concern: "low",
    role: "Detangles and softens hair",
    explanation: "A positively charged conditioning agent. Can irritate eyes and some are slow to break down in water.",
  },
  {
    match: /distyrylbiphenyl|optical brightener|stilbene/i,
    name: "Optical brightener",
    concern: "low",
    role: "Makes fabrics look whiter",
    explanation: "A fluorescent whitener that stays on clothes. Low concern for skin, but slow to break down in water.",
  },
  {
    match: /hydroxypropyl|hydroxyethyl|carbomer|xanthan|gelatin|agar|carrageenan|pectin|thickener/i,
    name: "Thickener",
    concern: "none",
    role: "Thickens the formula",
    explanation: "Gives the product its texture. Low concern.",
  },
  {
    match: /\bsalt\b|sodium chloride|vinegar|wine|beer|carbonated water/i,
    name: "Everyday ingredient",
    concern: "none",
    role: "Adjusts texture or cleans",
    explanation: "A familiar kitchen ingredient. Low concern.",
  },
  {
    match: /\biron\b|\bsodium\b|\bpotassium\b|\bchloride\b|chlorohydrate/i,
    name: "Mineral",
    concern: "none",
    role: "Mineral component",
    explanation: "A simple mineral or salt component. Low concern.",
  },
  {
    match: /preservatives?\b|conservateur/i,
    name: "Undisclosed preservative",
    concern: "moderate",
    role: "Preservative",
    effect: "Some preservatives are common skin allergens, and this one is not named.",
    explanation: "The preservative is not named, so you cannot check it against what you react to.",
  },
  {
    match: /glyc[ée]rine?|glycol\b|glycyrrhiz|glycyrrhetinic|trihydroxystearin|triisostearin|tributyl citrate|triacetin|lauryl laurate|stearyl behenate|butyloctanoic|beheneth|undeceth|coco\s*-?\s*glucoside|glucamide|betain|amphodiacetate|phytosterol|glycosaminoglycan|glycosphingolipid|ferment|lactobacillus|royal jelly|molasses|maltose|dextran|flour|beta carotene|acacia|chamomilla|camosine|lactoglobulin/i,
    name: "Low-concern conditioning ingredient",
    concern: "none",
    role: "Conditions, cleans gently or carries the formula",
    explanation: "A mild, widely used ingredient with no specific concern at cosmetic levels.",
  },
  {
    match: /z[ée]olites?|copper sulfate|calcium sulfate|^zinc$|^aluminum$|^disodium$|erythorbic|^citric$|antioxidant/i,
    name: "Mineral salt or antioxidant",
    concern: "none",
    role: "Adjusts or stabilises the formula",
    explanation: "A simple salt or antioxidant used in small amounts. Low concern.",
  },
  {
    match: /citronella|limon[èe]ne|isoeugenyl|rose ketone|trimethylbenzenepropanol|cinnamic acid|duftstoffe|allerg[èe]nes|^benzyl$|benzylalcohol/i,
    name: "Fragrance component",
    concern: "low",
    role: "Scent",
    explanation: "A scent component. Some are declared EU fragrance allergens and can irritate sensitive skin.",
  },
  {
    match: /terephthalylidene|octadecyl di-t-butyl|trimethoxycaprylylsilane|silsesquioxane|oleamido|hydrofluorocarbon|propellant|disulfonate|hexamethylenediamine/i,
    name: "Functional synthetic",
    concern: "low",
    role: "UV filter, antioxidant, coating or propellant",
    explanation: "A synthetic ingredient permitted at set limits. Low concern for skin, though several are slow to break down.",
  },
];
/** Label fragments that are not ingredients: percentages, headings, addresses, disclaimers. */
const NOISE_TOKEN =
  /^(?:\d+\s*%\s*(?:or more|and over)?|less than \d+\s*%|ingredients?|extract|oil|may contain|\*.*|.*certified organic.*|.*organically grown.*|balsamic additives\*?|\+\/-|\d{4,}.*|.*\bmerci\b.*|.*schwalbach.*|cincinnati.*|g\d{5,}.*|as we are always looking to improve our products|our formulations? (?:change|may change) from time to time|so please always check the product packaging before use|please see back of pack for the latest ingredients list.*)$/i;

/** Splits an INCI list the way it is printed on the pack. */
export function splitCosmeticIngredients(text: string): string[] {
  return text
    .replace(/&(?:gt|lt|amp|quot|#39);/g, " ")
    .replace(/\bingredients?\s*:/i, "")
    .replace(/\([^)]*\)/g, " ")
    .split(/(?<!\d),|,(?!\d)|[;•·|]|\s\/\s|\n/)
    .map((part) => part.replace(/[().*]+$/g, "").trim())
    .filter((part) => part.length > 1 && part.length < 90)
    .filter((part) => !NOISE_TOKEN.test(part))
    .filter((part) => !COSMETIC_LABEL_NOISE.has(part.trim().toLowerCase()))
    .filter((part) => !/open here|abrir aqu|out of reach of children|when brushing/i.test(part));
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Plain-language copy for each declared fragrance allergen. Display only: the
 * entry keeps its group, so the shared capped deduction is unchanged.
 */
const FRAGRANCE_ALLERGEN_COPY: { match: RegExp; role: string; explanation: string }[] = [
  { match: /\bgeraniol\b/i, role: "Sweet rose scent from geranium and rose oils", explanation: "A natural plant compound that gives a floral smell. Gentle for most people, but it is named on the pack because it can cause redness or itching if you are allergic to fragrance." },
  { match: /linalyl acetate/i, role: "Clean herbal scent that pairs with lavender", explanation: "Works alongside linalool to give lavender its calming smell. Can cause mild irritation if your skin reacts to essential oils." },
  { match: /\blinalool\b/i, role: "Fresh floral scent from lavender and bergamot", explanation: "One of the most common natural scent compounds in herbs. Fine for most skin, but it can trigger flare-ups if you have eczema or sensitive skin." },
  { match: /hydroxycitronellal/i, role: "Soft lily-of-the-valley scent", explanation: "A floral scent molecule mostly made for perfumes. It is a known allergy trigger, so anyone with a perfume allergy should check for it." },
  { match: /\bcitronellol\b/i, role: "Crisp grassy-rose scent from geranium and lemongrass", explanation: "A natural part of floral and citrus oils. Fine for everyday use, but listed so anyone with a perfume allergy can spot it." },
  { match: /\blimonene\b/i, role: "Zesty citrus scent from orange and lemon peel", explanation: "The natural oil that gives citrus peel its fresh smell. Common in natural skincare, but it can irritate broken or very reactive skin once it has been exposed to air." },
  { match: /\bcitral\b/i, role: "Sharp lemon scent from lemongrass and verbena", explanation: "A punchy citrus compound with a fresh smell. It is a bit more likely to cause redness than milder citrus oils." },
  { match: /benzyl benzoate|benzyl salicylate|benzyl cinnamate/i, role: "Sweet floral base note from ylang ylang", explanation: "Helps the scent of natural oils hold together and last on the skin. Listed for shoppers with contact allergies." },
  { match: /\bcoumarin\b/i, role: "Warm vanilla and hay scent from tonka bean", explanation: "A sweet plant compound that smells like fresh hay or warm vanilla. Named on the pack because it is a known allergy trigger for some people." },
  { match: /farnesol/i, role: "Delicate green floral scent from rose and chamomile", explanation: "A very mild scent molecule from flowers. Rarely bothers anyone unless you are sensitive to floral oils." },
  { match: /\bpinene\b|caryophyllene/i, role: "Earthy pine and black pepper scent", explanation: "Natural compounds from rosemary, pine and spices that add an earthy smell. They only cause problems for very reactive skin." },
  { match: /isoeugenol|\beugenol\b/i, role: "Warm clove and spice scent", explanation: "The compound that gives cloves and cinnamon their warm kick. It is a stronger skin trigger, so patch-test first if your skin is delicate." },
  { match: /hexyl cinnamal|amyl cinnamal/i, role: "Soft jasmine scent", explanation: "A floral scent molecule common in perfumes and soaps. Usually fine, but a frequent trigger for people with a perfume allergy." },
  { match: /cinnamal\b|cinnamyl alcohol/i, role: "Spicy cinnamon scent", explanation: "Gives a warm cinnamon smell. It is one of the stronger fragrance triggers, so patch-test first if your skin is sensitive." },
  { match: /alpha-isomethyl ionone/i, role: "Powdery violet and iris scent", explanation: "A soft floral scent mostly made for perfumes. Listed so anyone with a fragrance allergy can avoid it." },
  { match: /\bterpineol\b/i, role: "Lilac and pine scent from tea tree and pine oils", explanation: "A gentle natural scent compound. Only bothers skin that already reacts to essential oils." },
  { match: /\banethole\b/i, role: "Sweet aniseed scent from fennel and star anise", explanation: "Gives a liquorice-like smell. Can irritate sensitive skin in strong amounts." },
  { match: /methyl salicylate/i, role: "Minty wintergreen scent", explanation: "The cooling smell in muscle rubs. Can tingle or irritate on broken or sensitive skin." },
];

/** Assesses every printed ingredient, in label order. */
export function assessCosmeticIngredients(text: string): CosmeticIngredientEntry[] {
  const seen = new Set<string>();
  const entries: CosmeticIngredientEntry[] = [];

  for (const raw of splitCosmeticIngredients(text)) {
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const extraGroup = EXTRA_COSMETIC_GROUPS[key.trim()];
    const hit =
      KNOWN.find((entry) => entry.match.test(raw)) ??
      (extraGroup ? KNOWN.find((entry) => entry.name === extraGroup) : undefined);
    if (hit) {
      const scent =
        hit.name === "Declared fragrance allergen"
          ? FRAGRANCE_ALLERGEN_COPY.find((c) => c.match.test(raw))
          : undefined;
      entries.push({
        name: titleCase(raw),
        displayName: titleCase(raw),
        concern: hit.concern,
        known: true,
        group: hit.name,
        role: scent ? scent.role : hit.role,
        effect: scent ? undefined : hit.effect,
        explanation: scent ? scent.explanation : hit.explanation,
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
