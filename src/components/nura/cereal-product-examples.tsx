import { Link } from "@tanstack/react-router";
import { cerealExamples } from "@/lib/cereal-examples";
import { ProductScoreView } from "./product-score-view";
import { Section, Reveal } from "./section";

export function CerealProductExamples() {
  return <Section tone="surface"><Reveal className="mx-auto max-w-6xl">
    <h2 className="text-3xl font-bold text-primary">Cereal A and B: real product results</h2>
    <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">Flahavan’s Irish Porridge Oats and Kellogg’s Corn Flakes, calculated from checked labels using the same food scoring rules as a scan. These are dry cereal results, without milk or toppings.</p>
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-2">
      {cerealExamples.map(({label, product, serving, source, note}) => <article key={product.id} aria-label={`${label}: ${product.brand} ${product.name}`} className="min-w-0">
        <p className="text-sm font-bold text-muted-foreground">{label}</p>
        <h3 className="mt-2 text-2xl font-bold text-primary">{product.brand} {product.name}</h3>
        <img src={product.imageUrl} alt={`${product.brand} ${product.name} pack`} width={320} height={240} loading="lazy" className="my-6 h-60 w-full object-contain" />
        <ProductScoreView product={product} servingSize={serving} preview />
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground"><strong className="text-foreground">Ingredients:</strong> {product.ingredientsText}.</p>
        {note && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{note}</p>}
        <a href={source} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold text-primary underline">View the label source</a>
      </article>)}
    </div>
    <p className="mt-8 text-sm leading-relaxed text-muted-foreground">Labels checked 10 October 2026. These examples are not personal scan-history entries. The score does not give a separate bonus for added vitamins and minerals; Corn Flakes’ fortification remains useful information. No processing group has been assigned to these examples.</p>
    <Link to="/methodology" search={{category:"food"}} className="mt-4 inline-block text-sm font-bold text-primary underline">How the food score is calculated</Link>
  </Reveal></Section>;
}