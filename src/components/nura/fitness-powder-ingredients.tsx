import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, ArrowUpRight, FlaskConical, Milk, PieChart } from "lucide-react";

const topics = [
  {
    title: "Protein sources",
    copy: "Whey, casein, pea and soy. Understand where your protein comes from and how different sources compare.",
  },
  {
    title: "Sweeteners",
    copy: "Sucralose, stevia and acesulfame K add sweetness without relying on sugar. Know which ones are in your shake.",
  },
  {
    title: "Texture and mixing",
    copy: "Lecithins, xanthan gum and guar gum help improve consistency and mixability.",
  },
];

const benefits = [
  { icon: PieChart, title: "Know your macros", copy: "Protein, carbs and fats." },
  { icon: FlaskConical, title: "Understand ingredients", copy: "Know why they’re used." },
  { icon: ArrowLeftRight, title: "Compare before buying", copy: "Find higher-scoring options." },
];

export function FitnessPowderIngredients() {
  return (
    <section aria-labelledby="powder-ingredients-title" className="bg-background px-5 pb-16 pt-2 sm:px-8 sm:pb-24" data-testid="powder-ingredients">
      <div className="mx-auto max-w-6xl">
        <h2 id="powder-ingredients-title" className="mx-auto max-w-4xl text-center text-[2rem] font-extrabold leading-[1.15] tracking-tight text-primary sm:text-5xl">
          What’s really inside your <span className="box-decoration-clone rounded-xl bg-surface px-2 py-0.5">protein powder?</span>
        </h2>

        <div className="mt-10 overflow-hidden rounded-[2rem] border border-border/60 bg-surface/60 sm:mt-12 sm:rounded-[2.5rem]">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14 lg:p-12">
            <div className="relative mx-auto flex aspect-square w-full max-w-64 items-center justify-center rounded-full bg-card">
              <div aria-hidden="true" className="absolute inset-5 rounded-full border border-border/70" />
              <Milk aria-hidden="true" className="relative size-24 text-primary sm:size-28" strokeWidth={1.25} />
              <span className="absolute bottom-5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Label, explained</span>
            </div>

            <div>
              <ol className="divide-y divide-border">
                {topics.map((topic, index) => (
                  <li key={topic.title} className="flex gap-4 py-6 first:pt-0 last:pb-0 sm:gap-5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground sm:size-10">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold text-primary sm:text-2xl">{topic.title}</h3>
                      <p className="mt-1.5 leading-relaxed text-muted-foreground">{topic.copy}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link to="/scan" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-card px-5 py-3 font-extrabold text-primary shadow-soft transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                Explore our Supplement Scanner <ArrowUpRight aria-hidden="true" className="size-5" />
              </Link>
            </div>
          </div>

          <ul className="grid gap-6 border-t border-border px-6 py-8 sm:grid-cols-3 sm:gap-0 sm:px-10 lg:px-12">
            {benefits.map(({ icon: Icon, title, copy }, index) => (
              <li key={title} className={`flex items-center gap-4 ${index > 0 ? "sm:border-l sm:border-border sm:pl-6" : ""} ${index < benefits.length - 1 ? "sm:pr-6" : ""}`}>
                <Icon aria-hidden="true" className="size-9 shrink-0 text-primary" strokeWidth={1.6} />
                <div>
                  <h3 className="font-extrabold text-primary">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
