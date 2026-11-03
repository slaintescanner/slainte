import { Link } from "@tanstack/react-router";
import { HEALTH_HALO_SCORES } from "@/lib/journal-health-halo-scores";
import { meetsFoodMinimumData } from "@/services/score/foodScore";
import { ProductScoreView } from "./product-score-view";

export function HealthHaloScores({ id }: { id: string }) {
  const set = HEALTH_HALO_SCORES[id];
  if (!set) return <p>Scores are not shown for these examples until their exact pack, ingredients and nutrition can be reliably matched. The label comparisons above remain separate from a verified barcode result.</p>;
  const items = set.items.filter(({ product }) => meetsFoodMinimumData(product));
  return <div className="not-prose space-y-6">
    <h3>{set.title}</h3><p>{set.intro}</p>
    {items.map(({ product, label, serving, source, note }) => <article key={product.id} className="space-y-4 border-y border-border py-6">
      <h4 className="text-xl font-bold text-primary">{label}</h4>
      <ProductScoreView product={product} servingSize={serving} preview />
      <p className="text-sm text-muted-foreground"><strong>Ingredients:</strong> {product.ingredientsText}</p>
      {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
      <div className="flex flex-wrap gap-4 text-sm font-bold text-primary">
        {product.barcode ? <Link to="/product/$barcode" params={{ barcode: product.barcode }} className="underline">Full product breakdown</Link> : null}
        <a href={source} target="_blank" rel="noopener noreferrer" className="underline">View label source</a>
      </div>
    </article>)}
  </div>;
}