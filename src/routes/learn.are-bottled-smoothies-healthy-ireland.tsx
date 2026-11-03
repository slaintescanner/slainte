import { createFileRoute } from "@tanstack/react-router";
import { BatchArticleView } from "@/components/nura/batch-article";
import { BATCH_BY_SLUG } from "@/lib/journal-batch";
import { batchHead } from "@/lib/batch-head";

export const Route = createFileRoute("/learn/are-bottled-smoothies-healthy-ireland")({
  head: () => {
    const article = BATCH_BY_SLUG["/learn/are-bottled-smoothies-healthy-ireland"];
    return article ? batchHead(article) : { meta: [{ title: "Article unavailable | Sláinte" }, { name: "robots", content: "noindex" }] };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const article = BATCH_BY_SLUG["/learn/are-bottled-smoothies-healthy-ireland"];
  return article ? <BatchArticleView article={article} /> : null;
}
