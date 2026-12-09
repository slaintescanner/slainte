import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useServerFn } from "@tanstack/react-start";
import { getProductByBarcode, saveScan, submitProduct } from "@/services/products/products.functions";
import { lookupByBarcode, type FrontRead } from "@/services/products/identify.functions";
import type { Product } from "@/services/products/types";
import { shortProductName } from "@/services/products/displayName";
import { calculateFoodScore } from "@/services/score/foodScore";
import { ProductImage } from "@/components/nura/product-image";
import { calculateCosmeticScore, isCosmeticProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { ProductScoreView, hasNutritionData } from "@/components/nura/product-score-view";
import { PersonalLabelScan } from "@/components/nura/personal-label-scan";
import { FrontPhotoIdentify } from "@/components/nura/front-photo-identify";

import { LabelCapture } from "@/components/nura/label-capture";
import { BetterSwaps } from "@/components/nura/better-swaps";
import { productShareImage } from "@/lib/productShareImage";
import { ProductAgentTools } from "@/components/integrations/product-agent-tools";


const productQuery = (barcode: string) =>
  queryOptions({
    queryKey: ["product", barcode],
    queryFn: () => getProductByBarcode({ data: { barcode } }),
    staleTime: 1000 * 60 * 5,
  });

export const Route = createFileRoute("/product/$barcode")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.barcode)),
  head: ({ loaderData, params }) => {
    const name = loaderData && loaderData.found ? loaderData.product.name : "Product";
    const title = `${name} | Sláinte`;
    const description =
      loaderData && loaderData.found
        ? `What is inside ${name}${loaderData.product.brand ? ` by ${loaderData.product.brand}` : ""}, shown by Sláinte.`
        : "Sláinte does not have this product yet.";
    const image = productShareImage(loaderData?.found ? loaderData.product.imageUrl : undefined);
    const url = `https://tryslainte.com/product/${encodeURIComponent(params.barcode)}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: ProductPage,
  errorComponent: ProductLoadError,
  notFoundComponent: () => (
    <Shell>
      <Message headline="We haven't seen this one before." body="Sláinte doesn't have this product yet." />
    </Shell>
  ),
});

function ProductLoadError() {
  const [retrying, setRetrying] = useState(false);

  function retry() {
    setRetrying(true);
    // A fresh document also recovers a tab holding obsolete deployed RPC code.
    window.location.reload();
  }

  return (
    <Shell>
      <div className="space-y-6 text-center" role="alert">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">This product didn't load</h1>
        <p className="text-base text-muted-foreground sm:text-lg">Please try opening this product again.</p>
        <Button className="h-12 rounded-full px-8 text-base font-bold" disabled={retrying} onClick={retry}>
          {retrying ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RotateCcw aria-hidden="true" />}
          {retrying ? "Trying again…" : "Try again"}
        </Button>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-5 pb-24 pt-8 sm:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/dashboard"
          className="-my-2.5 inline-flex items-center gap-2 py-2.5 text-sm font-bold text-muted-foreground hover:text-foreground"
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
  const cosmetic = isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
  const supplement =
    !cosmetic && isSupplementProduct(product) ? calculateSupplementScore(product) : null;
  const score =
    !cosmetic && !isSupplementProduct(product) && hasNutritionData(product)
      ? calculateFoodScore(product)
      : null;

  const displayedScore = cosmetic ?? supplement ?? score;

  return (
    <Shell>
      <ProductAgentTools
        barcode={product.barcode}
        name={shortProductName(product)}
        brand={product.brand}
        score={displayedScore?.score ?? null}
        band={displayedScore?.band ?? null}
        irish={isIrishProduct(product)}
      />
      <article className="space-y-8">
        <header className="space-y-5 text-center">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            showLabel
            className="mx-auto h-40 w-40 rounded-2xl border border-border p-3"
          />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {shortProductName(product)}
            </h1>
            {product.brand ? (
              <p className="text-sm font-bold text-muted-foreground">{product.brand}</p>
            ) : null}
            {isIrishProduct(product) ? <IrishBadge /> : null}
          </div>
        </header>

        <ProductScoreView product={product} servingSize={data.dataLayer?.servingSize} />


        {!cosmetic &&
          !supplement &&
          (!score ||
            (product.dataWarnings?.length ?? 0) > 0 ||
            (data.dataLayer?.missing.length ?? 0) > 0) && (
            <LabelCapture barcode={product.barcode} missing={data.dataLayer?.missing ?? []} />
          )}




        <RefreshProduct barcode={product.barcode} />

        <BetterSwaps barcode={product.barcode} />
        <div className="flex justify-center pt-2">
          <Link
            to="/scan"
            className="inline-flex items-center gap-2 py-2.5 text-sm font-bold text-primary underline underline-offset-4 hover:opacity-80"
          >
            Scan another
          </Link>
        </div>
      </article>
    </Shell>
  );
}


function RefreshProduct({ barcode }: { barcode: string }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => getProductByBarcode({ data: { barcode, forceRefresh: true } }),
    onSuccess: (fresh) => {
      queryClient.setQueryData(["product", barcode], fresh);
    },
  });

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        {mutation.isPending ? "Refreshing…" : "Refresh product data"}
      </Button>
      {mutation.isSuccess ? (
        <p className="text-xs text-muted-foreground">Re-read from the source databases.</p>
      ) : null}
      {mutation.isError ? (
        <p className="text-xs text-muted-foreground">That refresh didn't work. Please try again.</p>
      ) : null}
    </div>
  );
}



function AddProduct({ barcode }: { barcode: string }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [ingredientsText, setIngredients] = useState("");

  // A miss quietly goes looking for the barcode. This is never shown as a step
  // of its own, and it gives up after 8 seconds so nobody is left waiting.
  const lookup = useQuery({
    queryKey: ["barcode-lookup", barcode],
    queryFn: () =>
      Promise.race([
        lookupByBarcode({ data: { barcode } }).catch(() => ({ ok: false as const, message: "" })),
        new Promise<{ ok: false; message: string }>((resolve) =>
          setTimeout(() => resolve({ ok: false, message: "" }), 8000),
        ),
      ]),
    retry: false,
    staleTime: 1000 * 60 * 15,
  });


  useEffect(() => {
    if (lookup.data?.ok) {
      queryClient.invalidateQueries({ queryKey: ["product", barcode] });
    }
  }, [lookup.data, queryClient, barcode]);

  const recordScan = useServerFn(saveScan);
  const mutation = useMutation({
    mutationFn: async () => {
      const result = await submitProduct({
        data: {
          barcode,
          name,
          ...(brand.trim() ? { brand } : {}),
          ...(ingredientsText.trim() ? { ingredientsText } : {}),
        },
      });
      await recordScan({ data: { barcode } });
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", barcode] });
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
  });

  const [showForm, setShowForm] = useState(false);
  const [front, setFront] = useState<FrontRead | null>(null);

  if (lookup.isPending) {
    return (
      <div className="space-y-6 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" aria-hidden />
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Checking this product</h1>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          We don't have this product yet.
        </h1>
        <p className="text-base text-muted-foreground">
          Barcode {barcode} is not in any of the databases Sláinte reads. Imported skincare, own
          brand groceries and supplements are the usual gaps.
        </p>
      </div>


      <FrontPhotoIdentify barcode={barcode} front={front} onFrontRead={setFront} />

      <PersonalLabelScan barcode={barcode} front={front} />

      {!showForm ? (
        <div className="flex flex-col items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-full px-5 text-sm font-bold"
            onClick={() => setShowForm(true)}
          >
            Or type the details in yourself
          </Button>
          <Button asChild variant="ghost" className="h-11 rounded-full px-5 text-sm font-bold">
            <Link to="/scan">Scan something else</Link>
          </Button>
        </div>
      ) : (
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
      )}

    </div>
  );
}
