import { Link } from "@tanstack/react-router";
import { ArticleFaq, DataTable, ProductExample, Prose } from "@/components/nura/article";
import { Block } from "@/components/nura/page-shell";
import { calculateCosmeticScore } from "@/services/score/cosmeticScore";
import {
  calculateSupplementScore,
  SUGAR_LED_CAP,
  SUPPLEMENT_HIGH_CAP,
  SUPPLEMENT_MULTI_HIGH_CAP,
  SUPPLEMENT_MAX_DEDUCTION,
} from "@/services/score/supplementScore";
import {
  LabelBreakdown,
  PositionWeightChart,
  RepeatDampingChart,
  RiskCostChart,
  ScoreCapsChart,
} from "@/components/nura/methodology-visuals";
import type { Product } from "@/services/products/types";
import cosmeticsHero from "@/assets/methodology/cosmetics-hero.jpg";
import supplementsHero from "@/assets/methodology/supplements-hero.jpg";

export type MethodologyCategory = "food" | "cosmetics" | "supplements";

const TABS: { id: MethodologyCategory; label: string }[] = [
  { id: "food", label: "Food & drink" },
  { id: "cosmetics", label: "Personal care & household" },
  { id: "supplements", label: "Supplements" },
];

export function MethodologyTabs({ active }: { active: MethodologyCategory }) {
  return (
    <nav aria-label="Methodology by product type" className="mx-auto max-w-4xl px-4 pb-8">
      <div className="mx-auto flex w-full flex-col gap-1 rounded-3xl border border-border bg-card p-1.5 sm:w-fit sm:flex-row sm:rounded-full">
        {TABS.map((tab) => {
          const on = tab.id === active;
          return (
            <Link
              key={tab.id}
              to="/methodology"
              search={{ category: tab.id }}
              replace
              resetScroll={false}
              aria-current={on ? "page" : undefined}
              className={`rounded-full px-5 py-2.5 text-center text-sm font-bold transition-colors ${
                on
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-primary"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Cosmetics                                                           */
/* ------------------------------------------------------------------ */

/** Real label from the beauty database, barcode 0074182268008. */
const softsoap: Product = {
  id: "methodology-softsoap",
  barcode: "0074182268008",
  name: "Liquid Hand Soap Pump",
  brand: "Softsoap",
  category: "hand soap",
  ingredientsText:
    "Aqua/Water, Sodium C12-13 Pareth Sulfate, Cocamidopropyl Betaine, Sodium Chloride, Propylene Glycol, Fragrance, Cocamide MEA, Sodium Salicylate, Sodium Benzoate, Citric Acid, Sodium Sulfate, Tetrasodium EDTA, BHT, Polyquaternium-7, PEG-18 Glyceryl Oleate/Cocoate, PEG-7 Glyceryl Cocoate, Poloxamer 124, Ext. Violet 2",
  additives: [],
  nutriments: {},
  organic: false,
  source: "open_beauty_facts",
};
const softsoapScore = calculateCosmeticScore(softsoap);

export const cosmeticsFaqs = [
  {
    q: "Why is there no nutrition part for a shampoo?",
    a: "You do not eat it, so calories, sugar and salt tell you nothing. A shampoo, pad or detergent is scored only on what its ingredient or materials list says it contains.",
  },
  {
    q: "If an ingredient is legal in the EU, why does it lose points?",
    a: "EU law sets the line for what may be sold. Sláinte flags ingredients where the SCCS or dermatology research has raised a question about allergy, irritation or hormone activity, so you can decide for yourself. Legal and unflagged are not the same thing.",
  },
  {
    q: "Why do natural essential oils sometimes count against a product?",
    a: "Lavender, citrus and tea tree oils contain limonene, linalool and similar compounds that are among the most common causes of fragrance allergy. Where the oil came from does not change how skin reacts to it.",
  },
  {
    q: "Does the order of the ingredients matter?",
    a: "Yes. EU labels list ingredients from most to least down to 1%, so a flag in the first five places counts in full, places six to ten count at 85% and anything later at 70%.",
  },
  {
    q: "How can a list of mostly gentle ingredients still score 49?",
    a: "One high-risk ingredient caps the score at 49 however clean the rest of the list is, and two cap it at 24. The cap exists so a good list cannot hide one ingredient you may want to avoid.",
  },
];

export function CosmeticsMethodology() {
  return (
    <>
      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={cosmeticsHero}
          alt="Illustration of a soap pump, shampoo and cream jar with a magnifying glass over a list of coloured dots"
          width={1536}
          height={864}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

      <Prose title="What this covers" tone="card">
        <p>
          This tab is for everything you use on your body or around the house rather than eat:
          sanitary pads, tampons and liners, baby wipes, deodorant, toothpaste, sun cream, soap,
          shampoo and moisturiser, plus washing-up liquid, laundry detergent and surface sprays.
          Some of these touch the most sensitive skin you have every day for years, so they get the
          same careful reading as anything on a supermarket shelf.
        </p>
      </Prose>

      <DataTable
        caption="What we look at, by type of product"
        headers={["Product", "What we read", "What we watch for"]}
        rows={[
          ["Pads, tampons and liners", "The declared materials: cover, core, backing, adhesive", "Fragrance and odour treatments, dyes, chlorine bleaching, lotions on the top sheet"],
          ["Baby wipes and nappies", "Ingredient or materials list", "Fragrance, harsh preservatives such as methylisothiazolinone"],
          ["Deodorant and toothpaste", "Ingredient list", "Triclosan, undisclosed fragrance, irritating foaming agents"],
          ["Skin, hair and sun care", "Ingredient list", "Restricted preservatives, suspected hormone activity, fragrance allergens"],
          ["Cleaning and laundry", "Ingredient list", "Strong irritants and fragrance; the page talks about gloves and ventilation, not skin care"],
        ]}
        note="If a pack only lists a couple of words instead of its full materials or ingredients, it stays unscored."
      />

      <Prose title="How a product is scored" tone="surface">
        <p>
          None of these have a nutrition panel, so Sláinte scores them on their ingredient or
          materials list alone. Every product starts at 100. Each ingredient is looked up in our
          reference, built from the EU Cosmetics Regulation (EC 1223/2009), opinions of the EU
          Scientific Committee on Consumer Safety and the CosIng database, and points come off for
          anything flagged.
        </p>
        <p>
          The same four bands apply as for food: Excellent 75 to 100, Good 50 to 74, Poor 25 to 49,
          Bad 0 to 24.
        </p>
      </Prose>

      <DataTable
        caption="What each risk level costs"
        headers={["Risk level", "Points off", "What lands here", "Examples"]}
        rows={[
          ["High", "30", "Restricted or banned in the EU, suspected hormone activity, formaldehyde releasers", "BHT, DMDM hydantoin, methylisothiazolinone, triclosan"],
          ["Moderate", "12", "Undisclosed fragrance, foaming agents and dyes that commonly irritate", "Parfum, cocamide MEA, Ext. Violet 2"],
          ["Low", "4", "Sulfates, PEG compounds, mild preservatives, fragrance allergens", "Sodium laureth sulfate, PEG-7, sodium benzoate, limonene"],
          ["No concern", "0", "Water, gentle carriers and skin conditioners", "Aqua, glycerin, panthenol, shea butter"],
        ]}
        note="Ingredients we have not rated yet are shown as unrated. They do not count as safe, and they lower the confidence shown with the score."
      />

      <RiskCostChart costs={{ high: 30, moderate: 12, low: 4, none: 0 }} />
      <PositionWeightChart />
      <RepeatDampingChart example="One perfume can contain many similar ingredients. They are really one issue, so the first takes away its full points, the next two take away about a third as much, and any more after that take away almost nothing." />
      <ScoreCapsChart
        caps={[
          { value: 49, label: "one high-risk ingredient, such as BHT or triclosan" },
          { value: 24, label: "two or more high-risk ingredients" },
        ]}
      />

      <DataTable
        caption="The rules that adjust the maths"
        headers={["Rule", "What it does", "Why"]}
        rows={[
          ["Label position", "Places 1 to 5 count in full, 6 to 10 at 85%, 11 onwards at 70%", "Ingredients are listed by amount, so the top of the list is most of the bottle"],
          ["Repeated findings", "The second and third of the same kind count at 30%, later ones at 10%", "Eleven fragrance allergens from one perfume are one fragrance problem"],
          ["Deduction limit", "No label loses more than 85 points from deductions", "Keeps the bottom of the scale for products with high-risk ingredients"],
          ["One high-risk ingredient", "Score held at 49 or below", "A clean list should not hide one ingredient you may want to avoid"],
          ["Two or more high-risk", "Score held at 24 or below", "Several restricted ingredients on one label is a pattern"],
          ["Too little to go on", "Fewer than 4 entries, or none we recognise, stays unscored", "A two-word marketing line is not an ingredient list"],
        ]}
      />

      {softsoapScore ? (
        <>
          <Prose title="A worked example: Softsoap liquid hand soap" tone="surface">
            <p>
              This is the real ingredient list for barcode 0074182268008, run through the same
              function the product page uses.
            </p>
            <ul>
              <li>
                <strong>High risk:</strong> {softsoapScore.counts.high} (BHT, a synthetic
                antioxidant under review for hormone activity).
              </li>
              <li>
                <strong>Moderate:</strong> {softsoapScore.counts.moderate}:{" "}
                {softsoapScore.ingredients
                  .filter((entry) => entry.known && entry.concern === "moderate")
                  .map((entry) => entry.displayName)
                  .join(", ")}
                .
              </li>
              <li>
                <strong>Low:</strong> {softsoapScore.counts.low}, mostly the sulfate, PEG compounds
                and preservatives.
              </li>
              <li>
                <strong>Result:</strong> {softsoapScore.score}/100, {softsoapScore.band}. BHT on its
                own would hold it at 49. The other deductions take it lower than that.
              </li>
            </ul>
          </Prose>
          <LabelBreakdown
            title="What is in Softsoap hand soap, and where it ends up"
            counts={softsoapScore.counts}
            unrated={softsoapScore.unratedCount}
            score={softsoapScore.score}
            cap={softsoapScore.counts.high >= 2 ? 24 : softsoapScore.counts.high === 1 ? 49 : undefined}
          />
          <ProductExample
            image={{ url: "https://images.openbeautyfacts.org/images/products/007/418/226/8008/front_en.9.400.jpg" }}
            alt="Softsoap liquid hand soap pump"
            brand="Softsoap"
            name="Liquid Hand Soap Pump"
            score={softsoapScore.score}
            facts={softsoapScore.reasons}
            note="Generated from the live scoring code, so this example changes if the method does."
          />
        </>
      ) : null}

      <Block tone="card" title="Period products in more detail">
        <p>
          Pads, tampons and liners sit against the body for hours at a time, so we keep a separate
          reference for what they are made from: cotton, fluff pulp, plastic top sheets, adhesives,
          dyes and odour treatments. Always Ultra Day pads, for example, declare 19 materials. With
          all 19 rated, they score 65 (Good).
        </p>
        <p>
          Washing-up liquid, laundry detergent and surface sprays use the same engine. Because you
          do not leave them on your skin, their product page talks about gloves and ventilation
          rather than skin care.
        </p>
      </Block>

      <ArticleFaq items={cosmeticsFaqs} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Supplements                                                         */
/* ------------------------------------------------------------------ */

/** Real label from Open Food Facts, barcode 0196633965301. */
const kirklandOmega: Product = {
  id: "methodology-kirkland-omega",
  barcode: "0196633965301",
  name: "Omega 3",
  brand: "Kirkland",
  category: "Dietary supplements",
  ingredientsText:
    "100% Wild Fish Oil Blend (anchovy, sardine, herring, and/or mackerel), Omega-3 Fatty Acids, Eicosapentaenoic Acid (EPA), Docosahexaenoic Acid (DHA), Softgel capsule (gelatin [bovine], glycerin [palm and palm kernel oils (RSPO certified)], purified water, pectin, sorbitol), tocopherols.",
  additives: [],
  nutriments: {},
  organic: false,
  source: "open_food_facts",
};
const omegaScore = calculateSupplementScore(kirklandOmega);

export const supplementsFaqs = [
  {
    q: "Why not score supplements on nutrition like food?",
    a: "EU supplement law (Directive 2002/46/EC) does not require a per 100 g nutrition panel, and a fish oil capsule eaten two at a time would make no sense on one anyway. What you can compare between brands is what the capsule or tablet is made of.",
  },
  {
    q: "Does the score say whether I need the supplement?",
    a: "No. Whether you need vitamin D or iron depends on you, and that is a question for your GP or pharmacist. Sláinte scores how cleanly the product delivers what it says it contains.",
  },
  {
    q: "Why does titanium dioxide matter so much?",
    a: "EFSA concluded in 2021 that it could no longer rule out harm to DNA from E171, and the EU removed it from food in 2022. Some supplements still use it to whiten the coating. It adds nothing for you, so one is enough to hold the score at 49.",
  },
  {
    q: "Are gummies worse than tablets?",
    a: `Not always, but when sugar or glucose syrup is in the first two places the product is mostly a sweet, so it is held at ${SUGAR_LED_CAP} or below. A sugar-free gummy with a clean list can score well.`,
  },
  {
    q: "What about strength and dose?",
    a: "Dose is printed per serving and varies a lot between brands. Sláinte shows what the label declares but does not reward a higher dose, because more is not automatically better and some vitamins have upper safe limits.",
  },
];

export function SupplementsMethodology() {
  return (
    <>
      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={supplementsHero}
          alt="Illustration of fish oil softgels, tablets and gummy vitamins spilling from an amber bottle, with one tablet cut open"
          width={1536}
          height={864}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

      <Prose title="How a supplement is scored" tone="card">
        <p>
          Capsules, tablets, softgels and gummies do not have to carry a per 100 g nutrition panel,
          and most do not. So Sláinte looks at the rest of the label: what holds the tablet
          together, what form each nutrient is in, and what the format adds, such as sugar in a
          gummy or sweetener in a fizzy tablet.
        </p>
        <p>
          Every product starts at 100 and loses points for each flagged ingredient. The active
          nutrient itself never costs points. Protein bars, shakes and powders that declare a full
          nutrition panel are scored as food instead, because that is how you eat them.
        </p>
      </Prose>

      <DataTable
        caption="What each risk level costs"
        headers={["Risk level", "Points off", "What lands here", "Examples"]}
        rows={[
          ["High", "30", "Removed from EU food, colours that need a warning, trans fat sources", "Titanium dioxide (E171), tartrazine (E102), hydrogenated oil"],
          ["Moderate", "12", "Sweeteners, sugar-led formats, thickeners still under review", "Sucralose, glucose syrup, carrageenan (E407), PEG"],
          ["Low", "4", "Fillers and flow agents, forms the body absorbs less well", "Magnesium stearate, silicon dioxide, magnesium oxide, dl-alpha tocopherol"],
          ["No concern", "0", "The active nutrient, plain capsule shells, natural antioxidants", "Fish oil, vitamin D3, gelatin, HPMC, mixed tocopherols"],
        ]}
        note="Unrated ingredients are shown as unrated and lower the confidence. They are never counted as clean."
      />

      <RiskCostChart costs={{ high: 30, moderate: 12, low: 4, none: 0 }} />
      <RepeatDampingChart example="Many tablets list two or three similar fillers, such as magnesium stearate and calcium stearate. They are really one issue, so the first takes away its full points, the next two take away about a third as much, and any more take away almost nothing." />
      <ScoreCapsChart
        caps={[
          { value: SUGAR_LED_CAP, label: "sugar or glucose syrup as one of its first two ingredients" },
          { value: SUPPLEMENT_HIGH_CAP, label: "one ingredient restricted in EU food, such as titanium dioxide" },
          { value: SUPPLEMENT_MULTI_HIGH_CAP, label: "two or more of those restricted ingredients" },
        ]}
      />

      <DataTable
        caption="The rules that adjust the maths"
        headers={["Rule", "What it does", "Why"]}
        rows={[
          ["Repeated findings", "The second and third of the same kind count at 30%, later ones at 10%", "Three stearates on one label come from the same manufacturing decision"],
          ["Deduction limit", `No label loses more than ${SUPPLEMENT_MAX_DEDUCTION} points from deductions`, "Keeps the bottom of the scale for restricted ingredients"],
          ["Sugar first", `Sugar or glucose syrup in the first two places holds the score at ${SUGAR_LED_CAP}`, "At that point you are mostly buying a sweet"],
          ["One restricted ingredient", `Score held at ${SUPPLEMENT_HIGH_CAP} or below`, "A tidy list should not hide titanium dioxide or a warning colour"],
          ["Two or more", `Score held at ${SUPPLEMENT_MULTI_HIGH_CAP} or below`, "Finding several on one label says something about how the product was made"],
          ["Too little to go on", "Fewer than 3 entries, or fewer than 2 we recognise, stays unscored", "A partly read label is not enough to score"],
        ]}
      />

      <DataTable
        caption="Nutrient forms we look for"
        headers={["Nutrient", "Better absorbed", "Less well absorbed"]}
        rows={[
          ["Magnesium", "Citrate, bisglycinate, malate", "Oxide"],
          ["Zinc", "Gluconate, citrate, picolinate", "Oxide"],
          ["Vitamin E", "d-alpha (natural) tocopherol", "dl-alpha (synthetic) tocopherol"],
          ["Vitamin D", "D3 (cholecalciferol)", "Both D2 and D3 are accepted"],
        ]}
        note="A less absorbed form costs 4 points. It is not harmful; less of what the label says simply reaches you."
      />

      {omegaScore ? (
        <>
          <Prose title="A worked example: Kirkland Omega 3" tone="surface">
            <p>
              This is the real ingredient list for barcode 0196633965301, run through the same
              function the product page uses.
            </p>
            <ul>
              <li>
                <strong>Active:</strong> wild fish oil supplying EPA and DHA, no points off.
              </li>
              <li>
                <strong>Shell:</strong> gelatin, glycerin, water and pectin, no points off. Sorbitol
                softens the shell and costs 4.
              </li>
              <li>
                <strong>Antioxidant:</strong> tocopherols keep the oil from going rancid, no points
                off.
              </li>
              <li>
                <strong>Result:</strong> {omegaScore.score}/100, {omegaScore.band}.
              </li>
            </ul>
          </Prose>
          <LabelBreakdown
            title="What is in Kirkland Omega 3, and where it ends up"
            counts={omegaScore.counts}
            unrated={omegaScore.unratedCount}
            score={omegaScore.score}
          />
          <ProductExample
            image={{ url: "https://images.openfoodfacts.org/images/products/019/663/396/5301/front_en.31.400.jpg" }}
            alt="Kirkland Omega 3 bottle"
            brand="Kirkland"
            name="Omega 3"
            score={omegaScore.score}
            facts={omegaScore.reasons}
            note="Generated from the live scoring code, so this example changes if the method does."
          />
        </>
      ) : null}

      <ArticleFaq items={supplementsFaqs} />
    </>
  );
}
