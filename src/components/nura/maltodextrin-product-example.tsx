import { Link } from "@tanstack/react-router";
import { Section, Reveal } from "./section";
import { ScoreHero } from "./score-hero";
import photo from "@/assets/journal/myprotein-maltodextrin.jpg.asset.json";
import { maltodextrinExample, maltodextrinExampleScore, maltodextrinSource, maltodextrinCarbohydrate100g } from "@/lib/maltodextrin-example";

export function MaltodextrinProductExample() {
  if (!maltodextrinExampleScore) return null;
  const rows = [
    ["Energy", "400 kcal"], ["Fat", "0 g"], ["of which saturates", "0 g"],
    ["Carbohydrate", `${maltodextrinCarbohydrate100g} g`], ["of which sugars", "7 g"],
    ["Protein", "0 g"], ["Salt", "0 g"], ["Fibre", "Not declared"],
  ];
  return <Section tone="surface"><Reveal className="mx-auto max-w-4xl">
    <p className="text-sm font-bold text-muted-foreground">A real product · label checked 7 October 2026</p>
    <h2 className="mt-3 text-3xl font-bold text-primary">Myprotein {maltodextrinExample.name}</h2>
    <p className="mt-4 text-base leading-relaxed text-muted-foreground">This is a carbohydrate powder, not a protein powder. Its only listed ingredient is maltodextrin.</p>
    <div className="mt-8 grid items-center gap-8 sm:grid-cols-[200px_1fr]">
      <img src={photo.url} alt="Myprotein 100% Maltodextrin Carbs pouch" loading="lazy" width={200} height={240} className="h-60 w-full rounded-lg object-contain" />
      <ScoreHero result={maltodextrinExampleScore} highlights={[]} oneLiner="Training fuel, not a shortcut to a balanced diet." />
    </div>
    <h3 className="mt-8 text-xl font-bold text-primary">The manufacturer’s label, per 100 g</h3>
    <dl className="mt-4 divide-y divide-border border-y border-border">{rows.map(([label,value]) => <div key={label} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="shrink-0 font-semibold text-foreground">{value}</dd></div>)}</dl>
    <p className="mt-5 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Ingredients:</strong> Maltodextrin (100%). The manufacturer also states that it is produced in a facility that handles milk. Fibre is not declared; it has not been filled in as zero.</p>
    <div role="note" className="mt-6 border-l-4 border-risk-moderate pl-5">
      <h3 className="text-lg font-bold text-primary">What this score does — and does not — tell you</h3>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">The current food formula gives this powder an Excellent band because its listed saturated fat and salt are zero, sugars are relatively modest, and no additives of concern are identified. It does not directly score rapidly digestible starch, glycaemic response or suitability for a particular training session. An Excellent score therefore does not mean this powder is a whole food or a good everyday choice for everyone.</p>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">The powder contains 95 g of carbohydrate per 100 g despite declaring only 7 g of sugars. It can have a deliberate fuelling role during prolonged or demanding exercise, but the amount, timing and your own needs matter. Its processing group has not been independently verified, so none has been assigned.</p>
    </div>
    <p className="mt-6 text-sm leading-relaxed"><a href={maltodextrinSource} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline">Manufacturer’s ingredients and nutrition label</a><span className="text-muted-foreground"> · </span><Link to="/methodology" search={{category:"food"}} className="font-bold text-primary underline">How the food score is calculated</Link></p>
  </Reveal></Section>;
}