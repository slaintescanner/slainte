import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProductByBarcode } from "@/services/products/products.functions";
import type { Product } from "@/services/products/types";

const productQuery = (barcode: string) =>
  queryOptions({
    queryKey: ["product", barcode],
    queryFn: () => getProductByBarcode({ data: { barcode } }),
    staleTime: 1000 * 60 * 5,
  });

export const Route = createFileRoute("/product/$barcode")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.barcode)),
  head: ({ loaderData }) => {
    const name = loaderData && loaderData.found ? loaderData.product.name : "Product";
    const title = `${name} | Nura`;
    const description =
      loaderData && loaderData.found
        ? `What is inside ${name}${loaderData.product.brand ? ` by ${loaderData.product.brand}` : ""}, shown by Nura.`
        : "Nura does not have this product yet.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ProductPage,
  errorComponent: () => <Shell><Message headline="This product didn't load" body="Please try again in a moment." /></Shell>,
  notFoundComponent: () => (
    <Shell>
      <Message headline="We haven't seen this one before." body="Nura doesn't have this product yet." />
    </Shell>
  ),
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-5 pb-24 pt-8 sm:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/scan"
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Scan another
        </Link>
        <div className="pt-8">{children}</div>
      </div>
    </main>
  );
}

function Message({ headline, body }: { headline: string; body: string }) {
  return (
    <div className="space-y-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{headline}</h1>
      <p className="text-base text-muted-foreground sm:text-lg">{body}</p>
      <Button asChild className="h-12 rounded-full px-8 text-base font-bold">
        <Link to="/scan">Scan again</Link>
      </Button>
    </div>
  );
}

function ProductPage() {
  const { barcode } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(barcode));

  if (!data.found) {
    return (
      <Shell>
        <Message
          headline={
            data.reason === "not_found"
              ? "We haven't seen this one before."
              : "Couldn't connect to Nura."
          }
          body={
            data.reason === "not_found"
              ? "Nura doesn't have this product yet."
              : "Please try that scan again."
          }
        />
      </Shell>
    );
  }

  const product = data.product;

  return (
    <Shell>
      <article className="space-y-12">
        <header className="space-y-6 text-center">
          {product.imageUrl && (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="mx-auto h-40 w-40 rounded-2xl border border-border bg-card object-contain p-3"
            />
          )}
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
          {product.brand && (
            <p className="text-base font-semibold text-muted-foreground">{product.brand}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {product.category && <span>{product.category}</span>}
            {product.organic && <span className="text-primary">Organic certified</span>}
            <span>Barcode {product.barcode}</span>
          </div>
        </header>

        <section className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center">
          <h2 className="text-lg font-bold sm:text-xl">Nura Score</h2>
          <p className="pt-3 text-sm text-muted-foreground">
            Scoring arrives next. This product page already holds everything the score needs.
          </p>
        </section>

        <Nutrition product={product} />

        {product.ingredientsText && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold sm:text-xl">Ingredients</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.ingredientsText}
            </p>
          </section>
        )}

        {product.additives.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold sm:text-xl">Additives listed</h2>
            <div className="flex flex-wrap gap-2">
              {product.additives.map((additive) => (
                <span
                  key={additive}
                  className="rounded-full border border-border px-4 py-1.5 text-sm font-bold"
                >
                  {additive}
                </span>
              ))}
            </div>
          </section>
        )}

        <p className="text-center text-sm text-muted-foreground">
          Product information from {product.source === "open_food_facts" ? "Open Food Facts" : product.source}.
        </p>
      </article>
    </Shell>
  );
}

function Nutrition({ product }: { product: Product }) {
  const rows: Array<[string, number | undefined, string]> = [
    ["Energy", product.nutriments.energyKcal100g, "kcal"],
    ["Sugars", product.nutriments.sugars100g, "g"],
    ["Saturated fat", product.nutriments.saturatedFat100g, "g"],
    ["Salt", product.nutriments.salt100g, "g"],
    ["Fibre", product.nutriments.fibre100g, "g"],
    ["Protein", product.nutriments.protein100g, "g"],
  ];
  const present = rows.filter(([, value]) => typeof value === "number");
  if (present.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold sm:text-xl">Nutrition per 100 g</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {present.map(([label, value, unit]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4 text-center">
            <dt className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
              {label}
            </dt>
            <dd className="pt-1 text-xl font-bold">
              {value} {unit}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
