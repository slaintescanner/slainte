import { createFileRoute, notFound } from "@tanstack/react-router";
import { BatchArticleView } from "@/components/nura/batch-article";
import { BATCH_BY_SLUG } from "@/lib/journal-batch";
import { batchHead } from "@/lib/batch-head";

export const Route = createFileRoute("/learn/$slug")({
  loader: ({ params }) => {
    const article = BATCH_BY_SLUG[`/learn/${params.slug}`];
    if (!article) throw notFound();
    return { slug: article.slug };
  },
  head: ({ loaderData }) => {
    const article = loaderData ? BATCH_BY_SLUG[loaderData.slug] : undefined;
    if (!article) return { meta: [{ title: "Not found" }, { name: "robots", content: "noindex" }] };
    return batchHead(article);
  },
  notFoundComponent: ArticleNotFound,
  component: BatchRoute,
});

function BatchRoute() {
  const { slug } = Route.useLoaderData();
  return <BatchArticleView article={BATCH_BY_SLUG[slug]!} />;
}

function ArticleNotFound() {
  return <p className="p-16 text-center text-muted-foreground">That article doesn't exist.</p>;
}
