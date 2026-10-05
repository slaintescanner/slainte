import { createFileRoute } from "@tanstack/react-router";
import { BatchArticleView } from "@/components/nura/batch-article";
import { BATCH_BY_SLUG } from "@/lib/journal-batch";
import { batchHead } from "@/lib/batch-head";

const article = BATCH_BY_SLUG["/food-scanner-ireland"]!;

export const Route = createFileRoute("/food-scanner-ireland")({
  head: () => batchHead(article),
  component: FoodScannerIrelandPage,
});

function FoodScannerIrelandPage() {
  return <BatchArticleView article={article} />;
}
