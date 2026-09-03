import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProductByBarcode, submitProduct } from "@/services/products/products.functions";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "@/services/score/foodScore";
import { ScoreCard } from "@/components/nura/score-card";
import { IngredientBreakdown } from "@/components/nura/ingredient-breakdown";
import { AdditiveBreakdown } from "@/components/nura/additive-breakdown";
import { ProductImage } from "@/components/nura/product-image";
import { assessIngredientList } from "@/services/score/ingredientList";
import { AllergenPanel, DataQualityPanel } from "@/components/nura/product-data-panel";
import { LabelCapture } from "@/components/nura/label-capture";
import { identifyIrish } from "@/services/products/irish/irishCatalogue";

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
    const title = `${name} | Sláinte`;
    const description =
      loaderData && loaderData.found
        ? `What is inside ${name}${loaderData.product.brand ? ` by ${loaderData.product.brand}` : ""}, shown by Sláinte.`
        : "Sláinte does not have this product yet.";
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
      <Message headline="We haven't seen this one before." body="Sláinte doesn't have this product yet." />
    </Shell>
  ),
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-5 pb-24 pt-8 sm:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to dashboard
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
    if (data.reason === "not_found") {
      return (
        <Shell>
          <AddProduct barcode={barcode} />
        </Shell>
      );
    }
    return (
      <Shell>
        <Message headline="Couldn't connect to Sláinte." body="Please try that scan again." />
      </Shell>
    );
  }

  const product = data.product;
  const score = hasNutrition(product) ? calculateFoodScore(product) : null;
  const irish = identifyIrish({
    barcode: product.barcode,
    name: product.name,
    brand: product.brand,
  });


  return (
    <Shell>
      <article className="space-y-12">
        <header className="space-y-6 text-center">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            showLabel
            className="mx-auto h-40 w-40 rounded-2xl border border-border p-3"
          />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
          {product.brand && (
            <p className="text-base font-semibold text-muted-foreground">{product.brand}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {product.category && <span>{product.category}</span>}
            {irish.retailer && <span>{irish.retailer}</span>}
            {irish.irish && <span className="text-primary">Irish product</span>}
            {product.organic && <span className="text-primary">Organic certified</span>}
            <span>Barcode {product.barcode}</span>
          </div>
        </header>

        {score ? (
          <ScoreCard result={score} />
        ) : (
          <section className="space-y-3 rounded-2xl border border-border bg-card p-8 text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
              Sláinte Score
            </h2>
            <p className="text-base font-bold">Not enough data to score yet</p>
            <p className="text-sm text-muted-foreground">
              We found this product but the open databases do not list its nutrition panel, so we
              will not guess a score. Supplements and own brand products are often missing this.
            </p>
          </section>
        )}

        {score && <NutrientPanel {...buildNutrientPanel(product, score)} />}

        {data.dataLayer && <AllergenPanel allergens={data.dataLayer.allergens} />}

        {(!score || (data.dataLayer?.missing.length ?? 0) > 0) && (
          <LabelCapture barcode={product.barcode} missing={data.dataLayer?.missing ?? []} />
        )}

        <IngredientBreakdown entries={assessIngredientList(product)} />

        {score && <AdditiveBreakdown additives={score.additives} />}


        {data.dataLayer && <DataQualityPanel layer={data.dataLayer} barcode={product.barcode} />}


        {product.ingredientsText && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold sm:text-xl">Full label list</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.ingredientsText}
            </p>
          </section>
        )}

        <p className="text-center text-sm text-muted-foreground">
          Product information from {product.source === "open_food_facts" ? "Open Food Facts" : product.source}.
        </p>
        <div className="flex justify-center pt-2">
          <Link
            to="/scan"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary underline underline-offset-4 hover:opacity-80"
          >
            Scan another
          </Link>
        </div>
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
        {present.map(([label, value, unit]) => {
          const display =
            typeof value === "number"
              ? unit === "kcal"
                ? Math.round(value)
                : Math.round(value * 100) / 100
              : value;
          return (

            <div key={label} className="rounded-xl border border-border bg-card p-4 text-center">
              <dt className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                {label}
              </dt>
              <dd className="pt-1 text-xl font-bold">
                {display} {unit}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function hasNutrition(product: Product): boolean {
  const n = product.nutriments;
  return [n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g].some(
    (value) => typeof value === "number",
  );
}

function AddProduct({ barcode }: { barcode: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [ingredientsText, setIngredients] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      submitProduct({
        data: {
          barcode,
          name,
          ...(brand.trim() ? { brand } : {}),
          ...(ingredientsText.trim() ? { ingredientsText } : {}),
        },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["product", barcode] }),
  });

  return (
    <div className="space-y-8">
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          We haven't seen this one before.
        </h1>
        <p className="text-base text-muted-foreground">
          Barcode {barcode} is not in the open product databases yet. Own brand groceries and
          supplements are the usual gaps. Add the basics and it will be here next time.
        </p>
      </div>

      <form
        className="mx-auto w-full max-w-md space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <label className="block space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Product name
          </span>
          <Input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ground coffee, 227 g"
            className="h-12"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Brand (optional)
          </span>
          <Input
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            placeholder="SuperValu"
            className="h-12"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Ingredients (optional)
          </span>
          <Input
            value={ingredientsText}
            onChange={(event) => setIngredients(event.target.value)}
            placeholder="100% arabica coffee"
            className="h-12"
          />
        </label>
        {mutation.isError && (
          <p className="text-sm font-semibold text-destructive">
            {(mutation.error as Error).message}
          </p>
        )}
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="h-12 w-full rounded-full text-base font-bold"
        >
          {mutation.isPending ? "Saving..." : "Add this product"}
        </Button>
        <Button asChild variant="ghost" className="h-12 w-full rounded-full text-base font-bold">
          <Link to="/scan">Scan something else</Link>
        </Button>
      </form>
    </div>
  );
}
