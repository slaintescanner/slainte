import { Link } from "@tanstack/react-router";
import { SCORE_EXAMPLES } from "@/lib/day-score-examples";
import { NEXT_SCORE_EXAMPLES } from "@/lib/journal-next-scores";
import { ProductScoreView } from "./product-score-view";

export function DayScoreExamples({ id }: { id: string }) {
  const set = SCORE_EXAMPLES[id] ?? NEXT_SCORE_EXAMPLES[id];
  if (!set) return null;
  return (
    <div className="not-prose space-y-6 pt-4">
      <h3>{set.title}</h3>
      <p>{set.intro}</p>
      <div className="grid gap-10">
        {set.items.map(({ label, product, serving, source, note }) => (
          <article key={product.id} aria-label={`${label}: ${product.brand} ${product.name}`} className="min-w-0 rounded-[1.5rem] border border-border bg-card p-4 sm:p-6">
            <p className="text-sm font-bold text-muted-foreground">{label}</p>
            <p className="mt-1 text-xl font-extrabold text-primary">{product.brand} {product.name}</p>
            <div className="mt-4"><ProductScoreView product={product} servingSize={serving} preview /></div>
            <p className="mt-4 text-sm text-muted-foreground"><strong className="text-foreground">Ingredients:</strong> {product.ingredientsText}.</p>
            {note ? <p className="mt-2 text-sm text-muted-foreground">{note}</p> : null}
            <a href={source} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-primary underline">View the label source</a>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Scored from the published labels with the same rules as a barcode scan. These are examples, not personal scan-history entries. <Link to="/methodology" search={{ category: "food" }} className="font-bold text-primary underline">How the food score works</Link></p>
    </div>
  );
}
