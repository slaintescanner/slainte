import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import hero from "@/assets/journal/msg-hero.jpg";

const headline = "Is MSG Actually Bad for You? What E621 Really Means";
const title = "Is MSG Bad for You? E621 Explained | Sláinte";
const description =
  "Is MSG actually bad for you? Learn what E621 is, why it is added to food, what EFSA says about safety, headaches and how to read MSG on Irish labels.";
const path = "/learn/msg-e621";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "MSG (E621)", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const faqs = [
  { q: "What is MSG?", a: "MSG stands for monosodium glutamate. It is a flavour enhancer authorised as food additive E621 in the European Union." },
  { q: "What is E621?", a: "E621 is the European food-additive number for monosodium glutamate." },
  { q: "Is MSG bad for you?", a: "The evidence does not support treating every dietary exposure to MSG as inherently harmful. EFSA has established a group ADI of 30 mg/kg body weight per day for glutamic acid and glutamates used as additives, including E621. EFSA has also found that some higher-exposure groups may exceed that level." },
  { q: "Does MSG cause headaches?", a: "Some high-dose studies have reported headaches and other symptoms, particularly when large amounts of MSG were consumed without food. Human study results are inconsistent, and systematic review evidence has not established a clear causal relationship between ordinary MSG consumption with food and headache." },
  { q: "What is the ADI for MSG?", a: "EFSA established a group ADI of 30 mg/kg body weight per day, expressed as glutamic acid, covering glutamic acid and glutamates E620 to E625." },
  { q: "Does glutamate occur naturally in food?", a: "Yes. EFSA notes that glutamic acid occurs naturally in foods including tomatoes, soy sauce and certain cheeses." },
  { q: "Is MSG an allergen?", a: "MSG is not one of the 14 allergens subject to mandatory emphasis under EU food-information rules." },
  { q: "Is food labelled “No MSG” automatically healthier?", a: "No. That claim tells you something about one ingredient. Sugar, salt, saturated fat, fibre, protein, energy and the rest of the formulation still need to be considered." },
];

export const Route = createFileRoute("/learn/msg-e621")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-05" }),
      faqJsonLd(faqs),
    ],
  }),
  component: MsgPage,
});

const a = "font-bold text-primary underline";

function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function Flow({ steps, caption }: { steps: string[]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center sm:flex-row sm:flex-wrap sm:justify-center">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-3 max-sm:flex-col">
            {i > 0 && <span className="text-3xl font-extrabold text-muted-foreground" aria-hidden>→</span>}
            <div className={`rounded-[2rem] px-6 py-5 ${tones[i % 3]}`}>
              <p className="text-lg font-extrabold sm:text-xl">{step}</p>
            </div>
          </div>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

function Pair({ items, caption }: { items: [string, string, string, string][]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        {items.map(([kicker, head, body, tone]) => (
          <article key={kicker} className="rounded-[2rem] border border-border bg-card p-6">
            <p className={`text-xs font-extrabold uppercase tracking-[0.24em] ${tone}`}>{kicker}</p>
            <p className="mt-3 text-2xl font-extrabold leading-tight text-primary">{head}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </article>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

function MsgPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E621. Monosodium glutamate. Flavour enhancer."
        intro={
          <>
            <p>
              MSG has a reputation. For years, monosodium glutamate has been blamed for everything
              from headaches to feeling flushed after eating. At the same time, glutamate itself
              occurs naturally in foods such as tomatoes, soy sauce and certain cheeses.
            </p>
            <p>
              So is MSG something to avoid, or has its reputation drifted away from the evidence? The
              answer is more useful than either extreme.{" "}
              <strong>
                MSG, or E621, is an authorised flavour enhancer. EFSA has established a group
                Acceptable Daily Intake for glutamates, but it has also identified situations where
                estimated exposure can exceed that level.
              </strong>
            </p>
            <p>Here's what that actually means when you're reading a food label.</p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of a packet of noodle soup beside an ingredients panel highlighting Flavour enhancer: E621 (Monosodium glutamate), with tomatoes, soy sauce and mature cheese"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="What is MSG?">
        <p>
          MSG stands for <strong>monosodium glutamate</strong>. Its European food-additive number is{" "}
          <strong>E621</strong>. It is the sodium salt of glutamic acid, an amino acid and a normal
          component of proteins. Glutamic acid is also naturally present in foods, and EFSA gives
          tomatoes, soy sauce and certain cheeses as examples.
        </p>
        <p>
          MSG is added to food because it can enhance savoury flavour. On an Irish ingredients list
          you may see <strong>Flavour enhancer: monosodium glutamate</strong> or{" "}
          <strong>Flavour enhancer: E621</strong>. If the numbers are new to you, start with{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>what E numbers are</Link>.
        </p>
      </Prose>

      <Flow
        steps={["E621", "Monosodium glutamate", "Flavour enhancer"]}
        caption="Tomatoes, soy sauce and cheese contain glutamate naturally, without any E number."
      />

      <Prose title="What does MSG actually do to food?">
        <p>
          MSG is used as a <strong>flavour enhancer</strong>. It doesn't necessarily create a new
          flavour. It strengthens the savoury character a food already has. EFSA describes glutamates
          as being added to provide or enhance a <strong>savoury or meaty taste</strong>, the taste
          commonly called <strong>umami</strong>.
        </p>
        <p>You'll often find flavour enhancers in highly seasoned foods such as:</p>
        <ul>
          <li>soups and broths</li>
          <li>sauces and seasonings</li>
          <li>savoury snacks</li>
          <li>some meat products and other prepared foods</li>
        </ul>
        <p>
          That doesn't mean every product in those categories contains MSG. The ingredients list
          tells you whether a specific product does.
        </p>
      </Prose>

      <Prose title="Is MSG the same as glutamate naturally found in food?" tone="card">
        <p>
          They are closely connected, but the label treats them differently.{" "}
          <strong>Glutamate occurs naturally in food. MSG is monosodium glutamate deliberately added
          as an ingredient.</strong>
        </p>
        <p>
          Glutamic acid in tomatoes or cheese doesn't appear on the label as E621. When monosodium
          glutamate is added to enhance flavour, it has to be declared as an additive. So seeing{" "}
          <strong>E621</strong> doesn't mean glutamate only exists in manufactured food. It means MSG
          was deliberately used in that product.
        </p>
      </Prose>

      <Pair
        items={[
          ["Natural food", "Naturally occurring glutamate", "Tomatoes, soy sauce and mature cheese. No E number on the label.", "text-risk-free"],
          ["Food formulation", "Added MSG / E621", "Declared on the ingredients list as a flavour enhancer.", "text-risk-low"],
        ]}
        caption="Both end up as glutamate. Only one is declared as an additive."
      />

      <Prose title="Is MSG allowed in food in Ireland?">
        <p>
          Yes, for authorised uses. E621 appears on the EU list of permitted food additives, and food
          sold in Ireland follows the European food-additive framework. The specific conditions of
          use depend on the type of food.
        </p>
        <p>
          So an E number isn't a code a manufacturer invents. It identifies an additive inside the EU
          authorisation system. For other numbers you'll meet on the same labels, see{" "}
          <Link to="/learn/common-food-additives-ireland" className={a}>
            10 common food additives
          </Link>
          .
        </p>
      </Prose>

      <Flow steps={["EU authorised additive", "Permitted conditions of use", "Irish food label"]} />

      <Prose title="So is MSG actually bad for you?" tone="card">
        <p>
          There isn't good reason to treat every amount of MSG in food as automatically harmful. But
          it would also be wrong to say there's no intake level worth thinking about.
        </p>
        <p>
          EFSA re-evaluated glutamic acid and glutamates used as food additives and set a{" "}
          <strong>group Acceptable Daily Intake</strong> covering <strong>E620 to E625</strong>, which
          includes MSG. The ADI is <strong>30 mg per kilogram of body weight per day</strong>. EFSA
          considered this level protective of consumer health. Its exposure assessment also found
          that some people, particularly those eating a lot of foods with added glutamates, could
          exceed it.
        </p>
        <Pull>The evidence supports neither "any MSG is dangerous" nor "quantity never matters". Exposure matters.</Pull>
      </Prose>

      <Prose title="What does the 30 mg/kg ADI mean?">
        <p>
          ADI means <strong>Acceptable Daily Intake</strong>: an estimate of the amount of a substance
          that can be consumed daily over a lifetime without an appreciable health risk. For
          glutamates, EFSA set <strong>30 mg/kg body weight/day</strong>, expressed as glutamic acid.
        </p>
        <p>It's a <strong>group ADI</strong> because it covers several related additives:</p>
        <ul>
          <li>E620 glutamic acid</li>
          <li>E621 monosodium glutamate</li>
          <li>E622 monopotassium glutamate</li>
          <li>E623 calcium diglutamate</li>
          <li>E624 monoammonium glutamate</li>
          <li>E625 magnesium diglutamate</li>
        </ul>
        <p>It isn't a target you need to reach. It's a long-term risk-assessment benchmark.</p>
      </Prose>

      <Flow steps={["E620 to E625", "Group ADI", "30 mg/kg/day"]} />

      <Prose title="Can people exceed the ADI?" tone="card">
        <p>
          EFSA's exposure modelling said they can. In its 2017 assessment, EFSA estimated that intake
          of glutamates used as additives could exceed the group ADI in people whose diets are high
          in foods with added glutamates, in toddlers and children at some estimated exposure levels,
          and in other highly exposed groups.
        </p>
        <p>That was enough for EFSA to recommend reviewing permitted levels in:</p>
        <ul>
          <li>soups and broths</li>
          <li>sauces</li>
          <li>meat and meat products</li>
          <li>seasonings and condiments</li>
          <li>fine bakery wares</li>
          <li>food supplements</li>
        </ul>
        <p>
          "Authorised additive" and "unlimited intake doesn't matter" are not the same thing.
        </p>
      </Prose>

      <Prose title="Has EFSA changed that position since 2017?">
        <p>
          As of <strong>5 October 2026</strong>, the 2017 group ADI is still the published EFSA
          benchmark for glutamates. EFSA has kept gathering updated analytical and use-level data for
          E620 to E625, and its latest public data call, which included MSG, asked for submissions by{" "}
          <strong>30 June 2026</strong>.
        </p>
        <p>
          So the area is still being followed. That alone doesn't mean EFSA has reversed its earlier
          conclusion. Until a completed updated assessment says otherwise, the published group ADI is
          the relevant reference point.
        </p>
      </Prose>

      <Flow
        steps={["2017 EFSA re-evaluation", "Group ADI 30 mg/kg/day", "2024–2026 follow-up data"]}
        caption="The assessment continues to be updated."
      />

      <Prose title="What about headaches after eating MSG?" tone="card">
        <p>
          This is where the evidence gets more complicated. Some human challenge studies have reported
          symptoms after relatively large doses of MSG, including headache, flushing, tingling or
          numbness, muscle tightness and weakness.
        </p>
        <p>
          EFSA considered this human evidence and deliberately set the group ADI below doses linked to
          effects such as headache, raised blood pressure and raised insulin levels. That doesn't mean
          every headache after a meal containing MSG was caused by E621.
        </p>
      </Prose>

      <Prose title="Does MSG definitely cause headaches?">
        <p>
          The evidence is inconsistent. A systematic review of human studies found an important
          difference between MSG eaten <strong>with food</strong> and relatively high concentrations
          taken in liquids <strong>without food</strong>.
        </p>
        <p>
          When MSG was eaten with food, most studies found no significant increase in headaches. Some
          studies using concentrated MSG without food did report more. The review also pointed to
          small study sizes, inconsistent results, unusually high doses and the difficulty of blinding
          strong MSG solutions, which taste distinctive.
        </p>
        <p>
          The authors concluded the evidence wasn't strong enough to show that ordinary MSG
          consumption causes headaches. That's more accurate than "MSG causes headaches", and more
          accurate than "nobody can ever react to MSG".
        </p>
      </Prose>

      <Pair
        items={[
          ["With food", "No clear effect in most studies", "Results were inconsistent and mostly showed no significant rise in headaches.", "text-risk-free"],
          ["Concentrated, without food", "Symptoms in some studies", "High doses in liquid on an empty stomach, often hard to blind.", "text-risk-moderate"],
        ]}
        caption="Study conditions matter."
      />

      <Prose title="Can some people still feel symptoms?" tone="card">
        <p>
          Possibly. In controlled studies, some people who described themselves as MSG-sensitive
          reported symptoms after large doses, especially without food. Those responses weren't
          always consistent or repeatable.
        </p>
        <p>
          So individual reports shouldn't be brushed aside, and they also can't be applied to everyone
          who eats MSG. If you keep noticing the same symptom after a particular food, look at the
          whole product and the circumstances rather than assuming E621 is the cause.
        </p>
      </Prose>

      <Prose title="Is MSG an allergen?">
        <p>
          MSG is not one of the <strong>14 allergens that must be emphasised under EU
          food-information rules</strong>, such as milk, eggs, peanuts, nuts, gluten-containing
          cereals and soybeans.
        </p>
        <p>
          That doesn't mean nobody ever reports symptoms after eating it. It means MSG sits outside the
          mandatory allergen-labelling system. An adverse reaction and a legally defined allergen
          aren't automatically the same thing.
        </p>
      </Prose>

      <Pair
        items={[
          ["E621", "Flavour enhancer", "Listed by name or number in the ingredients.", "text-risk-low"],
          ["EU mandatory allergens", "Separate labelling category", "The 14 allergens are emphasised, usually in bold.", "text-risk-moderate"],
        ]}
      />

      <Prose title="Is a product with no MSG automatically better?" tone="card">
        <p>
          Not necessarily. Picture two sauces. Sauce A contains E621 and is lower in salt and sugar.
          Sauce B has no E621 but more salt and more sugar. Which is better? You can't tell by looking
          for MSG alone.
        </p>
        <p>
          Removing one additive doesn't improve everything else about a product, and the presence of
          E621 doesn't cancel out everything else either.
        </p>
        <Pull>No MSG is not a complete nutrition score.</Pull>
      </Prose>

      <Prose title="What about “No MSG” on the front of a packet?">
        <p>
          It tells you something true about the recipe. But like "zero sugar", "high protein" or "no
          preservatives", it describes one thing. It doesn't tell you:
        </p>
        <ul>
          <li>how salty the product is</li>
          <li>whether it's high in saturated fat</li>
          <li>whether it contains fibre</li>
          <li>what else is in it</li>
          <li>how much you normally eat</li>
        </ul>
        <p>
          Front-of-pack claims are useful. The mistake is treating one claim as the whole product. Our
          guide to{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>reading an ingredients list</Link>{" "}
          covers the back of the pack.
        </p>
      </Prose>

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "Identify it", body: "E621 = monosodium glutamate." },
          { title: "Understand its function", body: "It's a flavour enhancer." },
          { title: "Don't panic at the E number", body: "The number just identifies the additive." },
          { title: "Quantity still matters", body: "EFSA has set a group ADI for glutamates." },
          { title: "Check the rest of the food", body: "Salt, saturated fat, energy, fibre and protein, where relevant." },
          { title: "Compare similar products", body: "Two soups or sauces? Compare the whole label, not just which says No MSG." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          Nobody should have to remember what every additive number means. If a product contains{" "}
          <strong>E621</strong>, Sláinte names it as <strong>monosodium glutamate, a flavour
          enhancer</strong>, and shows it alongside the product's nutrition and full ingredient list.
          That keeps E621 in context instead of turning it into the whole verdict.
        </p>
        <div className="pt-2">
          <Button asChild className="h-12 rounded-full px-7 font-bold">
            <Link to="/scan">Scan a product</Link>
          </Button>
        </div>
      </Prose>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "MSG stands for monosodium glutamate, and its E number is E621.",
          "It's a flavour enhancer. Glutamate also occurs naturally in tomatoes, soy sauce and some cheeses.",
          "E621 is an authorised food additive in the EU.",
          "EFSA set a group ADI of 30 mg/kg body weight/day for glutamates E620 to E625, and found higher-exposure consumers may exceed it.",
          "Some high-dose studies reported headaches, but the evidence linking normal MSG intake to headaches is inconsistent.",
          "Dose, study conditions and whether MSG is eaten with food all matter.",
          "“No MSG” doesn't mean a product is nutritionally better. Identify E621, then read the rest of the label.",
        ]}
      />
    </PageShell>
  );
}
