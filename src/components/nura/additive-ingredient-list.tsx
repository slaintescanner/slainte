import { ChevronDown, Leaf } from "lucide-react";
import { ADDITIVE_MASTER } from "@/services/score/additive-data";
import { cn } from "@/lib/utils";
import { Reveal } from "./section";

const additives = ["E322", "E471", "E250"].map((code) => {
  const record = ADDITIVE_MASTER.find((item) => item.e === code)!;
  return {
    name: code === "E471" ? "E471 (Mono- and diglycerides)" : code === "E322" ? "E322 (Lecithins)" : "E250 (Sodium nitrite)",
    description: code === "E250" ? "A preservative used in cured meats." : code === "E322" ? "An emulsifier that helps ingredients mix together." : "An emulsifier that helps create a softer texture.",
    explanation: record.x,
    attention: record.b === "higher_attention" ? "Higher attention" : "Worth knowing",
    dot: record.b === "higher_attention" ? "bg-risk-high" : "bg-risk-low",
  };
});
const rows = [
  { name: "Wheat flour", description: "The main ingredient, used to give structure.", explanation: "Flour provides the structure in foods such as bread and biscuits. Wheat contains gluten. Check the product's own allergen declaration if you need to avoid it.", attention: "Ingredient", dot: "" },
  ...additives,
  { name: "Salt", description: "Used for flavour and to help preserve freshness.", explanation: "Salt adds flavour and can help preserve food. The amount on the nutrition panel matters: Sláinte considers salt as part of the overall food score.", attention: "Ingredient", dot: "" },
];

export function AdditiveIngredientList() {
  return (
    <section className="bg-background px-5 pb-16 pt-4 sm:px-8 sm:pb-24" aria-labelledby="ingredient-list-title">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-primary px-6 py-10 sm:rounded-[3rem] sm:p-12 lg:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-16 size-[32rem] rounded-full bg-accent/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-primary-foreground/5" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          <Reveal>
            <h2 id="ingredient-list-title" className="text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground sm:text-5xl">An ingredient<br />list, decoded.</h2>
            <p className="mt-6 text-lg leading-relaxed text-primary-foreground/85">Get a clear breakdown of ingredients and additives, so you can understand what’s in your food and why it’s there.</p>
            <div className="mt-8 flex items-start gap-4 sm:mt-10">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-surface text-primary"><Leaf className="size-7" /></span>
              <div><h3 className="text-xl font-extrabold text-primary-foreground">Make informed choices</h3><p className="mt-1 leading-relaxed text-primary-foreground/80">Know more about what you’re eating.</p></div>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-3xl bg-card px-5 py-3 shadow-lift sm:px-7" data-testid="decoded-ingredients">
              <p className="border-b border-border py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Example ingredient breakdown</p>
              <div className="divide-y divide-border">
                {rows.map((row) => (
                  <details key={row.name} className="group py-5">
                    <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0"><span className="block text-lg font-extrabold text-primary">{row.name}</span><span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{row.description}</span></span>
                      <span className="flex items-center gap-3"><span className="sr-only">{row.attention}</span>{row.dot ? <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", row.dot)} /> : null}<ChevronDown aria-hidden="true" className="size-5 text-muted-foreground transition-transform group-open:rotate-180" /></span>
                    </summary>
                    <p className="mt-4 border-l-2 border-border pl-4 text-sm leading-relaxed text-muted-foreground">{row.explanation}</p>
                  </details>
                ))}
              </div>
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-primary-foreground/75">Illustrative ingredients, not the label of one product. Colours show additive attention, not the overall food score.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}