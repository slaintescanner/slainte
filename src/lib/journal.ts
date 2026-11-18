import proteinPerDay from "@/assets/journal/protein-per-day-share.jpg.asset.json";
import proteinCalculator from "@/assets/journal/protein-calculator/protein-calculator-share.jpg.asset.json";
import naturalSweeteners from "@/assets/journal/natural-sweeteners-share.jpg.asset.json";
import labels from "@/assets/journal-labels.jpg";
import ingredients from "@/assets/journal-ingredients.jpg";
import irish from "@/assets/journal-irish.jpg";
import scanners from "@/assets/journal/food-scanner-apps-ireland.jpg";
import basket from "@/assets/journal/irish-basket.jpg";
import upf from "@/assets/journal/ultra-processed-foods-ireland.jpg";
import eNumbers from "@/assets/journal/e-numbers-label-guide.jpg";
import ingredientsList from "@/assets/journal/ingredients-list-hero.jpg";
import proteinBars from "@/assets/journal/protein-bars-hero.jpg";
import sweeteners from "@/assets/journal/sweeteners-hero.jpg";
import emulsifiers from "@/assets/journal/emulsifiers-hero.jpg";
import preservatives from "@/assets/journal/preservatives-hero.jpg";
import highProtein from "@/assets/journal/high-protein-hero.jpg";
import commonAdditives from "@/assets/journal/common-additives-hero.jpg";
import aspartame from "@/assets/journal/aspartame-hero.jpg";
import sucralose from "@/assets/journal/sucralose-hero.jpg";
import acesulfame from "@/assets/journal/acesulfame-hero.jpg";
import msg from "@/assets/journal/msg-hero.jpg";
import nitrite from "@/assets/journal/sodium-nitrite-hero.jpg";
import maltodextrin from "@/assets/journal/maltodextrin-hero.jpg.asset.json";
import seedOils from "@/assets/journal/seed-oils-hero.jpg";
import proteinYoghurt from "@/assets/journal/protein-yoghurt-share.jpg.asset.json";
import breakfastCereal from "@/assets/journal/breakfast-cereal-share.jpg.asset.json";
import sugarGuide from "@/assets/journal/sugar-guide-share.jpg.asset.json";
import granolaMuesli from "@/assets/journal/granola-muesli-share.jpg.asset.json";
import { BATCH, DAILY, publishedOf, batchImage, linkLabel } from "./journal-batch";

export type Link = { label: string; to: string };
export type Source = { label: string; href: string };

export type JournalEntry = {
  /** Hero image shown on the article (and used for sharing / Article schema). */
  image?: string;
  /** Editorial publication schedule and separate review dates (YYYY-MM-DD). */
  published: string;
  updated: string;
  /** Related reading appended near the bottom of the article. */
  related: Link[];
  /** Primary sources for the facts the article already states. */
  sources: Source[];
  /** Page already renders its own Sources and related links. */
  ownFooter?: boolean;
};

const S = {
  fic: { label: "Regulation (EU) No 1169/2011 on food information to consumers (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2011/1169/oj" },
  additivesReg: { label: "Regulation (EC) No 1333/2008 on food additives (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2008/1333/oj" },
  claimsReg: { label: "Regulation (EC) No 1924/2006 on nutrition and health claims (EUR-Lex)", href: "https://eur-lex.europa.eu/eli/reg/2006/1924/oj" },
  ecAdditives: { label: "European Commission food additives database", href: "https://food.ec.europa.eu/food-safety/food-improvement-agents/additives/database_en" },
  efsaAdditives: { label: "EFSA: food additives", href: "https://www.efsa.europa.eu/en/topics/topic/food-additives" },
  efsaSweeteners: { label: "EFSA: sweeteners", href: "https://www.efsa.europa.eu/en/topics/topic/sweeteners" },
  whoAspartame: { label: "WHO: aspartame hazard and risk assessment results (2023)", href: "https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released" },
  fsaiLabelling: { label: "FSAI: food labelling guidance", href: "https://www.fsai.ie/business-advice/labelling" },
  nova: { label: "Monteiro et al. (2019), Ultra-processed foods: what they are and how to identify them, Public Health Nutrition", href: "https://doi.org/10.1017/S1368980018003762" },
  efsaDrv: { label: "EFSA dietary reference values", href: "https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values" },
};

const L = {
  labels: { label: "how to read a food label", to: "/learn/food-labels" },
  list: { label: "reading an ingredients list", to: "/learn/ingredients-list-ireland" },
  eNumbers: { label: "what E numbers are", to: "/learn/e-numbers-ireland" },
  sweeteners: { label: "artificial sweeteners explained", to: "/learn/artificial-sweeteners" },
  preservatives: { label: "preservatives in food", to: "/learn/preservatives" },
  emulsifiers: { label: "emulsifiers in food", to: "/learn/emulsifiers" },
  upf: { label: "spotting ultra-processed foods", to: "/learn/ultra-processed-foods-ireland" },
  bars: { label: "are protein bars healthy?", to: "/learn/protein-bars" },
  highProtein: { label: "what high protein really means", to: "/learn/high-protein" },
  ingredients: { label: "additives and ingredients explained", to: "/learn/ingredients" },
  common: { label: "10 common food additives explained", to: "/learn/common-food-additives-ireland" },
  aspartame: { label: "aspartame (E951) and the evidence", to: "/learn/aspartame-e951" },
  sucralose: { label: "sucralose (E955) and EFSA's 2026 review", to: "/learn/sucralose-e955" },
  msg: { label: "is MSG (E621) bad for you?", to: "/learn/msg-e621" },
  nitrite: { label: "why sodium nitrite (E250) is added to bacon and ham", to: "/learn/sodium-nitrite-e250" },
  maltodextrin: { label: "maltodextrin in food: carbohydrate versus sugars", to: "/learn/maltodextrin" },
  seedOils: { label: "are seed oils bad for you?", to: "/learn/are-seed-oils-bad-for-you" },
  acesulfame: { label: "is sugar-free better? Acesulfame K (E950)", to: "/learn/acesulfame-k-e950" },
  scanners: { label: "food scanner apps in Ireland", to: "/learn/food-scanner-apps-ireland" },
  supermarkets: { label: "Irish supermarkets worth knowing", to: "/learn/irish-supermarkets" },
  faqs: { label: "nutrition questions, answered", to: "/learn/faqs" },
  methodology: { label: "how the Sláinte Score is calculated", to: "/methodology" },
  score: { label: "the Sláinte Score", to: "/slainte-score" },
  scan: { label: "scan a product", to: "/scan" },
  compare: { label: "compare products side by side", to: "/compare" },
  compareBars: { label: "compare protein bars", to: "/compare/protein-bars" },
  food: { label: "browse food categories", to: "/food" },
};

export const JOURNAL: Record<string, JournalEntry> = {
  "/learn/how-much-protein-do-i-need": {"image": `https://tryslainte.com${proteinCalculator.url}`, "published": "2026-11-18", "updated": "2026-11-18", "ownFooter": true, "related": [], "sources": [{"label": "EFSA Journal: Scientific Opinion on Dietary Reference Values for Protein (2012)", "href": "https://doi.org/10.2903/j.efsa.2012.2557"}, {"label": "Morton et al., British Journal of Sports Medicine (2018): Protein supplementation and resistance training, systematic review and meta-analysis", "href": "https://doi.org/10.1136/bjsports-2017-097608"}, {"label": "International Society of Sports Nutrition: Position Stand on Protein and Exercise (2017)", "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/"}, {"label": "HSE Ireland: How to Eat Well", "href": "https://www.hse.ie/living-well/healthy-eating/how-to-eat-well/"}, {"label": "Tesco Ireland: Glenisk Natural Fat Free Protein Yoghurt 500g", "href": "https://www.tesco.ie/shop/en-IE/products/288138287"}, {"label": "Tesco Ireland: Flahavan's Organic Porridge Oats 1kg", "href": "https://www.tesco.ie/shop/en-IE/products/251980520"}, {"label": "Tesco Ireland: Tesco Irish Chicken Breast Fillets 291g", "href": "https://www.tesco.ie/shop/en-IE/products/314095625"}, {"label": "Tesco Ireland: Tesco Chickpeas in Water 400g", "href": "https://www.tesco.ie/shop/en-IE/products/262490576"}, {"label": "Tesco Ireland: Glenisk Luxury High Protein Cottage Cheese 320g", "href": "https://www.tesco.ie/shop/en-IE/products/323931441"}, {"label": "Tesco Ireland: Avonmore Fresh Whole Milk 1 Litre", "href": "https://www.tesco.ie/shop/en-IE/products/250004452"}, {"label": "Tesco Ireland: Good's of Cork Irish Organic Salmon Fillets 220g", "href": "https://www.tesco.ie/shop/en-IE/products/310151986"}]},
  "/learn/how-much-protein-per-day": {"image": `https://tryslainte.com${proteinPerDay.url}`, "published": "2026-10-13", "updated": "2026-10-16", "related": [{"label": "High Protein Doesn't Always Mean Healthy", "to": "/learn/high-protein"}, {"label": "How to Read a Food Label in Ireland", "to": "/learn/food-labels"}, {"label": "How to Read an Ingredients List in Ireland", "to": "/learn/ingredients-list-ireland"}, {"label": "Breakfast Cereal: What Actually Makes One Better Than Another?", "to": "/learn/how-to-choose-breakfast-cereal"}, {"label": "How the Sláinte Score Works", "to": "/methodology?category=food"}], "sources": [{"label": "European Food Safety Authority: Scientific Opinion on Dietary Reference Values for Protein", "href": "https://www.efsa.europa.eu/en/press/news/120209"}, {"label": "EFSA Journal: Dietary Reference Values for Protein", "href": "https://doi.org/10.2903/j.efsa.2012.2557"}, {"label": "International Society of Sports Nutrition: Position Stand on Protein and Exercise", "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/"}, {"label": "HSE Ireland: How to Eat Well", "href": "https://www.hse.ie/living-well/healthy-eating/how-to-eat-well/"}, {"label": "HSE Ireland: Healthy Eating for Older Adults", "href": "https://www.hse.ie/eng/about/who/healthwellbeing/our-priority-programmes/heal/food-pyramid-images/healthy-eating-for-older-adults-booklet.pdf"}, {"label": "European Union: Regulation (EC) No 1924/2006", "href": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32006R1924"}, {"label": "European Union: Regulation (EU) No 1169/2011", "href": "https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng"}, {"label": "Tesco Ireland: Flahavan's Organic Porridge Oats 1kg", "href": "https://www.tesco.ie/shop/en-IE/products/251980520"}, {"label": "Tesco Ireland: Avonmore Fresh Whole Milk 1 Litre", "href": "https://www.tesco.ie/shop/en-IE/products/250004452"}, {"label": "Tesco Ireland: Glenisk Natural Fat Free Protein Yoghurt 500g", "href": "https://www.tesco.ie/shop/en-IE/products/288138287"}, {"label": "Tesco Ireland: Tesco Chickpeas in Water 400g", "href": "https://www.tesco.ie/shop/en-IE/products/262490576"}, {"label": "Tesco Ireland: Glenisk Luxury High Protein Cottage Cheese 320g", "href": "https://www.tesco.ie/shop/en-IE/products/323931441"}]},
  "/learn/honey-vs-sugar-vs-maple-syrup": {"image": `https://tryslainte.com${naturalSweeteners.url}`, "published": "2026-10-12", "updated": "2026-10-15", "related": [{"label": "“No Added Sugar” Does Not Mean “No Sugar”", "to": "/learn/no-added-sugar-meaning"}, {"label": "Is Sugar-Free Really Better for You?", "to": "/learn/is-sugar-free-better-for-you"}, {"label": "How to Read an Ingredients List in Ireland", "to": "/learn/ingredients-list-ireland"}, {"label": "Breakfast Cereal: What Actually Makes One Better Than Another?", "to": "/learn/how-to-choose-breakfast-cereal"}, {"label": "How the Sláinte Score Works", "to": "/methodology?category=food"}], "sources": [{"label": "World Health Organization: Sugars and Dental Caries", "href": "https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries/"}, {"label": "World Health Organization: Sugars Intake for Adults and Children", "href": "https://www.who.int/publications/i/item/9789241549028"}, {"label": "European Food Safety Authority: Added and Free Sugars Should Be as Low as Possible", "href": "https://www.efsa.europa.eu/en/news/added-and-free-sugars-should-be-low-possible"}, {"label": "Food Safety Authority of Ireland: Food Labelling", "href": "https://www.fsai.ie/consumer-advice/food-labelling"}, {"label": "Food Safety Authority of Ireland: Infant Botulism and Honey", "href": "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/microbiological-hazards/infant-botulism-and-honey"}, {"label": "Tesco Ireland: Gem Granulated Sugar 1kg", "href": "https://www.tesco.ie/shop/en-IE/products/260702405"}, {"label": "Tesco Ireland: Tesco Clear Honey 454g", "href": "https://www.tesco.ie/shop/en-IE/products/254850860"}, {"label": "Tesco Ireland: Tesco Finest Grade A Dark Maple Syrup 330g", "href": "https://www.tesco.ie/shop/en-IE/products/313162571"}, {"label": "Tesco Ireland: Biona Organic Squeezy Date Syrup 350g", "href": "https://www.tesco.ie/shop/en-IE/products/317987838"}, {"label": "Tesco Ireland: Clarks Original Maple Syrup 180ml", "href": "https://www.tesco.ie/shop/en-IE/products/265485175"}]},
  "/learn/how-much-sugar-is-too-much": {"image": `https://tryslainte.com${sugarGuide.url}`, "published": "2026-10-11", "updated": "2026-10-13", "related": [{"label": "Breakfast Cereal: What Actually Makes One Better Than Another?", "to": "/learn/how-to-choose-breakfast-cereal"}, {"label": "What Does \"No Added Sugar\" Actually Mean?", "to": "/learn/no-added-sugar-meaning"}, {"label": "How to Read an Ingredients List in Ireland", "to": "/learn/ingredients-list-ireland"}, {"label": "Is Sugar-Free Really Better for You?", "to": "/learn/is-sugar-free-better-for-you"}, {"label": "Plain vs Flavoured Yoghurt: Where Does the Sugar Come From?", "to": "/learn/plain-vs-flavoured-yoghurt"}, {"label": "How to Read a Food Label", "to": "/learn/food-labels"}], "sources": [{"label": "World Health Organization: Healthy Diet", "href": "https://www.who.int/en/news-room/fact-sheets/detail/healthy-diet"}, {"label": "World Health Organization: Sugars Intake for Adults and Children", "href": "https://www.who.int/publications/i/item/9789241549028"}, {"label": "European Union: Regulation (EU) No 1169/2011", "href": "https://eur-lex.europa.eu/eli/reg/2011/1169/oj/eng"}, {"label": "European Union: Regulation (EC) No 1924/2006", "href": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32006R1924"}, {"label": "Food Safety Authority of Ireland: Nutrition and Health Claims", "href": "https://www.fsai.ie/enforcement-and-legislation/legislation/food-legislation/nutrition-and-health-claims"}, {"label": "Tesco Ireland: Coca-Cola Original Taste 330ml", "href": "https://www.tesco.ie/shop/en-IE/products/254855716"}, {"label": "Tesco Ireland: Tesco 100% Pure Orange Juice Smooth 1 Litre", "href": "https://www.tesco.ie/shop/en-IE/products/259151850"}, {"label": "Tesco Ireland: Avonmore Fresh Whole Milk 1 Litre", "href": "https://www.tesco.ie/shop/en-IE/products/250004452"}, {"label": "National Dairy Council Ireland: Does Milk Contain Sugar?", "href": "https://ndc.ie/accordion/does-milk-contain-sugar/"}, {"label": "Avonmore: Fresh Milk — manufacturer nutrition information", "href": "https://avonmore.ie/our-products/fresh-milk/"}]},
  "/learn/granola-vs-muesli": {
    "image": `https://tryslainte.com${granolaMuesli.url}`,
    "published": "2026-10-10",
    "updated": "2026-10-11",
    "related": [
        {
            "label": "Breakfast Cereal: What Actually Makes One Better Than Another?",
            "to": "/learn/how-to-choose-breakfast-cereal"
        },
        {
            "label": "What Does \"No Added Sugar\" Actually Mean?",
            "to": "/learn/no-added-sugar-meaning"
        },
        {
            "label": "How to Read an Ingredients List in Ireland",
            "to": "/learn/ingredients-list-ireland"
        },
        {
            "label": "Seed Oils: Are We Blaming the Wrong Thing?",
            "to": "/learn/are-seed-oils-bad-for-you"
        },
        {
            "label": "Oats vs Corn Flakes: An Irish Label Comparison",
            "to": "/learn/irish-breakfast-cereals-compared"
        },
        {
            "label": "How the Sláinte Score Works",
            "to": "/methodology?category=food"
        }
    ],
    "sources": [
        {
            "label": "Ardkeen: Flahavan’s Hi8 Muesli Original — ingredients and per-100g nutrition (1kg pack)",
            "href": "https://www.ardkeen.com/products/flahavans-hi8-muesli-1kg"
        },
        {
            "label": "SuperValu: Flahavan’s Fruit & Nut Granola 450g — verified per-100g nutrition",
            "href": "https://shop.supervalu.ie/product/flahavans-fruit-&-nut-granola-450-g-id-1408174000"
        },
        {
            "label": "SuperValu: Flahavan’s No Added Sugar Raisin, Cashew & Almond Granola 400g — verified per-100g nutrition",
            "href": "https://shop.supervalu.ie/product/flahavans-no-added-sugar-raisin-cashew-&-almond-granola-400-g-id-1408174001"
        },
        {
            "label": "Tesco Ireland: Flahavan's Hi8 Muesli Original 450g",
            "href": "https://www.tesco.ie/shop/en-IE/products/314951868"
        },
        {
            "label": "Tesco Ireland: Flahavan's Fruit & Nut Granola 450g",
            "href": "https://www.tesco.ie/shop/en-IE/products/285049800"
        },
        {
            "label": "Tesco Ireland: Flahavan's No Added Sugar Granola, Raisin, Cashew & Almond 400g",
            "href": "https://www.tesco.ie/shop/en-IE/products/310693822"
        },
        {
            "label": "European Union: Regulation (EC) No 1924/2006",
            "href": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32006R1924"
        },
        {
            "label": "World Health Organization: Healthy Diet",
            "href": "https://www.who.int/en/news-room/fact-sheets/detail/healthy-diet"
        },
        {
            "label": "HSE Ireland: How to Eat Well",
            "href": "https://www2.hse.ie/living-well/healthy-eating/how-to-eat-well/"
        },
        {
            "label": "Food Safety Authority of Ireland: Food Information to Consumers",
            "href": "https://www.fsai.ie/business-advice/labelling/food-information-to-consumers"
        },
        {
            "label": "Monash University: FODMAP Label Reading",
            "href": "https://monashfodmap.com/blog/update-label-reading/"
        }
    ]
},
  "/learn/how-to-choose-breakfast-cereal": {
    image: `https://tryslainte.com${breakfastCereal.url}`, published: "2026-10-09", updated: "2026-10-10",
    related: [L.labels, L.list, L.highProtein, L.upf, { label: "protein yoghurt", to: "/learn/protein-yoghurt" }, { label: "Irish breakfast cereals compared", to: "/learn/irish-breakfast-cereals-compared" }, { label: "compare cereals", to: "/compare/cereal" }, L.scan],
    sources: [
      { label: "FSAI (2020): Breakfast cereals and yogurts marketed in Ireland — original report and Healthier Choice criteria", href: "https://www.fsai.ie/getmedia/63880a71-0068-4848-adca-394c2d19c5ba/9692_fsai-sci-report-on-breakfast-cereals_fa1_accessible.pdf?ext=.pdf" },
      S.claimsReg,
      { label: "FSAI: Healthy eating guidelines — wholemeal and wholegrain choices", href: "https://www.fsai.ie/getmedia/be0e5ec0-c1ce-40b9-8f66-51bb834bac44/10507_fsai_healthy-eating-guidelines-accessible-fa1.pdf?ext=.pdf" },
      { label: "WHO: Guideline — sugars intake for adults and children", href: "https://www.who.int/publications/i/item/9789241549028" },
      { label: "Flahavan’s: Irish Porridge Oats — manufacturer ingredients and nutrition", href: "https://www.flahavans.co.uk/product/flahavans-irish-porridge-oats/" },
      { label: "Kellogg’s: Corn Flakes — manufacturer nutrition", href: "https://www.kelloggs.co.uk/en_GB/products/kellogg-s-corn-flakes.html" },
      { label: "SuperValu Ireland: Kellogg’s Corn Flakes — nutrition and vitamin reference values", href: "https://shop.supervalu.ie/product/kellogg's-corn-flakes-450-g-id-1914670000" },
    ],
  },
  "/learn/protein-yoghurt": {
    image: `https://tryslainte.com${proteinYoghurt.url}`, published: "2026-10-08", updated: "2026-10-09",
    related: [L.highProtein, { label: "plain vs flavoured yoghurt", to: "/learn/plain-vs-flavoured-yoghurt" }, L.sweeteners, L.labels, L.list, L.bars, L.scan],
    sources: [
      S.claimsReg, S.fic,
      { label: "FSAI: Lactose-free claims", href: "https://www.fsai.ie/business-advice/labelling/lactose-free-claims" },
      { label: "FSAI: Probiotic health claims", href: "https://www.fsai.ie/business-advice/nutrition/probiotic-health-claims" },
      { label: "EFSA: Dietary reference values for protein (2012)", href: "https://www.efsa.europa.eu/en/press/news/120209" },
      { label: "Daniloski et al. (2026): High-Protein Bovine Yogurt — production and structure–function review", href: "https://onlinelibrary.wiley.com/doi/10.1111/1541-4337.13524" },
      { label: "Dhillon et al. (2016): The Effects of Increased Protein Intake on Fullness — meta-analysis and limitations", href: "https://pubmed.ncbi.nlm.nih.gov/26947338/" },
      { label: "Ortinau et al.: 5g, 14g and 24g yoghurt snacks and appetite", href: "https://pubmed.ncbi.nlm.nih.gov/23022602/" },
      { label: "Ortinau et al. (2013): 5g versus 14g yoghurt snacks — hunger, fullness and food intake", href: "https://link.springer.com/article/10.1186/1475-2891-12-71" },
      { label: "Glenisk: Current high-protein yoghurt range", href: "https://glenisk.com/products/high-protein-yogurt/" },
      { label: "Glenisk: Coffee flavours and caffeine per pot", href: "https://glenisk.com/news/new-high-protein-flavours/" },
    ],
  },
  "/learn/are-seed-oils-bad-for-you": {
    image: seedOils, published: "2026-10-07", updated: "2026-10-08",
    related: [L.upf, L.list, L.labels, L.maltodextrin, L.highProtein, L.scan],
    sources: [
      { label: "WHO: Saturated fatty acid and trans-fatty acid intake for adults and children — guideline (2023)", href: "https://www.who.int/publications/i/item/9789240073630" },
      { label: "Johnson & Fritsche (2012): Effect of dietary linoleic acid on markers of inflammation in healthy persons — systematic review of 15 RCTs, Journal of the Academy of Nutrition and Dietetics", href: "https://doi.org/10.1016/j.jand.2012.03.029" },
      { label: "Su et al. (2017): Dietary linoleic acid intake and blood inflammatory markers — systematic review and meta-analysis of 30 RCTs, Prostaglandins, Leukotrienes and Essential Fatty Acids", href: "https://doi.org/10.1016/j.plefa.2017.10.002" },
      { label: "American Heart Association: Omega-6 polyunsaturated fats and cardiovascular disease — science advisory", href: "https://doi.org/10.1161/CIRCULATIONAHA.108.191627" },
      { label: "EFSA: Re-evaluation of hexane as an extraction solvent", href: "https://www.efsa.europa.eu/en/topics/topic/food-ingredients-and-packaging" },
      { label: "Healthy Ireland: The Food Pyramid", href: "https://www.gov.ie/en/publication/70e2e4-the-food-pyramid/" },
      { label: "HSE: Healthy eating — fats and oils", href: "https://www2.hse.ie/healthy-living/healthy-eating/" },
    ],
  },
  "/learn/maltodextrin": {
    image: `https://tryslainte.com${maltodextrin.url}`, published: "2026-10-06", updated: "2026-10-07",
    related: [L.list, L.labels, L.upf, L.highProtein, L.bars, L.eNumbers, L.scan],
    sources: [
      S.fic,
      { label: "Myprotein 100% Maltodextrin Carbs: manufacturer’s ingredients and nutrition label", href: "https://www.myprotein.ie/p/sports-nutrition/100-maltodextrin-carbs/10530114/" },
      { label: "FSAI: Be Food Allergen Aware — wheat-based maltodextrin exemption", href: "https://www.fsai.ie/getmedia/bc377729-4c51-43ae-a633-bb5531c8a85d/fsai-food-allergen-poster_1.pdf" },
      { label: "Commission Implementing Regulation (EU) No 828/2014 on gluten-free claims", href: "https://eur-lex.europa.eu/eli/reg_impl/2014/828/oj" },
      { label: "21 CFR §184.1444 — Maltodextrin (eCFR)", href: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-184/subpart-B/section-184.1444" },
      { label: "Hofman et al. (2016): Nutrition, Health, and Regulatory Aspects of Digestible Maltodextrins", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4940893/" },
      { label: "Almutairi et al. (2022): Validity of food additive maltodextrin as placebo and effects on human gut physiology — systematic review", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9835112/" },
      { label: "Watanabe et al. (2018): Effects of resistant maltodextrin on bowel movements — systematic review and meta-analysis", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5836649/" },
    ],
  },
  "/learn/sodium-nitrite-e250": {
    image: nitrite, published: "2026-10-05", updated: "2026-10-06",
    related: [L.preservatives, L.common, L.eNumbers, L.list, L.labels, L.upf, L.scan],
    sources: [
      { label: "FSAI: Nitrates and nitrites", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/nitrates-and-nitrites" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
      { label: "EFSA: EFSA confirms safe levels for nitrites and nitrates added to food (15 June 2017)", href: "https://www.efsa.europa.eu/en/press/news/170615" },
      { label: "EFSA Journal: Re-evaluation of potassium nitrite (E 249) and sodium nitrite (E 250) as food additives (2017)", href: "https://doi.org/10.2903/j.efsa.2017.4786" },
      { label: "EFSA: Nitrosamines in food raise a health concern (28 March 2023)", href: "https://www.efsa.europa.eu/en/news/nitrosamines-food-raise-health-concern" },
      { label: "EFSA Journal: Risk assessment of N-nitrosamines in food (2023)", href: "https://doi.org/10.2903/j.efsa.2023.7884" },
      { label: "Commission Regulation (EU) 2023/2108 on nitrites and nitrates", href: "https://eur-lex.europa.eu/eli/reg/2023/2108/oj" },
    ],
  },
  "/learn/msg-e621": {
    image: msg, published: "2026-10-04", updated: "2026-10-05",
    related: [L.eNumbers, L.common, L.list, L.labels, L.scan],
    sources: [
      { label: "EFSA: EFSA reviews safety of glutamates added to food (12 July 2017)", href: "https://www.efsa.europa.eu/en/press/news/170712" },
      { label: "EFSA Journal: Re-evaluation of glutamic acid (E620) and glutamates (E621–E625) as food additives (2017)", href: "https://doi.org/10.2903/j.efsa.2017.4910" },
      { label: "EFSA: Calls for data on food additives, including E620–E625", href: "https://www.efsa.europa.eu/en/call-for-data" },
      { label: "FSAI: Additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
      { label: "Obayashi & Nagamura (2016), Does monosodium glutamate really cause headache? A systematic review of human studies, Journal of Headache and Pain", href: "https://doi.org/10.1186/s10194-016-0639-4" },
      { label: "WHO / JECFA: Monosodium L-glutamate", href: "https://apps.who.int/food-additives-contaminants-jecfa-database/" },
    ],
  },
  "/learn/acesulfame-k-e950": {
    image: acesulfame, published: "2026-10-03", updated: "2026-10-04",
    related: [L.sweeteners, L.aspartame, L.sucralose, L.common, L.list, L.scan],
    sources: [
      { label: "EFSA: Sweeteners", href: "https://www.efsa.europa.eu/en/topics/topic/sweeteners" },
      { label: "EFSA: Re-evaluation of salt of aspartame-acesulfame (E 962) as food additive (2026)", href: "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-salt-aspartame-acesulfame-e-962-food-additive" },
      { label: "WHO: Use of non-sugar sweeteners, WHO guideline (2023)", href: "https://www.who.int/publications/i/item/9789240073616" },
      { label: "Regulation (EC) No 1924/2006 on nutrition and health claims", href: "https://eur-lex.europa.eu/eli/reg/2006/1924/oj" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
    ],
  },
  "/learn/sucralose-e955": {
    image: sucralose, published: "2026-10-02", updated: "2026-10-03",
    related: [L.acesulfame, L.sweeteners, L.aspartame, L.eNumbers, L.common, L.list, L.scan],
    sources: [
      { label: "EFSA: Re-evaluation of sucralose (E 955) as a food additive (16 February 2026)", href: "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-sucralose-e-955-food-additive" },
      { label: "EFSA: EFSA finds sucralose safe when used as currently authorised; cannot confirm safety of extending its use (17 February 2026)", href: "https://www.efsa.europa.eu/en/news/efsa-finds-sucralose-safe-when-used-currently-authorised-cannot-confirm-safety-extending-its" },
      { label: "EFSA Journal: Re-evaluation of sucralose (E 955) as a food additive and evaluation of a new application on extension of use in fine bakery wares (2026)", href: "https://doi.org/10.2903/j.efsa.2026.9854" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
      { label: "FSAI: Food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives" },
    ],
  },
  "/learn/aspartame-e951": {
    image: aspartame, published: "2026-10-01", updated: "2026-10-02",
    related: [L.acesulfame, L.sucralose, L.sweeteners, L.eNumbers, L.common, L.list, L.methodology, L.scan],
    sources: [
      { label: "European Food Safety Authority: Aspartame", href: "https://www.efsa.europa.eu/en/topics/topic/aspartame" },
      { label: "EFSA: Re-evaluation of salt of aspartame-acesulfame (E 962) as food additive (2026)", href: "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-salt-aspartame-acesulfame-e-962-food-additive" },
      S.whoAspartame,
      { label: "WHO JECFA database: Aspartame evaluation (2023)", href: "https://apps.who.int/food-additives-contaminants-jecfa-database/Home/Chemical/62" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
      { label: "FSAI: Food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives" },
    ],
  },
  "/learn/common-food-additives-ireland": {
    image: commonAdditives, published: "2026-09-30", updated: "2026-09-30",
    related: [L.nitrite, L.msg, L.sucralose, L.aspartame, L.eNumbers, L.list, L.emulsifiers, L.preservatives, L.sweeteners, L.methodology, L.scan],
    sources: [
      { label: "European Commission: EU rules on food additives", href: "https://food.ec.europa.eu/food-safety/food-improvement-agents/additives/eu-rules_en" },
      S.ecAdditives,
      { label: "FSAI: Food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives" },
      { label: "FSAI: Labelling requirements for food additives", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements" },
      { label: "FSAI: Nitrates and nitrites", href: "https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/nitrates-and-nitrites" },
      { label: "EFSA: Re-evaluation of acesulfame K (E 950) as food additive (2025)", href: "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-acesulfame-k-e-950-food-additive" },
      { label: "EFSA: Re-evaluation of salt of aspartame-acesulfame (E 962) as food additive (2026)", href: "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-salt-aspartame-acesulfame-e-962-food-additive" },
    ],
  },
  "/learn/preservatives": {
    image: preservatives, published: "2026-09-29", updated: "2026-09-29",
    related: [L.nitrite, L.common, L.eNumbers, L.list, L.emulsifiers, L.upf, L.scan],
    sources: [S.additivesReg, S.ecAdditives, S.efsaAdditives, S.fic],
  },
  "/learn/high-protein": {
    image: highProtein, published: "2026-09-28", updated: "2026-10-05",
    related: [L.bars, L.sweeteners, L.list, L.labels, L.compareBars],
    sources: [S.claimsReg, S.fic, S.efsaDrv],
  },
  "/learn/emulsifiers": {
    image: emulsifiers, published: "2026-09-27", updated: "2026-09-28",
    related: [L.common, L.eNumbers, L.preservatives, L.upf, L.list, L.scan],
    sources: [S.additivesReg, S.ecAdditives, S.efsaAdditives],
  },
  "/learn/ingredients-list-ireland": {
    image: ingredientsList, published: "2026-09-26", updated: "2026-09-26",
    related: [L.maltodextrin, L.eNumbers, L.msg, L.sweeteners, L.preservatives, L.emulsifiers, L.scan],
    sources: [S.fic, S.fsaiLabelling, S.additivesReg],
  },
  "/learn/protein-bars": {
    image: proteinBars, published: "2026-09-25", updated: "2026-09-26",
    related: [L.maltodextrin, L.highProtein, L.sweeteners, L.list, L.upf, L.compareBars],
    sources: [S.claimsReg, S.fic, S.efsaSweeteners],
  },
  "/learn/artificial-sweeteners": {
    image: sweeteners, published: "2026-09-24", updated: "2026-10-05",
    related: [L.msg, L.sucralose, L.aspartame, L.common, L.eNumbers, L.bars, L.list, L.preservatives, L.scan],
    sources: [S.efsaSweeteners, S.whoAspartame, S.additivesReg, S.fic],
  },
  "/learn/e-numbers-ireland": {
    image: eNumbers, published: "2026-09-23", updated: "2026-09-23",
    related: [L.nitrite, L.sucralose, L.aspartame, L.common, L.preservatives, L.emulsifiers, L.sweeteners, L.list, L.scan],
    sources: [S.additivesReg, S.ecAdditives, S.efsaAdditives, S.fic],
  },
  "/learn/ultra-processed-foods-ireland": {
    image: upf, published: "2026-09-22", updated: "2026-10-05",
    related: [L.maltodextrin, L.ingredients, L.list, L.bars, L.eNumbers, L.food],
    sources: [
      S.nova,
      S.fic,
      { label: "Hall et al. (2019), Ultra-processed diets cause excess calorie intake, Cell Metabolism", href: "https://pubmed.ncbi.nlm.nih.gov/31105044/" },
      { label: "Lane et al. (2024), Ultra-processed food exposures and health outcomes, BMJ umbrella review", href: "https://www.bmj.com/content/384/bmj-2023-077310" },
    ],
  },
  "/learn/food-scanner-apps-ireland": {
    image: scanners, published: "2026-09-21", updated: "2026-10-05",
    related: [L.methodology, L.labels, L.score, L.list, L.scan],
    sources: [
      { label: "Yuka: how products are scored (official help centre)", href: "https://help.yuka.io/l/en/article/ijzgfvi1jq-how-are-food-products-scored" },
      { label: "Open Food Facts: about the project", href: "https://world.openfoodfacts.org/discover" },
      { label: "Open Food Facts: data and API documentation", href: "https://openfoodfacts.github.io/openfoodfacts-server/api/" },
      { label: "Fooducate: official website", href: "https://www.fooducate.com/" },
      { label: "Sláinte: scoring methodology", href: "https://tryslainte.com/methodology" },
      S.fic,
    ],
  },
  "/learn/irish-supermarkets": {
    image: irish, published: "2026-09-21", updated: "2026-09-21",
    related: [L.labels, L.list, L.scanners, L.compare],
    sources: [],
  },
  "/learn/food-labels": {
    image: labels, published: "2026-08-16", updated: "2026-09-21",
    related: [L.list, L.eNumbers, L.highProtein, L.scanners, L.scan],
    sources: [S.fic, S.fsaiLabelling, S.claimsReg],
  },
  "/learn/ingredients": {
    image: ingredients, published: "2026-08-16", updated: "2026-09-21",
    related: [L.eNumbers, L.list, L.sweeteners, L.upf, L.scan],
    sources: [S.additivesReg, S.ecAdditives, S.efsaAdditives],
  },
  "/learn/faqs": {
    image: basket, published: "2026-08-16", updated: "2026-09-21",
    related: [L.labels, L.highProtein, L.upf, L.list, L.compare],
    sources: [S.fic, S.claimsReg, S.efsaDrv],
  },
  "/learn/nutrition": {
    published: "2026-08-15", updated: "2026-09-15", related: [], sources: [], ownFooter: true,
  },
  "/learn/supplements": {
    published: "2026-08-15", updated: "2026-09-15", related: [], sources: [], ownFooter: true,
  },
};

for (const a of [...BATCH, ...DAILY]) {
  JOURNAL[a.slug] = {
    image: batchImage(a),
    published: publishedOf(a),
    updated: a.updated ?? publishedOf(a),
    related: a.related.map((to) => ({ label: linkLabel(to), to })),
    sources: a.sources,
  };
}

const plainYoghurtEntry = JOURNAL["/learn/plain-vs-flavoured-yoghurt"];
if (plainYoghurtEntry) {
  plainYoghurtEntry.related.unshift({ label: "protein yoghurt: is it actually better?", to: "/learn/protein-yoghurt" });
}

const cerealEntry = JOURNAL["/learn/irish-breakfast-cereals-compared"];
if (cerealEntry) {
  cerealEntry.related.unshift({ label: "how to choose breakfast cereal", to: "/learn/how-to-choose-breakfast-cereal" });
}

for (const relatedPath of ["/learn/how-to-choose-breakfast-cereal", "/learn/is-sugar-free-better-for-you", "/learn/no-added-sugar-meaning"]) {
  const entry = JOURNAL[relatedPath];
  if (entry) entry.related.unshift({ label: "How much sugar is too much? Total sugars versus free sugars", to: "/learn/how-much-sugar-is-too-much" });
}

export function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
