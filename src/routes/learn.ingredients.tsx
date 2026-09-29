import { createFileRoute } from "@tanstack/react-router";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import {
  ArticleFaq,
  ArticleImage,
  DataTable,
  ProductExample,
  Prose,
  Takeaways,
} from "@/components/nura/article";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import journalIngredients from "@/assets/journal-ingredients.jpg";
import additiveClasses from "@/assets/journal/additive-classes.jpg";
import inciList from "@/assets/journal/inci-list.jpg";
import nutellaImage from "@/assets/nutella.jpg.asset.json";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import doveImage from "@/assets/dove-body-wash.jpg.asset.json";
import cleanClearImage from "@/assets/clean-clear-scrub.jpg.asset.json";
import peanutImage from "@/assets/whole-earth-peanut-butter.jpg.asset.json";

const title = "Ingredients Explained: Additives, E Numbers and INCI Names | Sláinte";
const description =
  "A long-form guide to food and cosmetic ingredients: how E numbers are grouped, what emulsifiers, preservatives, sweeteners and antioxidants actually do, how INCI lists work on cosmetics, and how Sláinte assesses each one without fear-based scoring.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Ingredient Guide", to: "/learn/ingredients" },
];
const faqs = [
  {
    q: "Does an E number mean an ingredient is dangerous?",
    a: "No. The E number means the additive has been assessed and approved for specified uses in the EU. Some additives have tighter restrictions than others, so the useful questions are what it does, how it is regulated and how much the product may contain.",
  },
  {
    q: "Are natural ingredients always safer than synthetic ones?",
    a: "No. Origin does not establish safety. Plant extracts can irritate or sensitise, while many synthetic ingredients are stable and well studied. The evidence, permitted concentration and way the product is used matter more than whether a label says natural.",
  },
  {
    q: "Why can cosmetics list parfum without revealing the full recipe?",
    a: "EU cosmetic rules allow a fragrance composition to appear as parfum or aroma. An expanded list of 81 fragrance allergens must be named individually above the relevant threshold, but the full fragrance formula is still not disclosed.",
  },
  {
    q: "What does may contain traces mean on food?",
    a: "It is precautionary allergen information about possible unintended cross-contact during production. It is different from an allergen deliberately used as an ingredient, which must be emphasised in the ingredient list.",
  },
  {
    q: "Are cosmetic ingredients always listed from largest to smallest?",
    a: "Only ingredients above 1% must follow descending weight order. Ingredients at 1% or below may appear in any order after those, and colourants may be listed separately at the end.",
  },
];

export const Route = createFileRoute("/learn/ingredients")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/ingredients", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({
        headline: "Ingredients Explained: Additives, E Numbers and INCI Names",
        description,
        path: "/learn/ingredients", reviewed: "2026-09-21",
      }),
      faqJsonLd(faqs),
    ],
  }),
  component: IngredientGuidePage,
});

function IngredientGuidePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="Ingredients Explained"
        lead="What the technical names on the back of the pack are actually doing."
        intro={
          <>
            <p>
              An ingredient list is a functional document. Every entry is there to do a job:
              hold an emulsion together, stop a fat going rancid, keep a cream free of bacteria,
              carry a flavour, thicken a sauce. Almost nothing is on a label by accident.
            </p>
            <p>
              This guide explains how the two ingredient systems you meet every day work: E
              numbers on food, INCI names on cosmetics, and what the main families of additives do,
              and how Sláinte decides whether an ingredient counts against a product.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={journalIngredients}
        alt="Illustration of laboratory flasks and droppers beside a food jar"
        eager
      />

      <Prose title="An E number is an approval, not a warning">
        <p>
          The E in an E number simply means the additive is approved for use in the European
          Union. Approval follows a safety assessment by the European Food Safety Authority,
          which sets an acceptable daily intake where one is needed and defines the foods the
          additive may be used in and the maximum amount permitted. The full list is published
          in Regulation (EC) No 1333/2008 and its annexes.
        </p>
        <p>
          The numbering is not random either. Additives are grouped by function, which means the
          first digit tells you roughly what an unfamiliar number is doing before you look it up.
        </p>
      </Prose>

      <DataTable
        caption="How E numbers are grouped"
        headers={["Range", "Family", "Job on the label"]}
        rows={[
          ["E100–E199", "Colours", "Restore or add colour lost in processing"],
          ["E200–E299", "Preservatives", "Prevent mould, yeast and bacterial spoilage"],
          ["E300–E399", "Antioxidants and acidity regulators", "Stop fats oxidising; control pH and tartness"],
          ["E400–E499", "Thickeners, stabilisers, emulsifiers", "Control texture and stop separation"],
          ["E500–E599", "Anti-caking agents and raising agents", "Keep powders loose; make baked goods rise"],
          ["E600–E699", "Flavour enhancers", "Increase savoury intensity, such as glutamates"],
          ["E900–E999", "Glazing agents and sweeteners", "Coatings, foaming control, intense sweeteners"],
          ["E1000–E1599", "Modified starches and additional additives", "Texture, stability, carriers for flavours"],
        ]}
      />

      <ArticleImage
        src={additiveClasses}
        alt="Illustration of additive families grouped as jars: colours, preservatives, antioxidants, emulsifiers, sweeteners and thickeners"
        caption="Additive families are defined by the job they do, not by how natural the name sounds."
      />

      <Prose title="The families you meet most often" tone="surface">
        <h3>Emulsifiers</h3>
        <p>
          Fat and water separate. Emulsifiers keep them mixed. Lecithins (E322) are the most
          common example and are usually derived from soya or sunflower, which is why they carry
          an allergen emphasis on many labels. Mono- and diglycerides of fatty acids (E471) do
          the same job in baked goods and spreads. Emulsifiers are not a nutritional problem in
          themselves; they are a signal that the product is an engineered mixture rather than a
          simple food.
        </p>
        <h3>Preservatives</h3>
        <p>
          Sorbates (E200–E203), benzoates (E210–E213) and sulphites (E220–E228) suppress
          microbial growth. Sulphites matter for a specific reason: above 10 mg/kg they must be
          declared as an allergen because they trigger reactions in some people with asthma.
          Nitrites (E249–E250) in cured meat have their own literature, and processed meat is
          treated differently from other categories for that reason.
        </p>
        <h3>Antioxidants</h3>
        <p>
          Fats go rancid on contact with air. Ascorbic acid (E300) and tocopherols (E306–E309)
          slow that down and are simply vitamin C and vitamin E doing chemistry. Rosemary extract
          (E392) does the same job from a plant. Synthetic phenolics such as BHA (E320) and BHT
          (E321) are more restricted, and BHT in particular is where cosmetics and food overlap.
        </p>
        <h3>Sweeteners</h3>
        <p>
          Intense sweeteners such as sucralose (E955), acesulfame K (E950), aspartame (E951) and
          steviol glycosides (E960) provide sweetness at a fraction of the weight of sugar. They
          are approved with an acceptable daily intake, and swapping sugar for them changes the
          sugar figure on the label without changing the fact that the product is a sweet one.
        </p>
        <h3>Flavour enhancers and flavourings</h3>
        <p>
          "Flavouring" and "natural flavouring" are legally defined but deliberately unspecific:
          the composition is not published. This is the one place where an ingredient list stops
          being informative, and no scoring system can see through it.
        </p>
      </Prose>

      <ProductExample
        image={taytoImage}
        alt="Tayto Cheese & Onion crisps bag"
        brand="Tayto"
        name="Cheese & Onion Flavour Potato Crisps"
        facts={[
          "Additives declared: E100 curcumin (colour, from turmeric), E160c paprika extract (colour), E392 rosemary extract (antioxidant)",
          "Also inside the flavour bracket: onion powder, yeast powder, natural flavourings, dextrose, starch, cheese powder and yeast extract",
        ]}
        note="All three additives here are plant-derived, and none of them are what limits the product. The energy density and salt of a fried crisp do that. Additives and nutrition are separate questions, and confusing them is the most common mistake in ingredient scoring."
      />

      <Prose title="Palm oil, lecithin and vanillin: reading a real list">
        <p>
          A short list can still tell you a lot when you know what each entry is for. Nutella
          declares seven ingredients, and each one has a job: sugar for sweetness and bulk, palm
          oil for a solid-at-room-temperature texture that does not separate, hazelnuts and cocoa
          for flavour, milk powder for creaminess, lecithin to hold the whole thing together, and
          vanillin, a single flavour compound rather than vanilla extract, for aroma.
        </p>
      </Prose>

      <ProductExample
        image={nutellaImage}
        alt="Nutella jar"
        brand="Nutella"
        name="Nutella"
        score={26}
        facts={[
          "Sugar, palm oil, hazelnuts (13%), skimmed milk powder (8.7%), fat-reduced cocoa (7.4%), emulsifier: lecithins (soya), vanillin",
          "56.3 g sugars and 10.6 g saturates per 100 g",
        ]}
        note="Only one additive on the list, and it is a benign one. The score is driven almost entirely by the first two ingredients, which is usually how it works."
      />

      <ProductExample
        image={peanutImage}
        alt="Whole Earth Crunchy Peanut Butter jar"
        brand="Whole Earth"
        name="Crunchy Peanut Butter"
        score={73}
        facts={[
          "Roasted peanuts (97%), sustainable palm oil, sea salt",
          "643 kcal, 3.8 g sugars, 7.9 g saturates, 6.7 g fibre, 27.7 g protein, 1.08 g salt per 100 g",
        ]}
        note="Energy-dense and still a good score, because the energy comes with protein and fibre from the nut itself. Density and quality are not the same measurement, which is why a single-nutrient rule cannot rank food."
      />

      <Prose title="Cosmetics use a different system: INCI">
        <p>
          Cosmetic ingredients are listed under the International Nomenclature of Cosmetic
          Ingredients, required across the EU by Regulation (EC) No 1223/2009. The conventions
          are different from food, and they change how the list should be read:
        </p>
        <ul>
          <li>
            Ingredients are listed in descending order of weight, but only down to 1%. Below
            that threshold they may appear in any order.
          </li>
          <li>
            Water is <strong>Aqua</strong>, and in most rinse-off products it is the first and
            largest ingredient by a wide margin.
          </li>
          <li>
            Plants are given in Latin binomials, so sunflower oil appears as Helianthus annuus
            seed oil and almond oil as Prunus amygdalus dulcis oil.
          </li>
          <li>
            Colourants sit at the end under CI numbers, outside the weight order entirely.
          </li>
          <li>
            <strong>Parfum</strong> is a single word covering a mixture that is not disclosed.
            An expanded list of 81 fragrance allergens must be named individually above the
            relevant concentration threshold. Limonene, linalool, citronellol, geraniol,
            coumarin and hexyl cinnamal are familiar examples. The complete fragrance formula
            still does not have to be disclosed.
          </li>
        </ul>
      </Prose>

      <ArticleImage
        src={inciList}
        alt="Illustration of an INCI ingredient list on a shampoo bottle viewed through a magnifying glass"
        caption="INCI lists are ordered by weight only down to 1%. Everything below that can appear in any order."
      />

      <DataTable
        caption="Common INCI names and what they do"
        headers={["INCI name", "Function", "Worth knowing"]}
        rows={[
          ["Aqua", "Solvent", "Usually the largest ingredient in a wash or shampoo"],
          ["Sodium laureth sulfate", "Cleansing surfactant", "Effective foaming cleanser; can be drying at high levels"],
          ["Cocamidopropyl betaine", "Secondary surfactant", "Milder co-surfactant, a recognised contact allergen for some"],
          ["Glycerin", "Humectant", "Draws water into the skin; very widely used"],
          ["Phenoxyethanol", "Preservative", "Restricted to 1% in the EU; among the better-tolerated options"],
          ["Methylisothiazolinone", "Preservative", "Restricted and banned in leave-on cosmetics in the EU"],
          ["DMDM hydantoin", "Preservative", "Releases formaldehyde in use; restricted and must be labelled"],
          ["Parfum", "Fragrance", "Undisclosed mixture; only named allergens are visible"],
          ["Limonene / Linalool", "Fragrance components", "Among 81 fragrance allergens individually declarable above EU thresholds"],
          ["BHT", "Antioxidant", "Stabilises fats and fragrance; restricted by concentration"],
          ["Salicylic acid", "Exfoliant / preservative", "Active at low percentages; restricted in the EU"],
          ["CI 77891", "Colourant (titanium dioxide)", "Pigment or opacifier, listed outside the weight order"],
        ]}
      />

      <ProductExample
        image={doveImage}
        alt="Dove body wash bottle"
        brand="Dove"
        name="Deep Clean Body Wash"
        score={15}
        facts={[
          "Aqua, sodium laureth sulfate, petrolatum, acrylates copolymer, parfum, cocamide MEA, hydrated silica, ammonium chloride, cera microcristallina, DMDM hydantoin, tetrasodium EDTA, methylisothiazolinone, and four CI colourants",
          "Two restricted preservatives on one list: DMDM hydantoin and methylisothiazolinone",
        ]}
        note="This is a formulation question, not a marketing one. Methylisothiazolinone is a well-documented contact sensitiser and is no longer permitted in leave-on cosmetics in the EU; DMDM hydantoin releases formaldehyde in use. Both are what cap this score, and both are visible on the label if you read to the end."
      />

      <ProductExample
        image={cleanClearImage}
        alt="Clean & Clear Blackhead Clearing Daily Scrub tube"
        brand="Clean & Clear"
        name="Blackhead Clearing Daily Scrub"
        score={45}
        facts={[
          "Aqua, cetyl alcohol, PPG-15 stearyl ether, cellulose, glycerin, polysorbate 60, salicylic acid, steareth-21, cera microcristallina, menthyl lactate, potassium cetyl phosphate, xanthan gum, disodium EDTA, BHT, parfum, CI 77510",
          "One declared active, salicylic acid, plus a mild abrasive (cellulose) and an antioxidant (BHT)",
        ]}
        note="A middling score for an understandable reason: nothing here is severe, but undisclosed parfum and a restricted antioxidant sit alongside an active that some skin tolerates poorly. The list is short enough to assess almost completely, which is more than most cosmetics allow."
      />

      <DataTable
        caption="Food names and cosmetic names are different systems"
        headers={["On the pack", "Food", "Cosmetics"]}
        rows={[
          ["Naming system", "Common name or regulated additive name and E number", "International Nomenclature of Cosmetic Ingredients (INCI)"],
          ["Order", "Descending weight when the food is made", "Descending weight until 1%; lower levels can follow in any order"],
          ["Allergen detail", "Fourteen regulated allergens are emphasised", "Listed fragrance allergens appear above concentration thresholds"],
          ["Mixtures", "Compound ingredients are normally opened in brackets", "Fragrance may remain grouped as parfum or aroma"],
          ["Colours", "Named as a colour or E number", "Often shown as CI numbers at the end"],
        ]}
        note="A technical name is a naming convention, not a risk rating. Sláinte assesses the evidence attached to the ingredient, not how familiar its name looks."
      />

      <Prose title="How Sláinte assesses an ingredient" tone="surface">
        <p>
          Every ingredient assessment in Sláinte answers the same six questions, in the same
          order, and the answer is written down before it can affect a score:
        </p>
        <ul>
          <li><strong>What it is</strong>: chemical or botanical identity, and its E number or INCI name.</li>
          <li><strong>Why it is used</strong>: the technical function it performs in that product.</li>
          <li><strong>Where it appears</strong>: the categories it is typically found in.</li>
          <li><strong>What the evidence says</strong>: regulatory status, restrictions, and documented effects.</li>
          <li><strong>What is uncertain</strong>: the limits of the evidence, stated plainly.</li>
          <li><strong>How it affects the assessment</strong>: none, minor, moderate or high concern.</li>
        </ul>
        <h3>Three rules that keep it honest</h3>
        <p>
          <strong>An unfamiliar name is not evidence.</strong> Tocopherol is vitamin E.
          Ascorbic acid is vitamin C. Sodium chloride is salt. Length and complexity of a name
          carry no information about risk.
        </p>
        <p>
          <strong>Regulatory restriction is evidence.</strong> When a regulator restricts an
          ingredient to a maximum concentration, bans it in leave-on products, or requires it to
          be declared as an allergen, that is a documented position rather than an opinion, and
          it is what the assessment leans on.
        </p>
        <p>
          <strong>No assessment is better than a guess.</strong> When Sláinte has no verified
          position on an ingredient, the app says so instead of inventing a rating. Some
          products therefore show ingredients marked as not yet assessed, and that is the
          intended behaviour.
        </p>
      </Prose>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "An E number means an additive is approved in the EU, and the first digit tells you which job family it belongs to.",
          "Additives and nutrition are separate questions; most poor scores are driven by the first few ingredients, not by the additives at the end.",
          "INCI lists are ordered by weight only down to 1%, so everything after that point is unordered.",
          "Parfum hides its composition; only the twenty-six declarable fragrance allergens are visible.",
          "Restrictions set by regulators are the strongest evidence on a label, and unfamiliar chemical names are no evidence at all.",
        ]}
      />
    </PageShell>
  );
}
