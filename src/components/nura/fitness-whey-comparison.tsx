import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Info, Milk } from "lucide-react";
import { Button } from "@/components/ui/button";

const rows = [
  { label: "Protein content (dry basis)", concentrate: "Around 80%", isolate: "90%+" },
  { label: "Lactose", concentrate: "Typically more", isolate: "Typically less" },
  { label: "Fat", concentrate: "Typically more", isolate: "Typically less" },
  { label: "Milk-derived protein", concentrate: "check", isolate: "check" },
];

const summaries = [
  {
    title: "Whey concentrate",
    copy: "A practical everyday protein option, often with more lactose and fat than isolate.",
  },
  {
    title: "Whey isolate",
    copy: "More protein-dense, with typically less lactose and fat per 100 g of powder.",
  },
];

function CellValue({ value }: { value: string }) {
  if (value === "check") {
    return (
      <span className="inline-flex size-9 items-center justify-center rounded-full bg-surface text-primary">
        <Check aria-hidden="true" className="size-5" />
        <span className="sr-only">Yes</span>
      </span>
    );
  }
  return <>{value}</>;
}

export function FitnessWheyComparison() {
  return (
    <section aria-labelledby="whey-comparison-title" className="bg-background px-5 pb-16 pt-2 sm:px-8 sm:pb-24" data-testid="whey-comparison">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 id="whey-comparison-title" className="text-[2rem] font-extrabold leading-[1.15] tracking-tight text-primary sm:text-5xl">
            Whey concentrate or whey isolate?
            <span className="mt-2 block">
              <span className="box-decoration-clone rounded-xl bg-surface px-3 py-1">Not the same thing.</span>
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Both provide high-quality protein, but their composition differs. Here’s what to look for.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-soft sm:mt-12">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">Typical differences between WPC80 whey concentrate and whey isolate</caption>
            <colgroup>
              <col className="w-[38%]" />
              <col className="w-[31%]" />
              <col className="w-[31%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-3 py-5 sm:px-6 sm:py-7"><span className="sr-only">Attribute</span></th>
                {[
                  { name: "Whey concentrate", abbreviation: "(WPC80)" },
                  { name: "Whey isolate", abbreviation: "(WPI)" },
                ].map(({ name, abbreviation }) => (
                  <th key={name} scope="col" className="px-2 py-5 text-center sm:px-6 sm:py-7">
                    <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-surface text-primary sm:size-14">
                      <Milk aria-hidden="true" className="size-6 sm:size-7" strokeWidth={1.8} />
                    </span>
                    <span className="mt-3 block text-sm font-extrabold leading-tight text-primary sm:text-xl">{name}</span>
                    <span className="mt-1 block text-xs font-bold text-primary sm:text-base">{abbreviation}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border last:border-0">
                  <th scope="row" className="px-3 py-5 text-xs font-extrabold leading-snug text-primary sm:px-6 sm:py-6 sm:text-base">{row.label}</th>
                  <td className="px-2 py-5 text-center text-xs leading-snug text-muted-foreground sm:px-6 sm:py-6 sm:text-base"><CellValue value={row.concentrate} /></td>
                  <td className="px-2 py-5 text-center text-xs leading-snug text-muted-foreground sm:px-6 sm:py-6 sm:text-base"><CellValue value={row.isolate} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {summaries.map(({ title, copy }) => (
            <article key={title} className="flex items-start gap-4 rounded-3xl bg-surface/70 p-5 sm:p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                <Milk aria-hidden="true" className="size-6" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-primary">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{copy}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-7 flex max-w-3xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Actual nutrition varies by formulation. Isolate is not automatically lactose-free, and both types contain milk proteins. Check the product label, especially if you have a milk allergy.
          </p>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">Typical composition based on American Dairy Products Institute WPC80 and WPI standards.</p>

        <div className="mt-8 text-center">
          <Button asChild size="lg" className="h-14 rounded-full px-7 text-base font-bold shadow-soft">
            <Link to="/scan">Check your protein powder <ArrowRight aria-hidden="true" className="ml-1 size-5" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
