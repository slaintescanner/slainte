import { ArrowRight, Utensils } from "lucide-react";

export function JournalComparisonVisual({ title, items, caption }: { title: string; items: string[]; caption: string }) {
  return <figure aria-label={title} className="my-8 border-y border-border py-6">
    <figcaption className="mb-5 flex items-center gap-3 text-xl font-bold text-primary"><Utensils className="h-5 w-5 shrink-0" aria-hidden />{title}</figcaption>
    <ol className="grid gap-5 sm:grid-cols-3">
      {items.map((item, index) => <li key={item} className="flex min-w-0 items-start gap-3">
        <span className="text-2xl font-extrabold text-accent-foreground">{index + 1}</span>
        <span className="text-base font-semibold text-foreground">{item}</span>
        {index < items.length - 1 ? <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" aria-hidden /> : null}
      </li>)}
    </ol>
    <p className="mt-5 text-sm text-muted-foreground">{caption}</p>
  </figure>;
}