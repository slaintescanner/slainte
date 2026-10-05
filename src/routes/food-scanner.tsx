import { createFileRoute } from "@tanstack/react-router";
import { BatchArticleView } from "@/components/nura/batch-article";
import { BATCH_BY_SLUG } from "@/lib/journal-batch";
import { batchHead } from "@/lib/batch-head";

const article = BATCH_BY_SLUG["/food-scanner"]!;

export const Route = createFileRoute("/food-scanner")({
  head: () => batchHead(article),
  component: FoodScannerPage,
});

function FoodScannerPage() {
  return <BatchArticleView article={article} />;
}
