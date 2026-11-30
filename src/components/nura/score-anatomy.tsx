
import {
  CRITICAL_VERDICT,
  SCORE_BANDS,
  SCORE_CAPS,
  SCORE_FLOORS,
  SCORE_WEIGHTS,
} from "@/services/score/thresholds";
import weightingIcon from "@/assets/methodology/weighting.webp";
import bandsIcon from "@/assets/methodology/bands.webp";
import nutritionPanelIcon from "@/assets/methodology/nutrition-panel.webp";
import rulebookIcon from "@/assets/methodology/rulebook.webp";

const pct = (value: number) => `${Math.round(value * 100)}%`;

const parts = [
  {
    name: "Nutrition quality",
    share: SCORE_WEIGHTS.nutrition,
    measures:
      "Energy, sugars, saturated fat and salt, set against fibre, protein and fruit, vegetable and pulse content.",
    why: "It is the part of a product that is actually measured and printed on the pack, so it compares fairly across every brand.",
    fill: "bg-risk-free",
  },
  {
    name: "Ingredients",
    share: SCORE_WEIGHTS.ingredients,
    measures:
      "Additives, artificial sweeteners, how long the ingredient list is and whether any ingredient is a known concern.",
    why: "Two products with the same nutrition figures are not equal if one of them is mostly additives.",
    fill: "bg-risk-low",
  },
  {
    name: "Processing and quality signals",
    share: SCORE_WEIGHTS.quality,
    measures:
      "How processed the food is (its NOVA group) and how long the ingredient list runs. Fibre and protein are already counted in the nutrition part, so they are not counted again here.",
    why: "A supporting signal that nudges the result, never a verdict on its own.",
    fill: "bg-risk-moderate",
  },
];

const negativeFactors = [
  { name: "Salt", max: 34, note: "Sláinte extends the scale past 4 g per 100 g" },
  { name: "Sugars", max: 15, note: "Lower thresholds again for drinks" },
  { name: "Energy", max: 10, note: "Kilojoules per 100 g or 100 ml" },
  { name: "Saturated fat", max: 10, note: "Measured as a share of total fat for oils" },
];

const positiveFactors = [
  { name: "Protein", max: 7, note: "Not counted when negatives are already high, cheese aside" },
  { name: "Fibre", max: 5, note: "Rewarded from 3 g per 100 g upwards" },
  { name: "Fruit, vegetables and pulses", max: 5, note: "Up to 6 for drinks" },
];

const maxFactor = 34;

const rules = [
  {
    rule: `A product finishes at most ${SCORE_CAPS.nutritionHeadroom} points above its own nutrition score`,
    why: "A short, clean ingredient list cannot rescue poor nutrition.",
  },
  {
    rule: `Artificially sweetened products stop at ${SCORE_CAPS.sweetenedMax}`,
    why: "Swapping sugar for sweeteners is not the same as a genuinely good product, so it is never shown as Excellent.",
  },
  {
    rule: `Yogurts with two artificial sweeteners and three or more industrial ingredients stop at ${SCORE_CAPS.sweetenedYogurtMax}`,
    why: "A high-protein claim does not outweigh a heavily engineered recipe.",
  },
  {
    rule: `Dense sauces, dressings and condiments stop at ${SCORE_CAPS.condimentMax}`,
    why: "Per 100 g figures flatter things eaten by the spoonful.",
  },
  {
    rule: `Fried and extruded savoury snacks stop at ${SCORE_CAPS.snackMax}`,
    why: "Crisps are crisps, whatever the pack says about them.",
  },
  {
    rule: `Dense cakes, pastries, biscuits and confectionery stop at ${SCORE_CAPS.sweetBakeryMax}`,
    why: "A donut with missing nutrition data is still a donut.",
  },
  {
    rule: `Single ingredient, additive free, unprocessed foods never fall below ${SCORE_FLOORS.wholeFood}`,
    why: "Honey, nuts, plain yoghurt and olive oil are never ranked under an ultra processed snack.",
  },
  {
    rule: "A high concern ingredient overrides the headline verdict shown with the score",
    why: `The verdict becomes "${CRITICAL_VERDICT}" The underlying numerical score and band remain visible so you can see both the overall product profile and the specific ingredient warning.`,
  },
];

const cards = [
  {
    icon: weightingIcon,
    title: "Three parts, published shares",
    body: `Nutrition ${pct(SCORE_WEIGHTS.nutrition)}, ingredients ${pct(SCORE_WEIGHTS.ingredients)}, processing ${pct(SCORE_WEIGHTS.quality)}.`,
  },
  {
    icon: bandsIcon,
    title: "Four bands, fixed cutoffs",
    body: "The same four colours and cutoffs everywhere in Sláinte, never tuned per product.",
  },
  {
    icon: nutritionPanelIcon,
    title: "Nutrition from the label",
    body: "Derived from the 2023 Nutri-Score nutrient profiling model, with published Sláinte modifications, using the figures printed on the pack.",
  },
  {
    icon: rulebookIcon,
    title: "Rules that override the maths",
    body: "Caps and floors that stop a category gaming the calculation.",
  },
];

function Bar({ percent, fill }: { percent: number; fill: string }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full ${fill}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm sm:text-base">
        {children}
      </table>
    </div>
  );
}

const th =
  "border-b border-border px-4 py-3 text-xs font-extrabold uppercase tracking-[0.18em] text-accent-foreground/70 sm:text-sm";
const td = "border-b border-border px-4 py-4 align-top leading-snug text-muted-foreground";

export function ScoreAnatomy() {
  return (
    <div className="space-y-12 text-left">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.title}
            className="flex h-full flex-col items-center rounded-[2rem] border border-border bg-card px-6 py-8 text-center"
          >
            <img
              src={card.icon}
              alt=""
              aria-hidden
              loading="lazy"
              width={1024}
              height={1024}
              className="h-20 w-20 object-contain sm:h-24 sm:w-24"
            />
            <h3 className="mt-4 text-lg font-extrabold leading-tight text-primary sm:text-xl">
              {card.title}
            </h3>
            <p className="mt-3 text-sm leading-snug text-muted-foreground">{card.body}</p>
          </article>
        ))}
      </div>

      <section className="rounded-[2rem] border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
        <h3 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
          What the score is made of
        </h3>
        <p className="mt-3 text-sm leading-snug text-muted-foreground sm:text-base">
          Every food score out of 100 is built from three parts. These are the exact shares the app
          uses.
        </p>

        <div className="mt-8 space-y-6">
          {parts.map((part) => (
            <div key={part.name}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-extrabold text-primary sm:text-base">{part.name}</p>
                <p className="text-sm font-extrabold text-primary sm:text-base">{pct(part.share)}</p>
              </div>
              <div className="mt-2">
                <Bar percent={part.share * 100} fill={part.fill} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <TableWrap>
            <thead>
              <tr>
                <th scope="col" className={th}>Part</th>
                <th scope="col" className={th}>Share</th>
                <th scope="col" className={th}>What it measures</th>
                <th scope="col" className={th}>Why it carries this weight</th>
              </tr>
            </thead>
            <tbody>
              {parts.map((part) => (
                <tr key={part.name}>
                  <th scope="row" className={`${td} font-extrabold text-primary`}>{part.name}</th>
                  <td className={`${td} font-extrabold text-primary`}>{pct(part.share)}</td>
                  <td className={td}>{part.measures}</td>
                  <td className={td}>{part.why}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      </section>

      <section className="rounded-[2rem] border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
        <h3 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
          The four bands
        </h3>
        <p className="mt-3 text-sm leading-snug text-muted-foreground sm:text-base">
          The final number falls into one of four bands. The cutoffs never move.
        </p>
        <div className="mt-8">
          <TableWrap>
            <thead>
              <tr>
                <th scope="col" className={th}>Band</th>
                <th scope="col" className={th}>Score</th>
                <th scope="col" className={th}>What we say</th>
                <th scope="col" className={th}>What it means</th>
              </tr>
            </thead>
            <tbody>
              {SCORE_BANDS.map((band) => (
                <tr key={band.band}>
                  <th scope="row" className={`${td} font-extrabold ${band.text}`}>
                    <span className="flex items-center gap-3">
                      <span className={`h-3 w-3 shrink-0 rounded-full ${band.fill}`} aria-hidden />
                      {band.band}
                    </span>
                  </th>
                  <td className={`${td} font-extrabold text-primary`}>{band.range}</td>
                  <td className={td}>{band.verdict}</td>
                  <td className={td}>{band.description}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      </section>

      <section className="rounded-[2rem] border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
        <h3 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
          The nutrition part in detail
        </h3>
        <p className="mt-3 text-sm leading-snug text-muted-foreground sm:text-base">
          Sláinte’s nutrition component is derived from the 2023 Nutri-Score nutrient profiling
          model, with published Sláinte modifications for our 0–100 system and category guardrails.
          The published model adds points for the things worth limiting and takes them away for the
          things worth having, with separate thresholds for drinks, fats and oils and cheese. Our
          modifications: the salt scale keeps going past 4 g per 100 g, and the raw total is mapped
          onto 0 to 100. The final Sláinte Score then combines that with ingredients and processing,
          and applies the caps and floors below.
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-risk-high">
              Counts against the score
            </p>
            <div className="mt-5 space-y-5">
              {negativeFactors.map((factor) => (
                <div key={factor.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-extrabold text-primary sm:text-base">{factor.name}</p>
                    <p className="text-xs font-extrabold text-muted-foreground sm:text-sm">
                      up to {factor.max} points
                    </p>
                  </div>
                  <div className="mt-2">
                    <Bar percent={(factor.max / maxFactor) * 100} fill="bg-risk-high" />
                  </div>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    {factor.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-risk-free">
              Counts for the score
            </p>
            <div className="mt-5 space-y-5">
              {positiveFactors.map((factor) => (
                <div key={factor.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-extrabold text-primary sm:text-base">{factor.name}</p>
                    <p className="text-xs font-extrabold text-muted-foreground sm:text-sm">
                      up to {factor.max} points
                    </p>
                  </div>
                  <div className="mt-2">
                    <Bar percent={(factor.max / maxFactor) * 100} fill="bg-risk-free" />
                  </div>
                  <p className="mt-2 text-xs leading-snug text-muted-foreground sm:text-sm">
                    {factor.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <TableWrap>
            <thead>
              <tr>
                <th scope="col" className={th}>Term</th>
                <th scope="col" className={th}>What it means here</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className={`${td} font-extrabold text-primary`}>Negative points</th>
                <td className={td}>
                  Points from energy, sugars, saturated fat and salt per 100 g or 100 ml. More points
                  is worse.
                </td>
              </tr>
              <tr>
                <th scope="row" className={`${td} font-extrabold text-primary`}>Positive points</th>
                <td className={td}>
                  Points from fibre, protein and fruit, vegetable and pulse content, subtracted from
                  the negative total.
                </td>
              </tr>
              <tr>
                <th scope="row" className={`${td} font-extrabold text-primary`}>The protein rule</th>
                <td className={td}>
                  Protein points are not counted once a product is already high in negatives, so a
                  salty, fatty product cannot buy its way back with protein. Cheese is the exception.
                </td>
              </tr>
              <tr>
                <th scope="row" className={`${td} font-extrabold text-primary`}>The salt extension</th>
                <td className={td}>
                  The published salt scale stops at 4 g per 100 g, which makes table salt look like a
                  salty sauce. Sláinte keeps counting beyond that point.
                </td>
              </tr>
              <tr>
                <th scope="row" className={`${td} font-extrabold text-primary`}>Mapped to 100</th>
                <td className={td}>
                  The points total is converted to a 0 to 100 nutrition score, so a lower points total
                  becomes a higher Sláinte number.
                </td>
              </tr>
            </tbody>
          </TableWrap>
        </div>
      </section>

      <section className="rounded-[2rem] border border-border bg-card px-5 py-8 sm:px-8 sm:py-10">
        <h3 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
          Rules that override the maths
        </h3>
        <p className="mt-3 text-sm leading-snug text-muted-foreground sm:text-base">
          Some categories look better per 100 g than they are in real life. These caps and floors are
          applied after the calculation.
        </p>
        <div className="mt-8">
          <TableWrap>
            <thead>
              <tr>
                <th scope="col" className={th}>Rule</th>
                <th scope="col" className={th}>Why</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((entry) => (
                <tr key={entry.rule}>
                  <th scope="row" className={`${td} font-extrabold text-primary`}>{entry.rule}</th>
                  <td className={td}>{entry.why}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      </section>

    </div>
  );
}
