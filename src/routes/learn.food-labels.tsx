import { createFileRoute, Link } from "@tanstack/react-router";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import {
  ArticleFaq,
  ArticleImage,
  DataTable,
  ProductExample,
  Prose,
  QuickSteps,
  Takeaways,
} from "@/components/nura/article";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import journalLabels from "@/assets/journal-labels.jpg";
import labelAnatomy from "@/assets/journal/label-anatomy.jpg";
import ingredientOrder from "@/assets/journal/ingredient-order.jpg";
import cocoPopsImage from "@/assets/coco-pops.jpg.asset.json";
import weetabixImage from "@/assets/weetabix.jpg.asset.json";
import nutellaImage from "@/assets/nutella.jpg.asset.json";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import keoghsImage from "@/assets/keoghs-chilli.webp.asset.json";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";

const title = "How to Read a Food Label: The Complete Irish and EU Guide | Sláinte";
const description =
  "A long-form guide to reading food labels in Ireland and the EU: the mandatory nutrition declaration, per 100 g versus per portion, ingredient order, QUID percentages, allergens, salt and sodium, reference intakes and the legal wording behind claims.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Food Label Guide", to: "/learn/food-labels" },
];
const faqs = [
  {
    q: "Should I compare products per 100 g or per serving?",
    a: "Use the per 100 g or 100 ml column when comparing two products. It is standardised across EU labels. A serving can help you understand what one stated portion provides, but the manufacturer chooses that portion and competing brands may choose different ones.",
  },
  {
    q: "Why does a label show salt when the ingredients only mention sodium?",
    a: "EU labels calculate salt as sodium multiplied by 2.5. Sodium from raising agents, preservatives and other ingredients counts too, so the declared salt does not have to come only from table salt.",
  },
  {
    q: "Why can the same product show different figures on two packs?",
    a: "Recipes, suppliers and pack sizes change, and declared nutrition values are permitted averages rather than a test of every individual pack. Compare the barcode, ingredient list and date of the information before assuming the products are identical.",
  },
  {
    q: "Why is a percentage shown beside some ingredients?",
    a: "EU quantitative ingredient declaration rules usually require a percentage when an ingredient appears in the product name, is emphasised in words or pictures, or is essential to distinguish the food. That is why a hazelnut spread states its hazelnut percentage.",
  },
  {
    q: "Does a front-of-pack claim mean the whole product is healthy?",
    a: "No. Claims such as high protein, low fat and source of fibre each have a precise legal condition, but meeting one condition says nothing about every other nutrient or the full ingredient list.",
  },
];

export const Route = createFileRoute("/learn/food-labels")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/food-labels", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({
        headline: "How to Read a Food Label: The Complete Irish and EU Guide",
        description,
        path: "/learn/food-labels", reviewed: "2026-09-21",
      }),
      faqJsonLd(faqs),
    ],
  }),
  component: FoodLabelGuidePage,
});

function FoodLabelGuidePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="How to Read a Food Label"
        lead="Everything on the back of the pack, in the order you should read it."
        intro={
          <>
            <p>
              Almost every pre-packed food sold in Ireland carries the same set of information,
              in the same units, because EU food information law requires it. Once you know
              which parts are legally defined and which parts are marketing, the back of the
              pack becomes the most useful thing in the shop.
            </p>
            <p>
              This guide walks through the label from top to bottom, with real figures taken
              from products in the Sláinte database, and shows where labels are precise, where
              they are vague by design, and where two products that look identical are not.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={journalLabels}
        alt="Illustration of a nutrition label being examined under a magnifying glass"
        eager
      />

      <Prose title="What the label must tell you by law">
        <p>
          Regulation (EU) No 1169/2011 on the provision of food information to consumers sets
          the rules that apply in Ireland. For pre-packed food it makes a nutrition declaration
          mandatory, and it fixes both the nutrients that must appear and the order they appear
          in. That is why labels from different countries and different brands are comparable at
          all.
        </p>
        <p>The mandatory declaration is exactly seven lines, always in this order:</p>
        <ul>
          <li>Energy, expressed in both kilojoules (kJ) and kilocalories (kcal)</li>
          <li>Fat</li>
          <li>of which saturates</li>
          <li>Carbohydrate</li>
          <li>of which sugars</li>
          <li>Protein</li>
          <li>Salt</li>
        </ul>
        <p>
          These figures must be given per 100 g or per 100 ml. Anything else (a per-portion
          column, fibre, individual vitamins and minerals, mono-unsaturates, polyols, starch)
          is voluntary. Manufacturers add those lines when they help sell the product, which is
          a useful signal in itself. Fibre is the clearest example: it is optional, so a product
          that declares its fibre content usually has fibre worth declaring.
        </p>
        <h3>Why the figures are averages</h3>
        <p>
          The declared values are averages, not measurements of the pack in your hand. They can
          come from laboratory analysis, from calculation using known ingredient values, or from
          generally established data. Tolerances are accepted, which is why two batches of the
          same product can differ slightly, and why treating a single decimal place as precise
          is a mistake.
        </p>
      </Prose>

      <ArticleImage
        src={labelAnatomy}
        alt="Diagram of a European nutrition information panel with per 100 g and per portion columns"
        caption="The mandatory declaration is per 100 g or 100 ml. A per-portion column is optional and defined by the manufacturer."
      />

      <DataTable
        caption="The mandatory nutrition declaration, line by line"
        headers={["Line", "Unit", "What it actually measures"]}
        rows={[
          ["Energy", "kJ and kcal", "Total energy from fat, carbohydrate, protein, fibre and polyols combined"],
          ["Fat", "g", "All fats, including the ones considered beneficial"],
          ["of which saturates", "g", "The fraction most strongly linked to raised LDL cholesterol"],
          ["Carbohydrate", "g", "Starch and sugars; in the EU, fibre is counted separately"],
          ["of which sugars", "g", "All mono- and disaccharides, added and naturally present, indistinguishable here"],
          ["Protein", "g", "Total nitrogen × 6.25, not protein quality"],
          ["Salt", "g", "Sodium × 2.5, including sodium that was never table salt"],
        ]}
        note="Fibre, vitamins, minerals, mono-unsaturates, polyols and starch may be added voluntarily, in a fixed position after salt."
      />

      <Prose title="Per 100 g is the only honest comparison" tone="surface">
        <p>Our guide to <Link to="/learn/how-to-choose-breakfast-cereal" className="font-bold text-primary underline">choosing breakfast cereal</Link> brings fibre, sugar, salt, fortification and the amount in your bowl into the same comparison.</p>
        <p>
          Portion sizes on packs are chosen by the manufacturer, not by law. A cereal portion is
          typically declared as 30 g or 40 g, a portion of crisps as 25 g or 30 g, a portion of
          spread as 15 g. None of those numbers describe what people actually pour or spread,
          and none of them are comparable between brands.
        </p>
        <p>
          The per 100 g column is fixed, so it is the one to use. Two breakfast cereals from the
          Sláinte database show what that reveals. Both are eaten from a bowl with milk, both
          are marketed to families, and both are wheat or rice based.
        </p>
      </Prose>

      <ProductExample
        image={weetabixImage}
        alt="Weetabix Original pack"
        brand="Weetabix"
        name="Original Weetabix"
        score={60}
        facts={[
          "368 kcal, 4.2 g sugars, 0.6 g saturates, 10 g fibre, 12 g protein, 0.28 g salt per 100 g",
          "Ingredients: wholegrain wheat (95%), malted barley extract, sugar, salt, plus added niacin, iron, riboflavin, thiamin and folic acid",
          "No additives with an E number on the list",
        ]}
        note="Wholegrain first at 95%, double-digit fibre and sugars under 5 g per 100 g. Sugar appears third, but in a small enough share that it barely moves the profile."
      />

      <ProductExample
        image={cocoPopsImage}
        alt="Kellogg's Coco Pops pack"
        brand="Kellogg's"
        name="Coco Pops"
        score={47}
        facts={[
          "387 kcal, 17 g sugars, 0.9 g saturates, 3.8 g fibre, 6.3 g protein, 0.53 g salt per 100 g",
          "Ingredients: rice, sugar, glucose syrup, fat-reduced cocoa powder, salt, cocoa mass, barley malt extract, flavourings, then added vitamins and minerals",
          "Two separate sugar sources in the first three ingredients",
        ]}
        note="Four times the sugars, roughly a third of the fibre and half the protein of the wholegrain option, with almost the same energy. Same shelf, same aisle, very different label."
      />

      <Prose title="Reference intakes are a scale, not a target">
        <p>
          Where a pack shows percentages, they are almost always percentages of the EU reference
          intakes for an average adult. Those values are set in the regulation and are the same
          on every pack, regardless of who is eating it:
        </p>
      </Prose>

      <DataTable
        caption="EU reference intakes for an average adult"
        headers={["Nutrient", "Reference intake", "What that means in practice"]}
        rows={[
          ["Energy", "8 400 kJ / 2 000 kcal", "A single average figure, not a personal requirement"],
          ["Total fat", "70 g", "Includes the fats in fish, nuts and olive oil"],
          ["Saturates", "20 g", "Reached quickly by pastry, chocolate and processed meat"],
          ["Carbohydrate", "260 g", "Starch plus sugars combined"],
          ["Sugars", "90 g", "Higher than most public-health advice on free sugars"],
          ["Protein", "50 g", "Comfortably met by most Irish diets without supplements"],
          ["Salt", "6 g", "The FSAI advises adults aim for less than this"],
        ]}
        note="Sláinte shows reference intakes as context only. They are never used to calculate a score, because they describe an average adult rather than the person holding the pack."
      />

      <Prose title="The ingredient list is ranked, and that ranking matters" tone="surface">
        <p>
          Ingredients are listed in descending order of weight at the time of manufacture. The
          list is therefore a rough recipe: whatever is first is the largest single component.
          It is the fastest read on any pack, and it is often more revealing than the numbers.
        </p>
        <p>
          Two extra rules make it sharper. First, quantitative ingredient declaration, usually
          called QUID: when an ingredient is emphasised on the pack, pictured on the front or
          named in the product name, its percentage must be declared. That is why you see
          "hazelnuts 13%" rather than a vague promise of hazelnuts. Second, the fourteen
          allergens listed in Annex II of the regulation must be emphasised inside the
          list itself, typically in bold or capitals, rather than hidden in a separate
          sentence.
        </p>
        <h3>Compound ingredients</h3>
        <p>
          An ingredient made of several ingredients is broken open in brackets. A chocolate chip
          becomes "sugar, cocoa mass, cocoa butter, emulsifier (soy lecithin), flavouring". This
          is where sugar frequently appears two or three times on one label under different
          names (sugar, glucose syrup, invert sugar syrup, dextrose, molasses) each separately
          ranked, each individually smaller than it would be if combined.
        </p>
      </Prose>

      <ArticleImage
        src={ingredientOrder}
        alt="Diagram showing ingredients ordered by descending weight, with a percentage declared on the largest"
        caption="Descending weight order, plus a declared percentage for any ingredient the pack emphasises."
      />

      <ProductExample
        image={nutellaImage}
        alt="Nutella jar"
        brand="Nutella"
        name="Nutella"
        score={26}
        facts={[
          "539 kcal, 56.3 g sugars, 10.6 g saturates, 6.3 g protein, 0.11 g salt per 100 g",
          "Ingredients in order: sugar, palm oil, hazelnuts (13%), skimmed milk powder (8.7%), fat-reduced cocoa (7.4%), emulsifier: lecithins (soya), vanillin",
          "Additives: E322 lecithins",
        ]}
        note="The front of the jar sells hazelnuts and milk. The list ranks sugar first and palm oil second, and the QUID rule forces the hazelnut share into print: 13%. More than half the jar by weight is sugars."
      />

      <Prose title="Salt, sodium and the multiplier">
        <p>
          EU labels declare salt, not sodium, and the salt figure is calculated as sodium
          multiplied by 2.5. Sodium from any source counts, including sodium bicarbonate in a
          raising agent or sodium nitrite in cured meat, so a product can declare salt without a
          grain of table salt in the recipe.
        </p>
        <p>
          Crisps are the category where this bites hardest, because the salt sits on the
          surface and the numbers move a lot between flavours of the same brand.
        </p>
      </Prose>

      <ProductExample
        image={keoghsImage}
        alt="Keogh's Spicy Sweet Chilli crisps bag"
        brand="Keogh's"
        name="Crinkle Cut Spicy Sweet Chilli Crisps"
        score={49}
        facts={[
          "518 kcal, 6.1 g sugars, 2.6 g saturates, 4.1 g fibre, 6.1 g protein, 1.26 g salt per 100 g",
          "Fibre and protein come from the potato itself, not from fortification",
        ]}
        note="Real potatoes and a short list still cannot get a fried crisp past the energy and salt density of the category. The score reflects the product, not the provenance."
      />

      <ProductExample
        image={taytoImage}
        alt="Tayto Cheese & Onion crisps bag"
        brand="Tayto"
        name="Cheese & Onion Flavour Potato Crisps"
        score={21}
        facts={[
          "Ingredients: potato, vegetable oil, then a flavour compound containing onion powder, yeast powder, natural flavourings, salt, dextrose, starch, cheese powder, sugar, yeast extract, colours and an antioxidant",
          "Additives declared: E100 curcumin, E160c paprika extract, E392 rosemary extract",
        ]}
        note="A good illustration of a compound ingredient: one bracket on the label contains eleven separate things, including two sugars and three additives, all of which sit inside a single ranked entry."
      />

      <Prose title="Claims have legal definitions, and they are narrower than they sound">
        <p>
          Nutrition and health claims are governed by Regulation (EC) No 1924/2006. A claim can
          only be used when the product meets a fixed numerical condition, so the wording is not
          arbitrary. Knowing the thresholds turns a marketing phrase back into a number.
        </p>
      </Prose>

      <DataTable
        caption="What common claims legally require"
        headers={["Claim on the pack", "Legal condition", "What it does not tell you"]}
        rows={[
          ["Low fat", "3 g or less per 100 g (1.5 g per 100 ml)", "Nothing about sugars, salt or energy"],
          ["Fat free", "0.5 g or less per 100 g", "Often a high-sugar sweet or drink"],
          ["Low sugars", "5 g or less per 100 g (2.5 g per 100 ml)", "Nothing about sweeteners used instead"],
          ["No added sugars", "No added sugars or sweetening ingredients", "Naturally present sugars can still be high"],
          ["Low salt", "0.3 g salt or less per 100 g", "Nothing about how much of it you eat"],
          ["Source of fibre", "At least 3 g per 100 g", "Fibre can be added rather than intrinsic"],
          ["High fibre", "At least 6 g per 100 g", "Same again: added fibre also qualifies"],
          ["Source of protein", "At least 12% of energy from protein", "Nothing about saturates or sugar alongside it"],
          ["High protein", "At least 20% of energy from protein", "The most over-read claim in the shop"],
          ["Light or lite", "At least 30% less of a nutrient than the reference product", "The reference product may itself be poor"],
        ]}
      />

      <Prose title="A short list is not automatically a good product, and a long one is not automatically bad" tone="surface">
        <p>
          The most common shortcut in food writing is that fewer ingredients means better food.
          It is often true and easily disproved. Butter, sugar and cream have one-word labels.
          Fortified wholegrain cereal has a long one because the vitamins and minerals each have
          to be named.
        </p>
        <p>
          The most useful version of the rule is narrower: a short list makes a product easy to
          verify. When the whole label is one ingredient, there is nothing to argue about.
        </p>
      </Prose>

      <ProductExample
        image={oatsImage}
        alt="Flahavan's Organic Porridge Oats pack"
        brand="Flahavan's"
        name="Organic Porridge Oats"
        score={82}
        facts={[
          "370 kcal, 1 g sugars, 1 g saturates, 8.25 g fibre, 11.25 g protein, 0.125 g salt per 100 g",
          "Ingredients: 100% organic wholegrain rolled oats",
          "No additives, no fortification, no compound ingredients",
        ]}
        note="The label is one line long, so every number on it is attributable to a single whole grain. High fibre by the legal definition, low sugars, low salt, all three earned by the ingredient rather than by reformulation."
      />

      <QuickSteps
        title="How to read a label in about twenty seconds"
        items={[
          { title: "Read the first three ingredients", body: "That is most of the product by weight. If a sugar or fat is prominent, the numbers will confirm it." },
          { title: "Compare per 100 g", body: "Use the standardised column so two brands are judged on the same basis, not on serving sizes they chose themselves." },
          { title: "Check sugars and saturates", body: "Read them together, then check salt. Products are usually pulled down by a combination rather than one figure alone." },
          { title: "Look for fibre and protein", body: "Fibre is optional on the EU declaration, so a manufacturer that states it usually has a useful figure to show." },
          { title: "Spot repeated sugars", body: "Sugar, glucose syrup, dextrose and molasses are ranked separately even when they all contribute sweetness." },
          { title: "Read the front last", body: "Once you know the recipe and the figures, you can judge whether the headline claim adds meaningful information." },
        ]}
      />

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "The seven-line nutrition declaration is mandatory and always in the same order, so per 100 g figures are comparable across every pre-packed food in the EU.",
          "Portion sizes are set by manufacturers and are not comparable between brands.",
          "Ingredients are ranked by weight, and any ingredient the pack emphasises must carry a declared percentage.",
          "Salt on an EU label is sodium × 2.5, so it includes sodium that never came from table salt.",
          "Every nutrition claim has a fixed numerical condition behind it, and meeting one condition says nothing about the rest of the label.",
        ]}
      />
    </PageShell>
  );
}
