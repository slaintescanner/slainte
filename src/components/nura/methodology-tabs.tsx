import { Link } from "@tanstack/react-router";
import { useSession } from "@/hooks/use-session";
import { ArticleFaq, DataTable, Prose } from "@/components/nura/article";

/** Shared closing card on every methodology tab. */
export function MethodologyClosing() {
  const { user } = useSession();
  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-[2rem] border border-border bg-card p-6 text-center shadow-soft sm:p-10">
        <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">See it on something in your cupboard</h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
          Every score is worked out by these rules and nothing else. Brands cannot pay for a better
          score or a place in the swaps. If you think we got one wrong, tell us and we will check it.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={user ? "/scan" : "/auth"} className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">
            {user ? "Scan a product" : "Sign up to scan"}
          </Link>
          <Link to="/contact" className="rounded-full border border-border px-6 py-3 text-sm font-bold text-primary">
            Report a score
          </Link>
        </div>
      </div>
    </section>
  );
}
import { calculateCosmeticScore } from "@/services/score/cosmeticScore";
import {
  calculateSupplementScore,
  SUGAR_LED_CAP,
  SUPPLEMENT_HIGH_CAP,
  SUPPLEMENT_MULTI_HIGH_CAP,
  SUPPLEMENT_MAX_DEDUCTION,
} from "@/services/score/supplementScore";
import { dailyVite, sevenSeas, sonettSoap } from "@/components/nura/methodology-examples";
import rugbyImage from "@/assets/products/rugby-multivitamin.webp.asset.json";
import {
  FullDetail,
  GoodVsBad,
  LabelBreakdown,
  MethodologySummary,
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
const sonettScore = calculateCosmeticScore(sonettSoap);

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
    a: "Yes. EU labels list ingredients from most to least down to 1%, so a flag in the first five places counts in full, places six to ten count at 85%, the middle of the list at 70% and the bottom third at 30%.",
  },
  {
    q: "Why do several fragrance allergens share one capped deduction?",
    a: "A single essential oil can require many scent compounds to be declared individually. They represent one contact-allergy risk, so their combined deduction is capped at 8 points. Every compound remains visible, and high-risk ingredients never hide inside that cap.",
  },
  {
    q: "How can a list of mostly gentle ingredients still score 49?",
    a: "One high-risk ingredient caps the score at 49 however clean the rest of the list is, and two cap it at 24. The cap exists so a good list cannot hide one ingredient you may want to avoid.",
  },
];

export function CosmeticsMethodology() {
  const flagged = softsoapScore
    ? softsoapScore.ingredients.filter((e) => e.known && (e.concern === "high" || e.concern === "moderate"))
    : [];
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

      <MethodologySummary
        points={[
          { label: "Starts at 100.", text: "Every product starts at 100 and loses points for ingredients that raise concerns. What is left is the score." },
          { label: "Ingredients only.", text: "You do not eat these, so there is no nutrition part. We look only at what the label or materials list says is inside." },
          { label: "Worse ingredients take more.", text: "A high-risk ingredient takes away 30 points, a moderate one 12, a low one 4." },
          { label: "No full list, no score.", text: "If the pack does not list its full ingredients, we do not give it a score." },
        ]}
        note="This covers period products, cleaning and laundry, baby wipes, deodorant, toothpaste, sun cream, soap, shampoo and moisturiser."
      />

      {softsoapScore && sonettScore ? (
        <GoodVsBad
          title="Two hand soaps, side by side"
          intro="Both do the same job. One is soap made from plant oils. The other contains BHT and several ingredients that often irritate skin."
          good={{ product: sonettSoap }}
          bad={{ product: { ...softsoap, imageUrl: "https://images.openbeautyfacts.org/images/products/007/418/226/8008/front_en.9.400.jpg" } }}
        />
      ) : null}

      <RiskCostChart costs={{ high: 30, moderate: 12, low: 4, none: 0 }} />
      <PositionWeightChart />
      <RepeatDampingChart example="One perfume can contain many similar ingredients. They are really one issue, so the first takes away its full points, the next two take away about a third as much, and any more after that take away almost nothing. Declared fragrance allergens also share one combined deduction capped at 8 points." />
      <ScoreCapsChart
        caps={[
          { value: 49, label: "one high-risk ingredient, such as BHT or triclosan" },
          { value: 24, label: "two or more high-risk ingredients" },
        ]}
      />

      {softsoapScore ? (
        <>
          <Prose title="A worked example: Softsoap liquid hand soap" tone="surface">
            <p>
              This is the real ingredient list for barcode 0074182268008, run through the same
              scoring the product page uses. These are the ingredients that took the most points
              away, and why:
            </p>
            <ul>
              {flagged.map((entry) => (
                <li key={entry.name}>
                  <strong>
                    {entry.displayName} ({entry.concern === "high" ? "high risk, 30 points" : "moderate, 12 points"}):
                  </strong>{" "}
                  {entry.effect ?? entry.role ?? "flagged in our reference."}
                </li>
              ))}
              <li>
                <strong>Plus {softsoapScore.counts.low} low-risk ingredients</strong>, mostly the
                foaming agent, PEG compounds and preservatives, at 4 points or less each.
              </li>
              <li>
                <strong>Result: {softsoapScore.score}/100, {softsoapScore.band}.</strong> BHT on its
                own means it can't go above 49. The other ingredients take it lower still.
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
        </>
      ) : null}

      <FullDetail>
        <DataTable
          caption="What we look for, by type of product"
          headers={["Product", "What we read", "What we watch for"]}
          rows={[
            ["Pads, tampons and liners", "What they are made from: top layer, core, backing, glue", "Added scent, dyes, chlorine bleaching, lotions on the surface"],
            ["Cleaning and laundry", "Ingredient list", "Strong irritants and scent. The product page talks about gloves and fresh air, not skin care"],
            ["Baby wipes and nappies", "Ingredient or materials list", "Added scent, harsh preservatives such as methylisothiazolinone"],
            ["Deodorant and toothpaste", "Ingredient list", "Triclosan, unnamed perfume, foaming agents that irritate"],
            ["Skin, hair and sun care", "Ingredient list", "Restricted preservatives, ingredients being studied for effects on hormones, common perfume allergens"],
          ]}
          note="Pads and tampons sit against the body for hours, so their materials get their own list. Always Ultra Day pads list 19 materials; with all 19 rated, they score 65 (Good)."
        />
        <Prose title="Where our ratings come from" tone="surface">
          <p>
            Each ingredient is checked against EU cosmetics law (EC 1223/2009), the opinions of the EU
            scientific committee on consumer safety, and the EU ingredient database CosIng.
          </p>
        </Prose>
        <DataTable
          caption="Each risk level in detail"
          headers={["Risk level", "Points taken away", "What lands here", "Examples"]}
          rows={[
            ["High", "30", "Restricted or banned in the EU, being studied for effects on hormones, or releases formaldehyde", "BHT, DMDM hydantoin, methylisothiazolinone, triclosan"],
            ["Moderate", "12", "Unnamed perfume, declared scent allergens, foaming agents and dyes that often irritate", "Parfum, limonene, cocamide MEA, Ext. Violet 2"],
            ["Low", "4", "Sulfates, PEG compounds and mild preservatives", "Sodium laureth sulfate, PEG-7, sodium benzoate"],
            ["No concern", "0", "Water, gentle bases and skin softeners", "Aqua, glycerin, panthenol, shea butter"],
          ]}
          note="Some ingredients are not in our list yet. We show them as 'not rated yet'. They never count as safe, and the score tells you how much of the label we could check."
        />
        <DataTable
          caption="Every rule, in one place"
          headers={["Rule", "What it does", "Why"]}
          rows={[
            ["Top of the list", "Places 1 to 5 count in full, 6 to 10 at 85%, the middle at 70% and the bottom third at 30%", "Ingredients are listed by amount down to 1%, so trace ingredients near the end carry less weight"],
            ["Similar ingredients", "The second and third of the same kind count at 30%, later ones at 10%", "Eleven perfume allergens from one perfume are one perfume problem"],
            ["Fragrance allergens", "All declared scent allergens share one combined deduction capped at 8 points", "Natural essential oils can declare many compounds while presenting one contact-allergy risk"],
            ["Concern types", "Contact sensitizers are explained separately from systemic health hazards", "A fragrance allergy needs different guidance from a hormone or carcinogen concern"],
            ["Floor", "A label can lose at most 85 points", "Keeps the very bottom for products with high-risk ingredients"],
            ["One high-risk ingredient", "Highest possible score 49", "A clean list should not hide one ingredient you may want to avoid"],
            ["Two or more high-risk", "Highest possible score 24", "Several restricted ingredients on one label is a pattern"],
            ["No full list", "Fewer than 4 ingredients, or none we recognise: no score", "A two-word marketing line is not an ingredient list"],
          ]}
        />
      </FullDetail>

      <ArticleFaq items={cosmeticsFaqs} />
      <MethodologyClosing />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Supplements                                                         */
/* ------------------------------------------------------------------ */

const omegaScore = calculateSupplementScore(sevenSeas);
const dailyViteScore = calculateSupplementScore(dailyVite);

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

      <MethodologySummary
        points={[
          { label: "Starts at 100.", text: "Every supplement starts at 100 and loses points for what surrounds the vitamin or oil: the coating, fillers, sweeteners and sugar." },
          { label: "The vitamin itself never loses points.", text: "We score how cleanly it is delivered, not whether it works." },
          { label: "Form matters a little.", text: "Some forms of a nutrient are taken in by your body better than others. A form that less of reaches you takes away 4 points." },
          { label: "Some ingredients put a ceiling on the score.", text: "Sugar first on the list, or a colouring removed from EU food, means it cannot score highly." },
        ]}
        note="The score is not health advice. It does not tell you whether you need a supplement. That is a question for your GP or pharmacist."
      />

      {omegaScore && dailyViteScore ? (
        <GoodVsBad
          title="Two multivitamins, side by side"
          intro="Both are daily multivitamin tablets. One has a few fillers. The other is coated with titanium dioxide and coloured with two colourings that carry a warning in the EU."
          good={{ product: sevenSeas }}
          bad={{ product: { ...dailyVite, imageUrl: rugbyImage.url } }}
        />
      ) : null}

      <RiskCostChart costs={{ high: 30, moderate: 12, low: 4, none: 0 }} />
      <RepeatDampingChart example="Many tablets list two or three similar fillers, such as magnesium stearate and calcium stearate. They are really one issue, so the first takes away its full points, the next two take away about a third as much, and any more take away almost nothing." />
      <ScoreCapsChart
        caps={[
          { value: SUGAR_LED_CAP, label: "sugar or glucose syrup as one of its first two ingredients" },
          { value: SUPPLEMENT_HIGH_CAP, label: "one ingredient restricted in EU food, such as titanium dioxide" },
          { value: SUPPLEMENT_MULTI_HIGH_CAP, label: "two or more of those restricted ingredients" },
        ]}
      />

      {omegaScore ? (
        <>
          <Prose title="A worked example: Seven Seas Omega 3 & Multivitamins Woman" tone="surface">
            <p>
              This is the real ingredient list for barcode 8006540687383, the pack a Sláinte user
              scanned, run through the same scoring the product page uses.
            </p>
            <ul>
              <li><strong>The fish oil capsule:</strong> fish oil, gelatin, glycerol and vitamin E. Nothing taken away.</li>
              {omegaScore.ingredients
                .filter((e) => e.known && e.concern !== "none")
                .map((e) => (
                  <li key={e.name}>
                    <strong>{e.displayName} ({e.concern === "moderate" ? "12 points" : "4 points or less"}):</strong>{" "}
                    {e.effect ?? e.role ?? "flagged in our reference."}
                  </li>
                ))}
              <li><strong>Result: {omegaScore.score}/100, {omegaScore.band}.</strong> Nothing restricted, but a long list of fillers, a little sugar and some weaker nutrient forms add up.</li>
            </ul>
          </Prose>
          <LabelBreakdown
            title="What is in Seven Seas Omega 3 & Multivitamins, and where it ends up"
            counts={omegaScore.counts}
            unrated={omegaScore.unratedCount}
            score={omegaScore.score}
          />
        </>
      ) : null}

      <FullDetail>
        <Prose title="Why supplements are scored differently" tone="card">
          <p>
            Capsules, tablets, softgels and gummies do not have to show a nutrition panel per 100 g,
            and most do not. So we look at the rest of the label: what holds the tablet together,
            what form each nutrient comes in, and what the format adds, such as sugar in a gummy or
            sweetener in a fizzy tablet.
          </p>
          <p>
            Protein bars, shakes and powders that show a full nutrition panel are scored as food,
            because that is how you eat them. Electrolyte hydration mixes are an exception: their
            mineral salts are active ingredients, so they use formulation scoring instead.
          </p>
        </Prose>
        <Prose title="Electrolyte mixes" tone="card">
          <p>
            A labelled hydration powder, stick or tablet must list at least two recognised electrolyte
            mineral groups to take this path. Ordinary mineral waters, soft drinks and protein powders do not.
            Every ingredient must be recognised before an electrolyte score is shown; an incomplete or
            unfamiliar formulation does not get a guessed score. Medical rehydration products and
            carbohydrate-led endurance fuels are not moved onto this path.
            The same supplement rules apply to fillers, mineral forms and colours, but sodium is not
            penalised as food salt and the diet-soft-drink sweetener ceiling does not apply.
          </p>
          <p>
            Maltodextrin filler takes away 16 points. Stevia or monk fruit sweeteners take away 4,
            while the existing 12-point deduction applies to artificial sweeteners. These are transparent
            formulation choices, not evidence that a plant-derived sweetener is safer. Magnesium oxide
            takes away 4 points; glycinate and citrate have no form deduction. Similar ingredients use
            the same repeat weighting shown above.
          </p>
          <p>
            The score does not measure hydration performance, verify mineral doses or recommend a product.
            Electrolytes are not necessary for everyone, and higher mineral doses do not earn extra points.
          </p>
        </Prose>
        <DataTable
          caption="Forms of a nutrient your body takes in better"
          headers={["Nutrient", "Your body takes in more of these", "Less of these reaches you"]}
          rows={[
            ["Magnesium", "Citrate, bisglycinate, malate", "Oxide"],
            ["Zinc", "Gluconate, citrate, picolinate", "Oxide"],
            ["Vitamin E", "d-alpha (natural)", "dl-alpha (made in a lab)"],
            ["Vitamin D", "D3 (cholecalciferol)", "Both D2 and D3 are fine"],
          ]}
          note="The weaker form is not harmful. It just means less of what the label promises reaches you, so it takes away 4 points."
        />
        <DataTable
          caption="Each risk level in detail"
          headers={["Risk level", "Points taken away", "What lands here", "Examples"]}
          rows={[
            ["High", "30", "Removed from EU food, colourings that need a warning on the pack, sources of trans fat", "Titanium dioxide (E171), tartrazine (E102), hydrogenated oil"],
            ["Moderate", "12", "Sweeteners, sugar-based formats, thickeners still being reviewed", "Sucralose, glucose syrup, carrageenan (E407), PEG"],
            ["Low", "4", "Fillers, powders that help tablets run through the machine, weaker nutrient forms", "Magnesium stearate, silicon dioxide, magnesium oxide, dl-alpha tocopherol"],
            ["No concern", "0", "The vitamin or oil itself, plain capsule shells, natural preservatives", "Fish oil, vitamin D3, gelatin, plant cellulose capsules, mixed tocopherols"],
          ]}
          note="Some ingredients are not in our list yet. We show them as 'not rated yet'. They never count as clean, and the score tells you how much of the label we could check."
        />
        <DataTable
          caption="Every rule, in one place"
          headers={["Rule", "What it does", "Why"]}
          rows={[
            ["Similar ingredients", "The second and third of the same kind count at 30%, later ones at 10%", "Three similar fillers on one label come from the same choice at the factory"],
            ["Floor", `A label can lose at most ${SUPPLEMENT_MAX_DEDUCTION} points`, "Keeps the very bottom for restricted ingredients"],
            ["Sugar first", `Highest possible score ${SUGAR_LED_CAP} if sugar or glucose syrup is in the first two places`, "At that point you are mostly buying a sweet"],
            ["One restricted ingredient", `Highest possible score ${SUPPLEMENT_HIGH_CAP}`, "A tidy list should not hide titanium dioxide or a warning colouring"],
            ["Two or more", `Highest possible score ${SUPPLEMENT_MULTI_HIGH_CAP}`, "Several on one label says something about how it was made"],
            ["No full list", "Fewer than 3 ingredients, or fewer than 2 we recognise: no score", "A partly read label is not enough to score"],
          ]}
        />
      </FullDetail>

      <ArticleFaq items={supplementsFaqs} />
      <MethodologyClosing />
    </>
  );
}
