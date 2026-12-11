import { ADDITIVE_MASTER, type AdditiveMasterRecord } from "@/services/score/additive-data";
import { cn } from "@/lib/utils";
import { Reveal } from "./section";

// Every name, band and explanation comes from the additive dataset the scanner uses,
// so this section can never disagree with a product page.
const byE = (e: string): AdditiveMasterRecord => ADDITIVE_MASTER.find((r) => r.e === e)!;

type Tone = "green" | "amber" | "red";
const toneFor = (band: string): Tone =>
  band === "low_attention" ? "green" : band === "moderate_attention" ? "amber" : "red";
const bandLabel: Record<Tone, string> = {
  green: "No attention flags",
  amber: "Worth knowing",
  red: "Higher attention",
};
const dot: Record<Tone, string> = {
  green: "bg-[oklch(0.68_0.17_142)]",
  amber: "bg-[oklch(0.84_0.16_85)]",
  red: "bg-[oklch(0.63_0.22_27)]",
};
const text: Record<Tone, string> = {
  green: "text-[oklch(0.5_0.15_142)]",
  amber: "text-[oklch(0.55_0.13_70)]",
  red: "text-[oklch(0.55_0.21_27)]",
};

const featured = byE("E250");
const featuredExplanation = `Sodium nitrite is a preservative. It cures meats, preventing bacterial growth and enhancing colour and flavour.\n\n\nHowever, it can contribute to formation of cancer causing compounds called nitrosamines.\n\nMaking it an additive worth limiting.`;
const examples = ["E300", "E100", "E330", "E322", "E471", "E250", "E102"].map(byE);
const groups = (["green", "amber", "red"] as Tone[]).map((tone) => ({
  tone,
  items: examples.filter((r) => toneFor(r.b) === tone),
}));
const shortName = (r: AdditiveMasterRecord) => r.n.split(";")[0]!.replace(/ of fatty acids$/, "");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const steps = ["The additive", "Its classification", "Why it matters"];

export function AdditiveAttention() {
  const ft = toneFor(featured.b);
  return (
    <section className="relative overflow-hidden bg-background px-5 py-16 sm:px-8 sm:py-20">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-surface" />
      <div className="relative mx-auto w-full max-w-6xl">
        <Reveal className="text-center">
          <h2 className="text-4xl font-extrabold leading-tight text-primary sm:text-5xl">
            Not all additives
            <br />
            <span className="mt-1 inline-block rounded-2xl bg-surface px-4">are created equal.</span>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Get to know the ingredients behind the E numbers.
          </p>
        </Reveal>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-0">
          <Reveal className="lg:border-r lg:border-border/70 lg:pr-12">
            <div className="relative">
              <div className="absolute -left-3 top-4 h-full w-full -rotate-3 rounded-3xl bg-surface" />
              <div className="relative rounded-3xl bg-card p-6 shadow-soft sm:p-7">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                  <h3 className="min-w-0 text-xl font-extrabold text-foreground">
                    {featured.e} · {shortName(featured)}
                  </h3>
                  <span className={cn("mt-1 h-5 w-5 shrink-0 rounded-full", dot[ft])} />
                </div>
                <p className={cn("mt-2 font-bold", text[ft])}>
                  {bandLabel[ft]} · {cap(featured.c)}
                </p>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">{featuredExplanation}</p>
              </div>
            </div>
            <ol className="mt-8 grid grid-cols-3 gap-2 text-center">
              {steps.map((s, i) => (
                <li key={s} className="flex flex-col items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-base font-extrabold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold text-foreground sm:text-base">{s}</span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={100} className="text-center lg:pl-12 lg:text-left">
            <h3 className="text-3xl font-extrabold text-primary sm:text-4xl">More than just an E number.</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              See what each additive does, why it's used and whether it's worth a closer look.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid items-center gap-10 border-t border-border/70 pt-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Reveal className="text-center lg:text-left">
            <h3 className="text-3xl font-extrabold text-primary sm:text-4xl">Know what to watch out for.</h3>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Each additive gets a colour, so you can tell at a glance which carry no attention
              flags and which deserve a closer look.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-3xl bg-surface p-6 sm:p-8" data-testid="attention-scale">
              <div className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
                {groups.map((g) => (
                  <ul key={g.tone} className="space-y-2">
                    {g.items.map((r) => (
                      <li key={r.e} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <span className={cn("h-3 w-3 shrink-0 rounded-full", dot[g.tone])} />
                        <span className="min-w-0">
                          {r.e} {shortName(r)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
              <div className="mt-6 flex h-3 overflow-hidden rounded-full">
                {groups.map((g) => (
                  <div key={g.tone} className={dot[g.tone]} style={{ flexGrow: g.items.length }} />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 text-center">
                {groups.map((g) => (
                  <div key={g.tone}>
                    <div className="text-3xl font-extrabold text-primary">{g.items.length}</div>
                    <div className="text-xs font-semibold text-muted-foreground sm:text-sm">{bandLabel[g.tone]}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
