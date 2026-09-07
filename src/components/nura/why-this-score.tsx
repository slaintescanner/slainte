/** Factual explanation of the result, using the scoring engine's own reason lines. */
export function WhyThisScore({ reasons }: { reasons: string[] }) {
  if (reasons.length === 0) return null;
  return (
    <section className="rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <h2 className="text-lg font-bold tracking-tight">Why this score?</h2>
      <ul className="space-y-2 pt-3">
        {reasons.map((reason) => (
          <li key={reason} className="flex gap-3 text-sm text-muted-foreground">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" aria-hidden />
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
